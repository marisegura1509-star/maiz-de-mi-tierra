<script setup>
import { ref, onMounted } from 'vue'
import { claveVisitante, consultar } from '../reservas'
const props = defineProps({ admin:Boolean })
const clave = ref('')
const respaldo = ref('')
const recuperar = ref('')
const registros = ref(null)
const cargando = ref(false)
const error = ref('')
async function cargar(restaurar = false) {
  if (cargando.value) return
  cargando.value = true
  error.value = ''
  try {
    const token = props.admin ? clave.value : restaurar ? recuperar.value.trim() : claveVisitante()
    const filas = await consultar(props.admin ? 'administracion' : 'reservas', token)
    if (restaurar) {
      if (!filas.length) throw new Error('Esa clave no tiene reservaciones guardadas.')
      localStorage.setItem('maiz-visitante', token)
      recuperar.value = ''
    }
    registros.value = filas
    if (!props.admin) respaldo.value = token
  } catch (e) { error.value = e.message }
  finally { cargando.value = false }
}
const aviso = ref('')
async function eliminar(reserva) {
  if (cargando.value || !registros.value?.length) return
  let parametro
  if (reserva) {
    const mensaje = `¿Eliminar la reserva de ${reserva.nombre} del ${reserva.fecha} a las ${reserva.horario}?
Código: ${reserva.codigo}`
    if (!window.confirm(mensaje)) return
    parametro = 'codigo=' + encodeURIComponent(reserva.codigo)
  } else {
    const mensaje = `Se eliminarán las ${registros.value.length} reservas de la lista y se liberarán sus horarios. Para confirmar, escribí ELIMINAR.`
    if (window.prompt(mensaje) !== 'ELIMINAR') return
    parametro = 'hasta=' + encodeURIComponent(registros.value[0].codigo)
  }
  cargando.value = true
  error.value = ''
  aviso.value = ''
  try {
    registros.value = await consultar('administracion?' + parametro, clave.value, undefined, 'DELETE')
    if (reserva) aviso.value = 'La reserva ya no figura en el historial.'
    else aviso.value = registros.value.length ? 'La lista cambió. Revisá las reservas que siguen registradas.' : 'La lista de reservaciones está vacía.'
  } catch (e) { error.value = e.message }
  finally { cargando.value = false }
}
function salir() {
  aviso.value = ''
  registros.value = null
  clave.value = ''
  error.value = ''
}
onMounted(() => { if (!props.admin) cargar() })
</script>

<template>
  <section class="historial">
    <h1>{{ admin ? 'Administración de reservaciones' : 'Mis reservaciones' }}</h1>
    <form v-if="admin && registros === null" class="panel" @submit.prevent="cargar()">
      <label>Clave de administración<input type="password" v-model.trim="clave" required autocomplete="current-password"></label>
      <button class="accion" :disabled="cargando">Ingresar</button>
    </form>
    <p v-if="aviso" role="status">{{ aviso }}</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="cargando" role="status">Procesando…</p>
    <template v-if="registros !== null">
      <div class="acciones">
        <button @click="cargar()" :disabled="cargando">Actualizar</button>
        <button v-if="admin && registros.length" :disabled="cargando" @click="eliminar()">Vaciar reservaciones</button>
        <button v-if="admin" @click="salir" :disabled="cargando">Cerrar sesión</button>
        <RouterLink v-else to="/reservaciones">Hacer una reservación</RouterLink>
      </div>
      <p v-if="!registros.length">{{ admin ? 'Todavía no se han registrado reservaciones.' : 'Todavía no tenés reservaciones en este historial.' }}</p>
      <article v-for="r in registros" :key="r.codigo" class="panel">
        <h2>{{ r.fecha.split('-').reverse().join('/') }} · {{ r.horario }}</h2>
        <p>{{ r.personas }} {{ r.personas === 1 ? 'persona' : 'personas' }} · US${{ r.total }} · {{ r.metodo }}</p>
        <p>{{ r.nombre }} · {{ r.correo }} · {{ r.telefono }}</p>
        <small>Código de reserva: {{ r.codigo }}</small>
      <div v-if="admin" class="acciones"><button :disabled="cargando" @click="eliminar(r)">Eliminar reserva</button></div>
      </article>
    </template>
    <button v-if="!admin && error && registros === null" @click="cargar()">Reintentar</button>
    <details v-if="!admin">
      <summary>Consultar mis reservaciones desde otro navegador</summary>
      <p>Guardá tu clave de visitante en privado. Quien la tenga podrá consultar este historial.</p>
      <label v-if="respaldo">Mi clave de visitante<input readonly :value="respaldo" @focus="$event.target.select()"></label>
      <form @submit.prevent="cargar(true)">
        <label>Recuperar otro historial con su clave<input v-model.trim="recuperar" type="password" required pattern="[a-f0-9]{64}" autocomplete="off"></label>
        <small>Al recuperar el historial, este navegador pasará a usar la clave ingresada.</small>
        <button class="accion" :disabled="cargando">Recuperar historial</button>
      </form>
    </details>
  </section>
</template>

<style scoped>
.historial {max-width:820px; margin:auto; padding:2.5rem 5%; display:grid; gap:1.2rem;}
.acciones {display:flex; align-items:center; flex-wrap:wrap; gap:1rem;}
.acciones a {color:#485633;}
.acciones button,summary {cursor:pointer; font:inherit;}
.acciones button {padding:.5rem .85rem; border-radius:1rem; background:white; border:1px solid #887551;}
article {overflow-wrap:anywhere;}
details {background:#fff7e8; padding:1rem; border-radius:.6rem;}
details p,details label,details form {margin-top:1rem;}
details label,details form {display:grid; gap:.5rem;}
details input {padding:.55rem;width:100%;}
</style>
