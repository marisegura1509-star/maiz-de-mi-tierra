<script setup>
import { computed, ref } from 'vue'

import { claveVisitante, consultar } from '../reservas'

const intento = crypto.randomUUID()
const guardando = ref(false)
const error = ref('')
const pasos = ['Fecha', 'Horario', 'Visitantes', 'Datos', 'Pago', 'Confirmación']
const horarios = ref([])
const metodos = ['Tarjeta de crédito o débito', 'Transferencia bancaria', 'Pago presencial']
const paso = ref(0)
const fecha = ref('')
const horario = ref('')
const personas = ref(1)
const nombre = ref('')
const correo = ref('')
const telefono = ref('')
const metodo = ref('')
const codigo = ref('')
const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Costa_Rica' }).format(new Date())
const fechaLegible = computed(() => fecha.value && new Date(fecha.value + 'T12:00:00').toLocaleDateString('es-CR', { dateStyle:'long' }))
async function continuar() {
  if (paso.value > 0 && paso.value < 4) { error.value = ''; paso.value++; return }
  if (guardando.value) return
  guardando.value = true
  error.value = ''
  try {
    if (paso.value === 0) {
      horarios.value = await consultar('disponibilidad?fecha=' + fecha.value, claveVisitante())
      if (!horarios.value.includes(horario.value)) horario.value = ''
      if (!horarios.value.length) {
        error.value = 'Los tres grupos del día ya están reservados. Elegí otra fecha.'
        return
      }
      paso.value++
      return
    }
    const guardada = await consultar('reservas', claveVisitante(), {
      intento, fecha:fecha.value, horario:horario.value, nombre:nombre.value, personas:personas.value,
      telefono:telefono.value, correo:correo.value, metodo:metodo.value,
    })
    codigo.value = guardada.codigo
    paso.value++
  } catch (e) {
    error.value = e.message
    if (Array.isArray(e.libres)) {
      horarios.value = e.libres
      horario.value = ''
      paso.value = e.libres.length ? 1 : 0
      error.value += e.libres.length ? ' Elegí otro horario.' : ' El día está completo. Elegí otra fecha.'
    }
  } finally { guardando.value = false }
}
</script>

<template>
  <section class="reserva">
    <h1>Reserva tu experiencia</h1>
    <p class="acceso"><RouterLink to="/mis-reservaciones">Mis reservaciones</RouterLink></p>
    <ol class="pasos" aria-label="Pasos de la reservación">
      <li v-for="(etiqueta, indice) in pasos" :key="etiqueta" :aria-current="indice === paso ? 'step' : undefined">
        <span>{{ indice + 1 }}</span>{{ etiqueta }}
      </li>
    </ol>
    <div class="campo">
      <form v-if="paso < 5" class="panel" @submit.prevent="continuar">
        <h2 aria-live="polite">{{ ['Selecciona la fecha de tu visita', 'Selecciona un horario', 'Cantidad de personas', 'Datos para la reservación', 'Método de pago'][paso] }}</h2>
        <label v-if="paso === 0">Fecha de visita<input v-model="fecha" :min="hoy" :disabled="guardando" @input="error = ''" type="date" required></label>
        <fieldset v-if="paso === 1"><legend>Horarios de visita</legend>
          <label v-for="turno in horarios" :key="turno" class="opcion"><input type="radio" v-model="horario" :value="turno" name="turno" required>{{ turno }}</label>
        </fieldset>
        <template v-if="paso === 2">
          <label for="personas">Visitantes (máximo 10)</label>
          <div class="cantidad">
            <button type="button" aria-label="Quitar una persona" :disabled="personas <= 1" @click="personas--">−</button>
            <input id="personas" v-model.number="personas" type="number" min="1" max="10" required>
            <button type="button" aria-label="Agregar una persona" :disabled="personas >= 10" @click="personas++">+</button>
          </div>
          <p>US$45 por persona</p>
        </template>
        <template v-if="paso === 3">
          <label>Nombre completo<input v-model.trim="nombre" autocomplete="name" required></label>
          <label>Correo electrónico<input v-model.trim="correo" type="email" autocomplete="email" required></label>
          <label>Teléfono<input v-model.trim="telefono" type="tel" autocomplete="tel" required></label>
        </template>
        <fieldset v-if="paso === 4"><legend>Selecciona tu método de pago</legend>
          <label v-for="opcion in metodos" :key="opcion" class="opcion"><input v-model="metodo" type="radio" name="metodo" :value="opcion" required>{{ opcion }}</label>
        </fieldset>
        <strong v-if="paso === 4">Total de la visita: US${{ personas * 45 }}</strong>
        <small>Reserva de demostración. Cada horario admite un grupo de hasta 10 personas. Máximo tres grupos por día.</small>
        <p v-if="error" role="alert">{{ error }}</p>
        <div class="acciones"><button v-if="paso > 0" :disabled="guardando" class="volver" type="button" @click="paso--">Atrás</button>
          <button class="accion" :disabled="guardando">{{ paso === 4 ? 'Confirmar demostración' : 'Continuar' }}</button></div>
      </form>
      <section v-else class="panel confirmacion" aria-label="Confirmación">
        <img src="../assets/marca.png" alt="Maíz de mi Tierra">
        <h2>Reserva de demostración confirmada</h2>
        <p>Gracias, {{ nombre }}. Estos son los detalles de tu visita de ejemplo.</p>
        <dl><dt>Fecha</dt><dd>{{ fechaLegible }}</dd><dt>Horario</dt><dd>{{ horario }}</dd><dt>Personas</dt><dd>{{ personas }}</dd><dt>Método de pago</dt><dd>{{ metodo }}</dd><dt>Total</dt><dd>US${{ personas * 45 }}</dd><dt>Código de ejemplo</dt><dd>{{ codigo }}</dd></dl>
        <RouterLink class="accion" to="/mis-reservaciones">Ver mis reservaciones</RouterLink>
        <RouterLink to="/">Volver al inicio</RouterLink>
      </section>
    </div>
  </section>
</template>

<style scoped>
.acceso {text-align:center;} .acceso a {color:#465132;} dd {overflow-wrap:anywhere;}
.reserva > h1 { text-align:center; margin:1.5rem 1rem; }
.pasos { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); max-width:1100px; margin:1rem auto 2rem; padding:0 1rem; list-style:none; text-align:center; }
.pasos li { display:grid; justify-items:center; gap:.4rem; font-size:clamp(.66rem,2vw,.95rem); }
.pasos span { display:grid; place-items:center; width:2rem; height:2rem; border-radius:50%; background:#657048; color:white; }
.pasos [aria-current] { font-weight:bold; }
.pasos [aria-current] span { background:#e5b336; color:#503419; }
.campo { background:linear-gradient(#23270b65,#23270b80),url('../assets/maizal.jpg') center/cover; padding:2.5rem 1rem; }
.panel { max-width:480px; margin:auto; }
fieldset { border:0; display:grid; gap:.65rem; }
legend { margin-bottom:.7rem; }
.panel .opcion { display:flex; align-items:center; gap:.6rem; padding:.7rem; background:#f3dfb8; border-radius:.6rem; cursor:pointer; }
.opcion input { width:auto; accent-color:#59643b; }
.cantidad,.acciones { display:flex; align-items:center; gap:1rem; }
.cantidad input { text-align:center; max-width:6rem; }
.cantidad button { border:1px solid #ab926a; background:#f4e1bc; border-radius:50%; width:2.6rem; height:2.6rem; font-size:1.2rem; }
.acciones { justify-content:flex-end; }
.volver { background:transparent; border:0; color:inherit; padding:.6rem; text-decoration:underline; font:inherit; }
.confirmacion img { width:150px; margin:auto; }
.confirmacion { text-align:center; }
.confirmacion dl { display:grid; grid-template-columns:auto 1fr; text-align:left; gap:.6rem; background:#f3dfb8; padding:1rem; border-radius:.6rem; }
dt { font-weight:bold; }
</style>
