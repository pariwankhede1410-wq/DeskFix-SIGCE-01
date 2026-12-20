import { openDatabase } from './database.js'
import { examples } from './examples.js'

const db = await openDatabase()
try {
  if (await db.tickets.findOne()) console.log('Queue already contains tickets. No changes made.')
  else {
    await db.tickets.insertMany(examples())
    console.log('Added four sample tickets for registered IT staff.')
  }
} finally {
  await db.close()
}
