<template>
  <section class="esencia">
    <h1>Nuestra esencia.</h1>
    <p>Somos Maíz de mi Tierra, un emprendimiento que busca compartir la riqueza cultural y gastronómica de Guanacaste a través de las tradiciones del maíz.</p>
  </section>
  <section class="principios" aria-label="Visión, misión y valores">
    <article><h2>Visión</h2><p>Ser una experiencia de referencia en turismo rural y cultural en Guanacaste.</p></article>
    <article><h2>Misión</h2><p>Compartir las tradiciones del maíz mediante experiencias de turismo cultural y gastronómico.</p></article>
    <article><h2>Valores</h2><p>Identidad cultural, tradición, sostenibilidad y hospitalidad.</p></article>
  </section>
</template>

<style scoped>
.esencia { background: linear-gradient(#38260d99,#38260da8),url('../assets/granos.jpg') center/cover; text-align:center; color:white; padding:clamp(3rem,7vw,7rem) 1rem; }
.esencia p { max-width: 670px; margin:1rem auto 0; font: 1.35rem/1.5 Georgia,serif; }
.principios { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr)); gap:1.3rem; max-width:1050px; margin:auto; padding:2.5rem 5%; }
article { background:#626c47; color:white; border-radius:.8rem; text-align:center; padding:2rem 1.4rem; box-shadow:0 4px 12px #49341324; }
article p { line-height:1.6; margin-top:1rem; }
</style>
