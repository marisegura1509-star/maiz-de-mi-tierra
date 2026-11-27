export function claveVisitante() {
  let clave = localStorage.getItem('maiz-visitante')
  if (!clave) {
    const bytes = crypto.getRandomValues(new Uint8Array(32))
    clave = Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('')
    localStorage.setItem('maiz-visitante', clave)
  }
  return clave
}

export async function consultar(ruta, clave, datos, metodo = datos ? 'POST' : 'GET') {
  const respuesta = await fetch('/api/' + ruta, {
    method: metodo,
    headers: {Authorization: 'Bearer ' + clave, 'Content-Type':'application/json'},
    body: datos ? JSON.stringify(datos) : undefined,
  })
  if (respuesta.status === 409) {
    const conflicto = new Error('Otro grupo acaba de reservar ese horario.')
    conflicto.libres = (await respuesta.json()).libres
    throw conflicto
  }
  if (!respuesta.ok) throw new Error(respuesta.status === 401 ? 'Clave incorrecta.' : 'No se pudo completar la operación. Revisá los datos y volvé a intentarlo.')
  return respuesta.json()
}
