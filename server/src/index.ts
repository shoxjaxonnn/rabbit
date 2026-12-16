import app from './app.js'
import { env } from './env.js'
import { store } from './db.js'

app.listen(env.port, () => console.log(`[tasdiq] http://localhost:${env.port}  (db: ${store.mode})`))
