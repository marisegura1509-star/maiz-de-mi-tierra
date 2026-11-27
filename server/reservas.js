import { DatabaseSync } from 'node:sqlite'
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import { join } from 'node:path'
import { claveAdmin, directorio } from './almacen.js'

const hash = valor => createHash('sha256').update(valor).digest()
const tokenValido = /^[a-f0-9]{64}$/
const horarios = ['8:00 a. m. – 11:00 a. m.', '11:00 a. m. – 2:00 p. m.', '2:00 p. m. – 5:00 p. m.']
const metodos = ['Tarjeta de crédito o débito', 'Transferencia bancaria', 'Pago presencial']
const texto = (v, limite) => typeof v === 'string' && v.trim().length > 0 && v.length <= limite

function valida(r) {
  if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.fecha)) return false
  const dia = new Date(r.fecha + 'T12:00:00Z')
  const hoy = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Costa_Rica'}).format(new Date())
  return Number.isFinite(dia.valueOf()) && dia.toISOString().startsWith(r.fecha) && r.fecha >= hoy &&
    horarios.includes(r.horario) && metodos.includes(r.metodo) && Number.isInteger(r.personas) &&
    r.personas >= 1 && r.personas <= 10 && texto(r.nombre,160) && texto(r.correo,254) &&
    /^\S+@\S+\.\S+$/.test(r.correo) && texto(r.telefono,40) && /^[a-f0-9-]{36}$/.test(r.intento)
}

export function instalar(server) {
  const db = new DatabaseSync(join(directorio, 'reservas.sqlite'))
  db.exec('CREATE TABLE IF NOT EXISTS reservas (dueno TEXT NOT NULL, intento TEXT NOT NULL, datos TEXT NOT NULL, UNIQUE(dueno,intento))')
  db.exec("PRAGMA busy_timeout=5000; CREATE INDEX IF NOT EXISTS reservas_fecha ON reservas(json_extract(datos,'$.fecha'))")
  const porFecha = db.prepare("SELECT json_extract(datos,'$.horario') AS horario FROM reservas WHERE json_extract(datos,'$.fecha')=?")
  function disponibles(fecha) {
    const ocupados = porFecha.all(fecha)
    if (ocupados.length >= horarios.length) return []
    return horarios.filter(turno => !ocupados.some(r => r.horario === turno))
  }
  server.httpServer?.once('close', () => db.close())
  server.middlewares.use(async (req, res, next) => {
    const ruta = req.url.split('?')[0]
    if (!['/api/reservas','/api/administracion','/api/disponibilidad'].includes(ruta)) return next()
    function enviar(estado, valor) {
      res.writeHead(estado, {'Content-Type':'application/json', 'Cache-Control':'no-store'})
      res.end(JSON.stringify(valor))
    }
    const token = (req.headers.authorization || '').replace(/^Bearer /,'')
    try {
      if (ruta === '/api/disponibilidad') {
        if (req.method !== 'GET') return enviar(405,{})
        const fecha = new URL(req.url, 'http://localhost').searchParams.get('fecha')
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return enviar(400,{})
        return enviar(200, disponibles(fecha))
      }
      if (ruta === '/api/administracion') {
        if (!token || !timingSafeEqual(hash(token),hash(claveAdmin()))) return enviar(401,{})
        if (req.method === 'DELETE') {
          const parametros = new URL(req.url, 'http://localhost').searchParams
          const codigo = parametros.get('codigo')
          const hasta = parametros.get('hasta')
          if (Boolean(codigo) === Boolean(hasta)) return enviar(400,{})
          if (codigo) {
            db.prepare("DELETE FROM reservas WHERE json_extract(datos,'$.codigo')=?").run(codigo)
          } else {
            // La primera reserva visible delimita la lista confirmada por el administrador.
            db.prepare(`DELETE FROM reservas WHERE rowid <= (
              SELECT rowid FROM reservas WHERE json_extract(datos,'$.codigo')=?
            )`).run(hasta)
          }
        } else if (req.method !== 'GET') {
          return enviar(405,{})
        }
        return enviar(200, db.prepare('SELECT datos FROM reservas ORDER BY rowid DESC').all().map(r => JSON.parse(r.datos)))
      }
      if (!tokenValido.test(token)) return enviar(401,{})
      const dueno = hash(token).toString('hex')
      if (req.method === 'GET') {
        return enviar(200, db.prepare('SELECT datos FROM reservas WHERE dueno=? ORDER BY rowid DESC').all(dueno).map(r => JSON.parse(r.datos)))
      }
      if (req.method !== 'POST') return enviar(405,{})
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 8192) return enviar(413,{})
      }
      let r
      try { r = JSON.parse(body) } catch { return enviar(400,{}) }
      if (!valida(r)) return enviar(400,{})
      const datos = {codigo:'MJ-' + randomUUID(), fecha:r.fecha, horario:r.horario, personas:r.personas,
        nombre:r.nombre.trim(), correo:r.correo.trim(), telefono:r.telefono.trim(), metodo:r.metodo, total:r.personas*45}
      db.exec('BEGIN IMMEDIATE')
      try {
        const previa = db.prepare('SELECT datos FROM reservas WHERE dueno=? AND intento=?').get(dueno,r.intento)
        if (previa) {
          db.exec('COMMIT')
          return enviar(200,JSON.parse(previa.datos))
        }
        const libres = disponibles(r.fecha)
        if (!libres.includes(r.horario)) {
          db.exec('ROLLBACK')
          return enviar(409,{ libres })
        }
        db.prepare('INSERT INTO reservas VALUES(?,?,?)').run(dueno,r.intento,JSON.stringify(datos))
        db.exec('COMMIT')
      } catch (error) {
        if (db.isTransaction) db.exec('ROLLBACK')
        throw error
      }
      return enviar(200,datos)
    } catch {
      return enviar(500,{})
    }
  })
}
