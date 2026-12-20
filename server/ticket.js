import { categories, priorities } from '../options.js'

export function readFields(body) {
  const { title, location, priority, category = 'Other' } = body ?? {}
  if (
    typeof title !== 'string' ||
    title.trim().length < 3 ||
    title.trim().length > 90
  )
    return null
  if (
    typeof location !== 'string' ||
    location.trim().length < 2 ||
    location.trim().length > 50
  )
    return null
  if (!categories.includes(category)) return null
  if (!priorities.includes(priority)) return null
  return { category, title: title.trim(), location: location.trim(), priority }
}

export function newTicket(fields, createdAt = new Date()) {
  return {
    ...fields,
    status: 'Open',
    createdAt,
    history: [{ status: 'Open', at: createdAt }],
  }
}
