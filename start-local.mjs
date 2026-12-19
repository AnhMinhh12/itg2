import {accessSync} from 'node:fs'
accessSync(new URL('./dist/index.html',import.meta.url))
const port=Number(process.env.ITG_LOCAL_PORT || 4173)
if (!Number.isInteger(port) || port<1 || port>65535) throw Error('ITG_LOCAL_PORT không hợp lệ')
Object.assign(process.env,{
  HOST:'127.0.0.1',PORT:String(port),ITG_SERVE_DIST:'1',
  CORS_ORIGIN:'http://127.0.0.1:'+port+',http://localhost:'+port
})
await import('./backend/src/server.js')
