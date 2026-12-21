import Auth from './Auth.jsx'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { statuses, priorities, college, categories } from '../options.js'
import { request } from './api.js'
import TicketForm from './TicketForm.jsx'
import Ticket from './Ticket.jsx'
import './style.css'

function App({ user, logout }) {
  const staff = user.role === 'IT staff'
  const [category, setCategory] = useState('All categories')
  const [priority, setPriority] = useState('All Priorities')
  const [tickets, setTickets] = useState([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('All tickets')
  const [search, setSearch] = useState('')
  const [order, setOrder] = useState('Newest')
  const [edit, setEdit] = useState(null)
  const [revision, setRevision] = useState(0)

  async function run(action) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      return await action()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    run(async () => setTickets(await request()))
  }, [])

  function clear() {
    setCategory('All categories')
    setPriority('All Priorities')
    setSearch('')
    setFilter('All tickets')
  }
  function replace(saved) {
    setTickets((old) => old.map((t) => (t._id === saved._id ? saved : t)))
  }
  function save(data) {
    run(async () => {
      if (edit) {
        replace(await request('PUT', edit._id, data))
        setMessage('Changes saved.')
      } else {
        const created = await request('POST', '', data)
        setTickets((old) => [created, ...old])
        setMessage('Ticket created.')
      }
      setEdit(null)
      setRevision((n) => n + 1)
      clear()
    })
  }
  function change(ticket, status) {
    run(async () => {
      replace(await request('PATCH', ticket._id, { status }))
      setMessage(ticket.title + ' moved to ' + status + '.')
    })
  }
  function remove(ticket) {
    if (
      !window.confirm(
        'Permanently delete “' + ticket.title + '” and its history?',
      )
    )
      return
    run(async () => {
      await request('DELETE', ticket._id)
      setTickets((old) => old.filter((t) => t._id !== ticket._id))
      if (edit?._id === ticket._id) setEdit(null)
      setMessage('Ticket deleted.')
    })
  }

  const matches = (t, s) => s === 'All tickets' || t.status === s
  const visible = tickets.filter(
    (t) =>
      matches(t, filter) &&
      (category === 'All categories' || t.category === category) &&
      (priority === 'All Priorities' || t.priority === priority) &&
      (t.title + ' ' + t.location)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  )
  if (order === 'Priority')
    visible.sort(
      (a, b) => priorities.indexOf(b.priority) - priorities.indexOf(a.priority),
    )

  return (
    <>
      <header>
        <b>✳</b> DeskFix <small>{college}</small>
      </header>
      <main>
        <div className="account">
          <h1>{staff ? 'IT work queue' : 'My tickets'}</h1>
          <div>
            {user.name} · {user.role}{' '}
            <button disabled={busy} onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
        <p>{user.demo?'Practice queue · These sample tickets are separate from registered accounts.':'Report equipment issues and track repairs across campus.'}</p>
        <nav aria-label="Filter by status">
          {['All tickets', ...statuses].map((s) => (
            <button
              key={s}
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
            >
              {s}
              <strong>{tickets.filter((t) => matches(t, s)).length}</strong>
            </button>
          ))}
        </nav>
        {error && (
          <p role="alert">
            {error}{' '}
            <button onClick={() => window.location.reload()}>Reload</button>
          </p>
        )}
        <div role="status">{busy ? 'Working…' : message}</div>
        <div className="layout">
          <TicketForm
            key={edit?._id ?? revision}
            edit={edit}
            save={save}
            cancel={() => setEdit(null)}
            busy={busy}
          />
          <section>
            <div className="bar">
              <h2>Tickets ({visible.length})</h2>
              <select
                aria-label="Category filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {['All categories', ...categories].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                aria-label="Priority filter"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option>All Priorities</option>
                {priorities.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <input
                type="search"
                aria-label="Search"
                placeholder="Search issue or location"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                aria-label="Sort"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
              >
                <option>Newest</option>
                <option>Priority</option>
              </select>
            </div>
            {visible.map((t) => (
              <Ticket
                key={t._id}
                ticket={t}
                staff={staff}
                addNote={(text) =>
                  run(async () => {
                    replace(await request('POST', t._id + '/notes', { text }))
                    setMessage('Note added.')
                    return true
                  })
                }
                busy={busy}
                edit={() => {
                  setEdit(t)
                  document
                    .querySelector('form')
                    .scrollIntoView({ block: 'nearest' })
                }}
                change={(s) => change(t, s)}
                remove={() => remove(t)}
              />
            ))}
            {!busy &&
              !error &&
              !visible.length &&
              (tickets.length ? (
                <p>
                  No matching tickets.{' '}
                  <button onClick={clear}>Clear filters</button>
                </p>
              ) : (
                <p>Create a ticket to start your queue.</p>
              ))}
          </section>
        </div>
      </main>
    </>
  )
}
createRoot(document.getElementById('root')).render(
  <Auth>{(user, logout) => <App user={user} logout={logout} />}</Auth>,
)
