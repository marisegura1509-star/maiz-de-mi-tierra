
import 'dotenv/config'
import express from 'express'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crearManejadorReservas } from './reservas.js'

const app = express()
const puerto = process.env.PORT || 3000
const directorio = dirname(fileURLToPath(import.meta.url))
const dist = join(directorio, '..', 'dist')

if (!process.env.DATABASE_URL) {
  console.error('Falta configurar DATABASE_URL.')
  process.exit(1)
}

if (!process.env.MAIZ_ADMIN_PASSWORD || process.env.MAIZ_ADMIN_PASSWORD.length < 16) {
  console.error('Falta configurar una contraseña de administración válida.')
  process.exit(1)
}

const reservas = crearManejadorReservas()

app.use(reservas)
app.use(express.static(dist))

app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/')) {
    return res.sendFile(join(dist, 'index.html'))
  }

  next()
})

const servidor = app.listen(puerto, '0.0.0.0', () => {
  console.log(`Maíz de mi Tierra funcionando en el puerto ${puerto}`)
})

function cerrar() {
  servidor.close(async () => {
    await reservas.cerrar()
    process.exit(0)
  })
}

process.on('SIGTERM', cerrar)
process.on('SIGINT', cerrar)
