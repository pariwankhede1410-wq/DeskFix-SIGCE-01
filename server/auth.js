import { examples } from './examples.js'
import express from 'express'
import session from 'express-session'
import { randomBytes } from 'node:crypto'
import { promisify } from 'node:util'
import bcrypt from 'bcryptjs'
import { rateLimit } from 'express-rate-limit'

export function installAuth(app, users, staffCode, demos) {
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.method !== 'GET' && req.get('X-DeskFix') !== '1')
      return res
        .status(403)
        .json({ error: 'Open the campus app to make changes.' })
    next()
  })
  app.use(
    '/api',
    session({
      name: 'deskfix.sid',
      secret: randomBytes(32).toString('hex'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 8 * 60 * 60 * 1000,
      },
    }),
  )
  const router = express.Router()
  router.get('/me', (req, res) => res.json({ user: req.session.user ?? null }))
  router.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
      if (err) return next(err)
      res.clearCookie('deskfix.sid').sendStatus(204)
    })
  })
  router.use(
    rateLimit({
      windowMs: 600000,
      limit: 30,
      message: { error: 'Too many attempts. Try again in 10 minutes.' },
    }),
  )
  async function signIn(req, res, account, status) {
    await promisify(req.session.regenerate.bind(req.session))()
    const { name, email, role } = account
    req.session.user = { id: account._id.toString(), name, email, role }
    res.status(status).json({ user: req.session.user })
  }
  router.post('/demo', async (req, res) => {
    await promisify(req.session.regenerate.bind(req.session))()
    const id = randomBytes(16).toString('hex')
    await demos.insertMany(examples().map(ticket => ({...ticket,ownerId:id})))
    req.session.user = {id,name:'Demo',role:'IT staff',demo:true}
    res.json({user:req.session.user})
  })
  router.post('/register', async (req, res) => {
    const { name, email, password, staffKey } = req.body ?? {}
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      name.trim().length > 60 ||
      typeof email !== 'string' ||
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' ||
      password.trim().length < 8 ||
      Buffer.byteLength(password) > 72
    ) {
      return res
        .status(400)
        .json({
          error:
            'Enter a valid name, email and password (8+ characters, up to 72 bytes).',
        })
    }
    if (staffKey && staffKey !== staffCode)
      return res
        .status(403)
        .json({ error: 'Check the staff code in the server window.' })
    const account = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: staffKey ? 'IT staff' : 'Student',
      passwordHash: await bcrypt.hash(password, 12),
    }
    try {
      await users.insertOne(account)
    } catch (err) {
      if (err.code === 11000)
        return res
          .status(409)
          .json({ error: 'This email is registered. Sign in instead.' })
      throw err
    }
    await signIn(req, res, account, 201)
  })
  router.post('/login', async (req, res) => {
    const { email, password } = req.body ?? {}
    const account =
      typeof email === 'string' &&
      (await users.findOne({ email: email.trim().toLowerCase() }))
    if (
      !account ||
      typeof password !== 'string' ||
      Buffer.byteLength(password) > 72 ||
      !(await bcrypt.compare(password, account.passwordHash))
    ) {
      return res.status(401).json({ error: 'Incorrect email or password.' })
    }
    await signIn(req, res, account, 200)
  })
  app.use('/api/auth', router)
  app.use('/api/tickets', (req, res, next) => {
    const user = req.session.user
    if (!user) return res.status(401).json({ error: 'Sign in to continue.' })
    req.user = user
    req.scope = !user.demo && user.role === 'IT staff' ? {} : { ownerId: user.id }
    next()
  })
}
