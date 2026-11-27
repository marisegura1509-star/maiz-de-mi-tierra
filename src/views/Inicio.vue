<script setup>
import { RouterLink } from 'vue-router'
import platillo from '../assets/platillo.jpg'
import comal from '../assets/comal.jpg'
import rosquillas from '../assets/rosquillas.jpg'
</script>

<template>
  <section class="portada">
    <h1>Descubre el sabor<br>de nuestras raíces</h1>
    <p>Vive una experiencia única de turismo<br> cultural en Maíz de mi Tierra.</p>
    <RouterLink class="boton" to="/reservaciones">Reserva tu experiencia</RouterLink>
  </section>
  <section class="tradicion" aria-label="Tradición gastronómica guanacasteca">
    <div class="fotos">
      <img :src="platillo" alt="Porciones doradas de un platillo tradicional">
      <img :src="comal" alt="Tortillas al fuego en un comal">
      <img :src="rosquillas" alt="Rosquillas sobre hojas verdes">
    </div>
    <div class="detalle">
      <p>Conoce la historia y la importancia del maíz en la cultura guanacasteca en este recorrido lleno de sabor y tradición local.</p>
      <RouterLink class="boton secundario" to="/experiencias">Conocer más</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.portada {
  background: linear-gradient(#1f22095e, #201e0c85), url('../assets/maizal.jpg') center / cover;
  color: #fff9e9; text-align: center; padding: clamp(2.5rem, 5vw, 5rem) 1rem;
  font-family: Georgia, serif;
}
h1 { font-size: clamp(2.6rem, 5.7vw, 5.8rem); font-weight: 400; line-height: 1.03; }
.portada p { margin: .9rem 0 1.8rem; font-size: clamp(1.15rem, 2.2vw, 2rem); line-height: 1.35; }
.boton { display: inline-block; border-radius: 2rem; padding: .8em 2em; background: #e5b336; color: #533411; text-decoration: none; font: bold 1rem Arial, sans-serif; }
.boton:hover { text-decoration: underline; }
.tradicion { display: flex; align-items: center; justify-content: space-evenly; gap: 2rem; padding: 1.5rem 5%; background: var(--crema); }
.fotos { display: flex; gap: .5rem; }
.fotos img { width: clamp(70px, 13vw, 205px); aspect-ratio: 1; object-fit: cover; border: 5px solid #f0ddbb; box-shadow: 3px 4px 8px #63482452; }
.detalle { max-width: 370px; padding: 1.25rem; background: #f3dcad; color: #694321; border-radius: .65rem; text-align: center; }
.detalle p { line-height: 1.5; text-align: left; }
.secundario { background: #626e41; color: white; margin-top: .9rem; }
@media (max-width: 700px) {
  .tradicion { flex-direction: column; gap: 1.2rem; }
  .fotos img { width: min(27vw, 155px); }
}
</style>
