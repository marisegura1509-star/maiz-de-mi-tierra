
<template>
  <footer class="footer">
    <h2>🌽 Maíz de mi Tierra</h2>
    <p>Tradición, naturaleza y experiencias inolvidables.</p>
    <div class="footer-line"></div>
    <p><RouterLink style="color:white" to="/mis-reservaciones">Mis reservaciones</RouterLink> · <RouterLink style="color:white" to="/administracion">Administración</RouterLink></p>
    <small>© 2026 Maíz de mi Tierra. Todos los derechos reservados.</small>
  </footer>
</template>

<style scoped>
.footer {
  background: #263f24;
  color: white;
  text-align: center;
  padding: 40px 20px;
}

.footer h2 {
  margin: 0 0 10px;
}

.footer p {
  color: #d8dfc8;
}

.footer-line {
  width: 80%;
  max-width: 500px;
  height: 1px;
  background: #718568;
  margin: 25px auto;
}

.footer small {
  color: #c4cfba;
}
</style>
