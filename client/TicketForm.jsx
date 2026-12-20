import React from 'react'
import { categories, priorities } from '../options.js'

export default function TicketForm({ edit, save, cancel, busy }) {
  function submit(event) {
    event.preventDefault()
    save(Object.fromEntries(new FormData(event.currentTarget)))
  }
  return (
    <form onSubmit={submit}>
      <h2>{edit ? 'Edit ticket' : 'New ticket'}</h2>
      <label>
        Issue
        <input
          required
          name="title"
          defaultValue={edit?.title}
          minLength={3}
          maxLength={90}
          placeholder="e.g. Screen flickering"
        />
      </label>
      <label>
        Location
        <input
          required
          name="location"
          defaultValue={edit?.location}
          minLength={2}
          maxLength={50}
          placeholder="e.g. Lab 3, PC 12"
        />
      </label>
      <label>
        Category
        <select name="category" defaultValue={edit?.category ?? 'Hardware'}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Priority
        <select name="priority" defaultValue={edit?.priority ?? 'Medium'}>
          {priorities.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <button className="primary" disabled={busy}>
        {edit ? 'Save changes' : '+ Create ticket'}
      </button>
      {edit && (
        <button type="button" onClick={cancel} disabled={busy}>
          Cancel
        </button>
      )}
    </form>
  )
}
