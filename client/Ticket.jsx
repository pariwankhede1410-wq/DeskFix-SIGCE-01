import React from 'react'
import { statuses } from '../options.js'

function time(date) {
  return new Date(date).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
export default function Ticket({
  ticket,
  staff,
  addNote,
  busy,
  edit,
  change,
  remove,
}) {
  const { title, location, priority, status, history } = ticket
  return (
    <article>
      <div className="row">
        <div className="info">
          <strong>{title}</strong>
          <small>
            {location} · {ticket.category ?? 'Other'} ·{' '}
            {ticket.reporter ?? 'Campus IT'}
          </small>
        </div>
        <span className={priority}>{priority}</span>
        {staff ? (
          <select
            aria-label={'Status of ' + title}
            value={status}
            disabled={busy}
            onChange={(e) => change(e.target.value)}
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        ) : (
          <strong>{status}</strong>
        )}
        <button disabled={busy} onClick={edit}>
          Edit
        </button>
      </div>
      <details>
        <summary>
          History ({history.length}) · Notes ({ticket.notes?.length ?? 0})
        </summary>
        <ol>
          {history.map((h, i) => (
            <li key={i}>
              {h.status} · {time(h.at)}
            </li>
          ))}
        </ol>
        <div className="notes">
          {(ticket.notes ?? []).map((n, i) => (
            <p key={i}>
              <strong>
                {n.by} · {n.role}
              </strong>{' '}
              <small>{time(n.at)}</small>
              <br />
              {n.text}
            </p>
          ))}
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const form = e.currentTarget
              if (await addNote(form.elements.text.value)) form.reset()
            }}
          >
            <input
              name="text"
              required
              maxLength={400}
              aria-label="Note"
              placeholder="Add a repair update or question"
            />
            <button disabled={busy}>Add note</button>
          </form>
        </div>
        <button className="danger" disabled={busy} onClick={remove}>
          Delete ticket
        </button>
      </details>
    </article>
  )
}
