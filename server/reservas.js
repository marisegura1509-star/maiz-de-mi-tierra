
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import pg from 'pg'
import { claveAdmin } from './almacen.js'

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10000,
})


let esquema

function prepararEsquema() {
  if (!esquema) {
    esquema = pool.query(`
      CREATE TABLE IF NOT EXISTS reservas (
        id BIGSERIAL PRIMARY KEY,
        dueno TEXT NOT NULL,
        intento TEXT NOT NULL,
        datos JSONB NOT NULL,
        CONSTRAINT reservas_dueno_intento_unique UNIQUE (dueno, intento)
      );

      CREATE UNIQUE INDEX IF NOT EXISTS reservas_fecha_horario_unique
      ON reservas ((datos->>'fecha'), (datos->>'horario'));

      CREATE INDEX IF NOT EXISTS reservas_fecha_idx
      ON reservas ((datos->>'fecha'));
    `)
  }

  return esquema
}

const hash = valor => createHash('sha256').update(valor).digest()
const tokenValido = /^[a-f0-9]{64}$/

const horarios = [
  '8:00 a. m. – 11:00 a. m.',
  '11:00 a. m. – 2:00 p. m.',
  '2:00 p. m. – 5:00 p. m.',
]

const metodos = [
  'Tarjeta de crédito o débito',
  'Transferencia bancaria',
  'Pago presencial',
]

const texto = (v, limite) =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= limite

function valida(r) {
  if (!r || typeof r.fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.fecha)) {
    return false
  }

  const dia = new Date(r.fecha + 'T12:00:00Z')
  const hoy = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Costa_Rica',
  }).format(new Date())

  return (
    Number.isFinite(dia.valueOf()) &&
    dia.toISOString().startsWith(r.fecha) &&
    r.fecha >= hoy &&
    horarios.includes(r.horario) &&
    metodos.includes(r.metodo) &&
    Number.isInteger(r.personas) &&
    r.personas >= 1 &&
    r.personas <= 10 &&
    texto(r.nombre, 160) &&
    texto(r.correo, 254) &&
    /^\S+@\S+\.\S+$/.test(r.correo) &&
    texto(r.telefono, 40) &&
    /^[a-f0-9-]{36}$/.test(r.intento)
  )
}

async function disponibles(fecha, conexion = pool) {
  const resultado = await conexion.query(
    "SELECT datos->>'horario' AS horario FROM reservas WHERE datos->>'fecha' = $1",
    [fecha]
  )

  const ocupados = resultado.rows.map(r => r.horario)

  return horarios.filter(turno => !ocupados.includes(turno))
}

export function crearManejadorReservas() {
  const manejador = async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    const ruta = url.pathname

    if (![
      '/api/reservas',
      '/api/administracion',
      '/api/disponibilidad',
    ].includes(ruta)) {
      return next()
    }

    function enviar(estado, valor) {
      res.writeHead(estado, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      })
      res.end(JSON.stringify(valor))
    }

    const token = (req.headers.authorization || '').replace(/^Bearer /, '')

    try {
     await prepararEsquema()

      if (ruta === '/api/disponibilidad') {
        if (req.method !== 'GET') return enviar(405, {})

        const fecha = url.searchParams.get('fecha')

        if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
          return enviar(400, {})
        }

        return enviar(200, await disponibles(fecha))
      }

      if (ruta === '/api/administracion') {
        if (
          !token ||
          !timingSafeEqual(hash(token), hash(claveAdmin()))
        ) {
          return enviar(401, {})
        }

        if (req.method === 'DELETE') {
          const codigo = url.searchParams.get('codigo')
          const hasta = url.searchParams.get('hasta')

          if (Boolean(codigo) === Boolean(hasta)) {
            return enviar(400, {})
          }

          if (codigo) {
            await pool.query(
              "DELETE FROM reservas WHERE datos->>'codigo' = $1",
              [codigo]
            )
          } else {
            await pool.query(
              `DELETE FROM reservas WHERE id <= (
                SELECT id FROM reservas WHERE datos->>'codigo' = $1
              )`,
              [hasta]
            )
          }
        } else if (req.method !== 'GET') {
          return enviar(405, {})
        }

        const resultado = await pool.query(
          'SELECT datos FROM reservas ORDER BY id DESC'
        )

        return enviar(200, resultado.rows.map(r => r.datos))
      }

      if (!tokenValido.test(token)) return enviar(401, {})

      const dueno = hash(token).toString('hex')

      if (req.method === 'GET') {
        const resultado = await pool.query(
          'SELECT datos FROM reservas WHERE dueno = $1 ORDER BY id DESC',
          [dueno]
        )

        return enviar(200, resultado.rows.map(r => r.datos))
      }

      if (req.method !== 'POST') return enviar(405, {})

      let body = ''
      req.setEncoding('utf8')

      for await (const chunk of req) {
        body += chunk

        if (body.length > 8192) return enviar(413, {})
      }

      let r

      try {
        r = JSON.parse(body)
      } catch {
        return enviar(400, {})
      }

      if (!valida(r)) return enviar(400, {})

      const datos = {
        codigo: 'MJ-' + randomUUID(),
        fecha: r.fecha,
        horario: r.horario,
        personas: r.personas,
        nombre: r.nombre.trim(),
        correo: r.correo.trim(),
        telefono: r.telefono.trim(),
        metodo: r.metodo,
        total: r.personas * 45,
      }

      const conexion = await pool.connect()

      try {
        await conexion.query('BEGIN')

        const previa = await conexion.query(
          'SELECT datos FROM reservas WHERE dueno = $1 AND intento = $2',
          [dueno, r.intento]
        )

        if (previa.rows.length) {
          await conexion.query('COMMIT')
          return enviar(200, previa.rows[0].datos)
        }

        const libres = await disponibles(r.fecha, conexion)

        if (!libres.includes(r.horario)) {
          await conexion.query('ROLLBACK')
          return enviar(409, { libres })
        }

        await conexion.query(
          'INSERT INTO reservas (dueno, intento, datos) VALUES ($1, $2, $3)',
          [dueno, r.intento, JSON.stringify(datos)]
        )

        await conexion.query('COMMIT')
        return enviar(200, datos)
      } catch (error) {
        await conexion.query('ROLLBACK').catch(() => {})

        if (error.code === '23505') {
          const previa = await pool.query(
            'SELECT datos FROM reservas WHERE dueno = $1 AND intento = $2',
            [dueno, r.intento]
          )

          if (previa.rows.length) {
            return enviar(200, previa.rows[0].datos)
          }

          return enviar(409, { libres: await disponibles(r.fecha) })
        }

        throw error
      } finally {
        conexion.release()
      }
    } catch (error) {
      console.error('Error en reservaciones:', error.message)
      return enviar(500, {})
    }
  }

  manejador.cerrar = () => pool.end()

  return manejador
}

export function instalar(server) {
  const manejador = crearManejadorReservas()

  server.middlewares.use(manejador)
  server.httpServer?.once('close', manejador.cerrar)
}
