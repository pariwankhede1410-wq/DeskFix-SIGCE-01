async function send(path, method, data) {
  const response = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-DeskFix': '1' },
    body: JSON.stringify(data),
  })
  if (response.status === 204) return
  const result = await response.json().catch(() => null)
  if (!response.ok || !result)
    throw Error(result?.error || 'Check the server and reload.')
  return result
}
export function auth(action, data) {
  return send('auth/' + action, action === 'me' ? 'GET' : 'POST', data)
}
export function request(method = 'GET', id = '', data) {
  return send('tickets' + (id ? '/' + id : ''), method, data)
}
