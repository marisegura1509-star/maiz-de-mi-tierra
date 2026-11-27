
import { createRouter, createWebHistory } from 'vue-router'

import Inicio from '../views/Inicio.vue'
import Nosotros from '../views/Nosotros.vue'
import Experiencias from '../views/Experiencias.vue'
import Reservaciones from '../views/Reservaciones.vue'
import Contacto from '../views/Contacto.vue'

import Historial from '../views/Historial.vue'

const routes = [
  {path:'/mis-reservaciones', component:Historial, props:{admin:false}},
  {path:'/administracion', component:Historial, props:{admin:true}},
  {
    path: '/',
    name: 'Inicio',
    component: Inicio
  },
  {
    path: '/nosotros',
    name: 'Nosotros',
    component: Nosotros
  },
  {
    path: '/experiencias',
    name: 'Experiencias',
    component: Experiencias
  },
  {
    path: '/reservaciones',
    name: 'Reservaciones',
    component: Reservaciones
  },
  {
    path: '/contacto',
    name: 'Contacto',
    component: Contacto
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
