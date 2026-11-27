<script setup>
import { RouterLink } from 'vue-router'
import marca from '../assets/marca.png'
</script>

<template>
  <header class="header">
    <div class="header-container">
      <RouterLink to="/" aria-label="Maíz de mi Tierra, inicio">
        <img :src="marca" alt="Maíz de mi Tierra · Turismo cultural y gastronómico" class="marca">
      </RouterLink>
      <nav aria-label="Navegación principal">
        <RouterLink to="/">Inicio</RouterLink>
        <RouterLink to="/nosotros">Nosotros</RouterLink>
        <RouterLink to="/experiencias">Nuestra experiencia</RouterLink>
        <RouterLink to="/reservaciones">Reservaciones</RouterLink>
        <RouterLink to="/contacto">Contacto</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header { background: var(--crema); padding: 1.4rem 5%; }
.header-container { margin: auto; max-width: 1360px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.marca { display: block; width: clamp(160px, 22vw, 265px); }
nav { display: flex; justify-content: center; flex-wrap: wrap; gap: .5rem clamp(1rem, 3vw, 3rem); }
nav a { padding: .45rem 0; color: #794923; font-weight: 700; text-decoration: none; border-bottom: 3px solid transparent; }
nav a:hover, nav a.router-link-exact-active { border-color: #778252; }
@media (max-width: 820px) {
  .header-container { flex-direction: column; }
  nav { font-size: .9rem; }
}
</style>
