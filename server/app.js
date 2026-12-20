import { installAuth } from './auth.js'
import express from 'express'
import { ObjectId } from 'mongodb'
import { statuses } from '../options.js'
import { readFields, newTicket } from './ticket.js'

const invalid =
  'Use 3–90 characters for issue, 2–50 for location and choose a priority.'
const missing = 'Ticket missing. Reload to update your queue.'

export function createApp({ tickets, users, demos }, staffCode) {
  const app = express()
  app.use(express.json({ limit: '10kb' }))
  app.use(express.static('dist'))

  installAuth(app, users, staffCode, demos)
  app.use('/api/tickets', (req,res,next) => {
    req.records = req.user.demo ? demos : tickets
    next()
  })
  app.get('/api/tickets', async (req, res) => {
    res.json(await req.records.find(req.scope).sort({ createdAt: -1 }).toArray())
  })

  app.post('/api/tickets', async (req, res) => {
    const fields = readFields(req.body)
    if (!fields) return res.status(400).json({ error: invalid })
    const ticket = newTicket({
      ...fields,
      ownerId: req.user.id,
      reporter: req.user.name,
      notes: [],
    })
    const result = await req.records.insertOne(ticket)
    res.status(201).json({ ...ticket, _id: result.insertedId })
  })

  app.param('id', (req, res, next, id) => {
    if (!ObjectId.isValid(id))
      return res.status(400).json({ error: 'Invalid ticket ID.' })
    req.ticketId = new ObjectId(id)
    next()
  })

  app.put('/api/tickets/:id', async (req, res) => {
    const fields = readFields(req.body)
    if (!fields) return res.status(400).json({ error: invalid })
    const updated = await req.records.findOneAndUpdate(
      { ...req.scope, _id: req.ticketId },
      { $set: fields },
      { returnDocument: 'after' },
    )
    if (!updated) return res.status(404).json({ error: missing })
    res.json(updated)
  })

  app.patch('/api/tickets/:id', async (req, res) => {
    if (req.user.role !== 'IT staff')
      return res.status(403).json({ error: 'Only IT staff can change status.' })
    const status = req.body?.status
    if (!statuses.includes(status))
      return res.status(400).json({ error: 'Invalid status.' })
    // A single document update keeps the current status and timeline together.
    const updated = await req.records.findOneAndUpdate(
      { ...req.scope, _id: req.ticketId, status: { $ne: status } },
      { $set: { status }, $push: { history: { status, at: new Date() } } },
      { returnDocument: 'after' },
    )
    const ticket =
      updated ?? (await req.records.findOne({ ...req.scope, _id: req.ticketId }))
    if (!ticket) return res.status(404).json({ error: missing })
    res.json(ticket)
  })

  app.post('/api/tickets/:id/notes', async (req, res) => {
    const text = req.body?.text
    if (typeof text !== 'string' || !text.trim() || text.trim().length > 400)
      return res
        .status(400)
        .json({ error: 'Notes must contain 1–400 characters.' })
    const note = {
      text: text.trim(),
      by: req.user.name,
      role: req.user.role,
      at: new Date(),
    }
    const ticket = await req.records.findOneAndUpdate(
      { ...req.scope, _id: req.ticketId },
      { $push: { notes: note } },
      { returnDocument: 'after' },
    )
    if (!ticket) return res.status(404).json({ error: missing })
    res.status(201).json(ticket)
  })
  app.delete('/api/tickets/:id', async (req, res) => {
    const result = await req.records.deleteOne({ ...req.scope, _id: req.ticketId })
    if (!result.deletedCount) return res.status(404).json({ error: missing })
    res.sendStatus(204)
  })

  app.use((req, res) => res.status(404).json({ error: 'Unknown route.' }))
  app.use((err, req, res, next) => {
    if (err.status === 400)
      return res.status(400).json({ error: 'Invalid JSON.' })
    if (err.status === 413)
      return res.status(413).json({ error: 'Request too large.' })
    console.error(err.name)
    res
      .status(500)
      .json({ error: 'Database operation failed. Please try again.' })
  })
  return app
}
