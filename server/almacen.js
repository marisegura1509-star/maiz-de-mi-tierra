import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const directorio = process.env.MAIZ_DATOS || join(homedir(), '.maiz-de-mi-tierra')
mkdirSync(directorio, { recursive: true, mode: 0o700 })

export function claveAdmin() {
  const clave = process.env.MAIZ_ADMIN_PASSWORD

  if (!clave || clave.length < 16) {
    throw new Error('Falta configurar MAIZ_ADMIN_PASSWORD en el archivo .env')
  }

  return clave
}
