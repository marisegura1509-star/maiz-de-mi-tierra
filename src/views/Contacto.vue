<script setup>
import { ref } from 'vue'
const nombre = ref('')
const correo = ref('')
const mensaje = ref('')
const preparado = ref(false)
const destino = 'info.maizdemitierra@gmail.com'
function prepararCorreo() {
  const asunto = encodeURIComponent('Consulta de ' + nombre.value.trim())
  const cuerpo = encodeURIComponent(mensaje.value.trim() + '\n\n' + nombre.value.trim() + '\n' + correo.value.trim())
  window.location.href = 'mailto:' + destino + '?subject=' + asunto + '&body=' + cuerpo
  preparado.value = true
}
</script>

<template>
  <section class="contacto">
    <div><h1>Contáctanos</h1><h2>Estamos para ayudarte</h2>
      <address><p>San Bernardo de Bagaces,<br>Guanacaste, Costa Rica.</p><a href="tel:+50687654321">+506 8765 4321</a><a :href="'mailto:' + destino">{{ destino }}</a></address>
    </div>
    <a class="mapa" href="https://www.google.com/maps/search/?api=1&amp;query=10.618861,-85.181083" target="_blank" rel="noopener">
      <img src="../assets/ubicacion.jpg" alt="Mapa de ubicación de Maíz de mi Tierra"><span>Abrir en Google Maps</span>
    </a>
    <form class="panel" @submit.prevent="prepararCorreo">
      <h2>Envíanos tus comentarios</h2>
      <label>Nombre completo<input v-model.trim="nombre" autocomplete="name" required></label>
      <label>Correo electrónico<input v-model.trim="correo" type="email" autocomplete="email" required></label>
      <label>Tu mensaje<textarea v-model.trim="mensaje" required rows="4"></textarea></label>
      <button class="accion">Preparar correo</button>
      <small>Se abre tu aplicación de correo para que revises y envíes el mensaje.</small>
      <p v-if="preparado" role="status">Si tu aplicación no se abrió, escribinos a {{ destino }}.</p>
    </form>
  </section>
</template>

<style scoped>
.contacto { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:2rem; align-items:center; max-width:1350px; margin:auto; padding:3rem 5%; }
address { display:grid; gap:1.1rem; line-height:1.6; font-style:normal; margin-top:2rem; }
address a { color:inherit; overflow-wrap:anywhere; }
.mapa { display:grid; justify-items:center; gap:.8rem; color:#465132; font-weight:bold; }
.mapa img { width:100%; border:3px solid #69734d; border-radius:.8rem; }
@media(max-width:900px){.contacto {grid-template-columns:1fr; max-width:620px;}}
</style>
