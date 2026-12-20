import React, { useEffect, useState } from 'react'
import { college } from '../options.js'
import { auth } from './api.js'

function Login({ onUser }) {
  const [register, setRegister] = useState(false)
  const [staff, setStaff] = useState(false)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function demo() {
    setBusy(true)
    setError('')
    try { onUser((await auth('demo')).user) }
    catch(err) { setError(err.message) }
    finally { setBusy(false) }
  }
  async function submit(e) {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    setError('')
    try {
      onUser((await auth(register ? 'register' : 'login', fields)).user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="welcome">
      <div className="campus">
        <div className="brand">
          <b>✳</b> DeskFix
        </div>
        <div>
          <div className="eyebrow">SIGCE &nbsp; / &nbsp; CAMPUS IT</div>
          <h1>{college}</h1>
          <p>
            Report a problem, follow the repair and talk to the IT team in one
            place.
          </p>
        </div>
        <svg
          viewBox="0 0 500 145"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="381" cy="46" r="32" fill="#c3f383" stroke="none" />
          <path
            d="M0 142H500M40 142V78H460V142M90 78V55H410V78"
            fill="#252955"
          />
          <path d="M180 142V45H320V142M161 45L250 9L339 45Z" fill="#252955" />
          <circle cx="250" cy="31" r="7" />
          {[60, 95, 130, 345, 380, 415].map((x) => (
            <path key={x} d={'M' + x + ' 93h16v13h-16z m0 24h16v13h-16z'} />
          ))}
          {[192, 223, 254, 285].map((x) => (
            <path key={x} d={'M' + x + ' 57h20v72h-20z'} />
          ))}
          <path d="M166 142v-12h168v12M166 136h168" />
        </svg>
      </div>
      <form className="login" onSubmit={submit}>
        <h2>{register ? 'Create account' : 'Welcome back'}</h2>
        <p>
          {register
            ? 'Join the campus help desk.'
            : 'Sign in to your campus help desk.'}
        </p>
        {register && (
          <label>
            Full name
            <input
              name="name"
              autoComplete="name"
              required
              minLength="2"
              maxLength="60"
            />
          </label>
        )}
        <label>
          Email address
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            maxLength="150"
            placeholder="name@example.com"
          />
        </label>
        <label>
          Password
          <input
            type={show ? 'text' : 'password'}
            name="password"
            required
            minLength="8"
            autoComplete={register ? 'new-password' : 'current-password'}
            placeholder="At least 8 characters"
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />{' '}
          Show password
        </label>
        {register && (
          <>
            <label>
              Account type
              <select
                onChange={(e) => setStaff(e.target.value === 'IT staff')}
                value={staff ? 'IT staff' : 'Student'}
              >
                <option>Student</option>
                <option>IT staff</option>
              </select>
            </label>
            {staff && (
              <label>
                Staff code
                <input
                  required
                  name="staffKey"
                  placeholder="From the server window"
                />
              </label>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
        </button>
        <button
          className="link"
          disabled={busy}
          type="button"
          onClick={() => {
            setRegister(!register)
            setError('')
            setStaff(false)
            setShow(false)
          }}
        >
          {register
            ? 'Already registered? Sign in'
            : 'New here? Create account'}
        </button>
        {!register && <button type="button" className="demo" disabled={busy} onClick={demo}>Try live demo →</button>}
      </form>
    </main>
  )
}

export default function Auth({ children }) {
  const [user, setUser] = useState(undefined)
  const [error, setError] = useState('')
  useEffect(() => {
    auth('me')
      .then((data) => setUser(data.user))
      .catch((err) => setError(err.message))
  }, [])
  async function logout() {
    try {
      await auth('logout')
      setUser(null)
    } catch (err) {
      setError(err.message)
    }
  }
  if (error)
    return (
      <p role="alert">
        {error} <button onClick={() => location.reload()}>Retry</button>
      </p>
    )
  if (user === undefined) return <main>Opening DeskFix…</main>
  if (!user) return <Login onUser={setUser} />
  return children(user, logout)
}
