import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createApp } from './app.js'
import { openDatabase } from './database.js'

async function listen(app, port) {
  const server = app.listen(port, '127.0.0.1')
  await once(server,'listening')
  return server
}

let db
try {
  if (!existsSync('dist/index.html')) throw new Error('Missing React build. Run npm.cmd run build.')
  db = await openDatabase()
  const staffCode = randomBytes(6).toString('hex')
  const app = createApp(db,staffCode)
  const server = await listen(app,4000).catch(error=>{
    if (error.code !== 'EADDRINUSE') throw error
    return listen(app,0)
  })
  const url = 'http://127.0.0.1:'+server.address().port
  console.log('DeskFix ready. Open '+url)
  console.log('IT staff registration code (local demo only):',staffCode)
  console.log('Leave this window open. Press Ctrl+C to stop.')
  if(process.platform==='win32' && process.argv.includes('--open')){
    const browser=spawn('explorer.exe',[url],{detached:true,stdio:'ignore'})
    browser.on('error',()=>console.log('Open the address above in your browser.'))
    browser.unref()
  }
  async function stop() {
    server.close()
    await once(server,'close')
    await db.close()
  }
  process.once('SIGINT',stop)
  process.once('SIGTERM',stop)
} catch (error) {
  console.error('DeskFix could not start.',error.code||error.name)
  if(!process.env.MONGODB_URI) console.error(error.message)
  console.error('Close older DeskFix windows, extract the full ZIP to a local folder, then retry.')
  await db?.close()
  process.exitCode=1
}
