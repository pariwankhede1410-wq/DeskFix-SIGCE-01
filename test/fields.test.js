import test from 'node:test'
import assert from 'node:assert/strict'
import { readFields, newTicket } from '../server/ticket.js'
const input = {
  category: 'Hardware',
  title: '  Monitor issue ',
  location: 'Lab 2',
  priority: 'High',
}
test('cleans input and discards extra fields', () => {
  assert.deepEqual(readFields({ ...input, status: 'Resolved' }), {
    ...input,
    title: 'Monitor issue',
  })
})
test('invalid fields are rejected', () => {
  for (const change of [
    { title: '  ' },
    { title: 123 },
    { priority: 'Critical' },
    { category: 'Invalid' },
    { location: 'a'.repeat(51) },
  ]) {
    assert.equal(readFields({ ...input, ...change }), null)
  }
})
test('new tickets have one matching history entry', () => {
  const ticket = newTicket(readFields(input))
  assert.deepEqual(ticket.history, [{ status: 'Open', at: ticket.createdAt }])
})
