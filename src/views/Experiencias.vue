<template>
  <section class="recorrido">
    <div>
      <h1>Nuestra experiencia</h1>
      <div class="intro"><h2>Un recorrido lleno de sabor y tradición.</h2>
        <p>Adéntrate en un tour de tres horas para conocer la importancia cultural del maíz, participar en actividades tradicionales y disfrutar de la gastronomía guanacasteca.</p>
      </div>
      <ul><li>Conoce el maíz y sus tradiciones.</li><li>Realiza actividades agrícolas y gastronómicas.</li><li>Degusta platillos tradicionales.</li><li>Comparte con productores locales.</li></ul>
      <dl><div><dt>Duración</dt><dd>3 horas</dd></div><div><dt>Capacidad</dt><dd>10 personas por tour</dd></div><div><dt>Precio</dt><dd>US$45 por persona</dd></div></dl>
      <RouterLink class="accion" to="/reservaciones">Ver disponibilidad</RouterLink>
    </div>
    <img src="../assets/recorrido.jpg" alt="Fotografías de mazorcas, gastronomía local y un cultivo de maíz">
  </section>
</template>

<style scoped>
.recorrido { max-width:1240px; margin:auto; padding:2.5rem 5%; display:grid; grid-template-columns:1.1fr 1fr; gap:2rem; align-items:center; text-align:center; }
.recorrido img { width:100%; }
.intro,dl div { background:#f3dfb8; border-radius:.6rem; padding:1rem; }
.intro { margin:1rem 0; }
.intro p,li { line-height:1.6; }
.intro p { margin-top:.8rem; text-align:left; }
ul { text-align:left; padding-left:2rem; margin:1.4rem auto; }
dl { display:flex; flex-wrap:wrap; justify-content:center; gap:.5rem; margin-bottom:1rem; }
dl div { flex:1; }
dt { font-weight:bold; }
dd { margin-top:.4rem; }
@media(max-width:720px){.recorrido { grid-template-columns:1fr; }.recorrido img {max-width:470px; margin:auto;}}
</style>
