import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { openDatabase } from '../server/database.js'
import { createApp } from '../server/app.js'

test('Ticket API with an isolated local MongoDB collection', async (t) => {
  const db = await openDatabase(true)
  const { tickets, close } = db
  const server = createApp(db, 'staff-test').listen(0, '127.0.0.1')
  t.after(async () => {
    server.close()
    await close()
  })
  await once(server, 'listening')
  let cookie = ''
  const base = 'http://127.0.0.1:' + server.address().port + '/api/'
  async function auth(action, data, code) {
    const res = await fetch(base + 'auth/' + action, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-DeskFix': '1',
        Cookie: cookie,
      },
      body: JSON.stringify(data),
    })
    assert.equal(res.status, code)
    if (res.ok && code !== 204) {
      cookie = res.headers.get('set-cookie').split(';')[0]
      const { user } = await res.json()
      assert.equal(user.passwordHash, undefined)
      return user
    }
  }
  async function call(method, path, code, data) {
    const response = await fetch(
      'http://127.0.0.1:' + server.address().port + '/api/tickets' + path,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-DeskFix': '1',
          Cookie: cookie,
        },
        body: JSON.stringify(data),
      },
    )
    assert.equal(response.status, code)
    if (code !== 204) return response.json()
  }
  await call('GET', '', 401)
  const student = {
    email: 'student@example.com',
    name: 'Student One',
    password: 'fake-password-1',
  }
  const user = await auth('register', { ...student, role: 'IT staff' }, 201)
  assert.equal(user.role, 'Student')
  assert.notEqual((await db.users.findOne()).passwordHash, student.password)
  await auth('register', student, 409)
  await auth('register', { ...student, email: 'not-an-email' }, 400)
  await auth('register', { ...student, email: 'noatsign.com' }, 400)
  await auth('register', { ...student, email: 'missingdot@example' }, 400)
  await auth('register', { ...student, password: 'abc' }, 400)
  await auth('register', { ...student, password: 'seven77' }, 400)
  await auth('register', { ...student, email: 'STUDENT@EXAMPLE.COM' }, 409)
  await auth('register', { ...student, email: 'Student@Example.com' }, 409)
  await auth('login', { email: 'nonexistent@example.com', password: 'whatever-123' }, 401)
  const input = {
    title: '  Broken monitor ',
    location: 'Lab 3',
    priority: 'High',
  }
  await call('POST', '', 400, { ...input, title: '   ' })
  await call('POST', '', 400, { ...input, title: '' })
  await call('POST', '', 400, { ...input, category: 'Plumbing' })
  await call('POST', '', 400, { ...input, priority: 'Urgent' })
  assert.equal(await tickets.countDocuments(), 0)
  const ticket = await call('POST', '', 201, input)
  assert.equal(ticket.status, 'Open')
  assert.equal(ticket.title, 'Broken monitor')
  assert.deepEqual(await call('GET', '', 200), [ticket])
  const path = '/' + ticket._id
  await call('PATCH', path, 403, { status: 'Resolved' })
  await call('POST', path + '/notes', 201, { text: 'Please visit at noon.' })
  await auth('logout', {}, 204)
  await call('GET', '', 401)
  await auth('login', { ...student, password: 'wrong' }, 401)
  await auth('login', student, 200)
  assert.equal((await call('GET', '', 200))[0].notes.length, 1)
  await auth('register', { ...student, email: 'second@example.com' }, 201)
  assert.deepEqual(await call('GET', '', 200), [])
  await call('PUT', path, 404, input)
  await call('DELETE', path, 404)
  await call('POST', path + '/notes', 404, { text: 'test' })
  const staff = { ...student, email: 'it@example.com' }
  await auth('register', { ...staff, staffKey: 'wrong' }, 403)
  await auth('register', { ...staff, staffKey: 'staff-test' }, 201)
  await call('PATCH', path, 400, { status: 'Oops' })
  await call('PATCH', path, 200, { status: 'Resolved' })
  assert.equal((await tickets.findOne()).status, 'Resolved')
  const again = await call('PATCH', path, 200, { status: 'Resolved' })
  assert.equal(again.history.length, 2)
  const edited = await call('PUT', path, 200, {
    ...input,
    title: 'New display',
    status: 'Open',
  })
  assert.equal(edited.title, 'New display')
  assert.equal(edited.status, 'Resolved')
  assert.equal(edited.history.length, 2)
  await call('PUT', path, 400, { ...input, location: '' })
  await call('POST',path+'/notes',400,{text:' '})
  await call('POST',path+'/notes',400,{text:'x'.repeat(401)})
  await call('POST',path+'/notes',201,{text:'x'.repeat(400)})
  await auth('demo',{},200)
  const demo=await call('GET','',200)
  assert.equal(demo.length,4)
  await call('DELETE',path,404)
  await call('PATCH','/'+demo[0]._id,200,{status:'Resolved'})
  await auth('demo',{},200)
  await call('DELETE','/'+demo[0]._id,404)
  await auth('login',staff,200)
  assert.equal((await call('GET','',200)).length,1)
  await call('DELETE', '/bad', 400)
  await call('DELETE', path, 204)
  await call('DELETE', path, 404)
  assert.equal(await tickets.countDocuments(), 0)
})
