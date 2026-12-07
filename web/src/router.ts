import { createRouter, createWebHistory } from 'vue-router'

import AppShell from '@/components/AppShell.vue'
import { isConnected, loadMe, mustChangePassword } from '@/session'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    public?: boolean
  }
}

export const router = createRouter({
  history: createWebHistory(),
  // Con #ancla (el manual) va a esa parte; si no, arriba.
  scrollBehavior: (to, from) =>
    to.hash
      ? { el: to.hash, top: 80, behavior: from.name === to.name ? 'smooth' : 'auto' }
      : { top: 0 },
  routes: [
    {
      path: '/entrar',
      alias: '/conectar',
      name: 'connect',
      component: () => import('@/views/ConnectView.vue'),
      meta: { title: 'Entrar', public: true },
    },
    {
      path: '/cambiar-clave',
      name: 'change-password',
      component: () => import('@/views/ChangePasswordView.vue'),
      meta: { title: 'Cambiar contraseña' },
    },
    {
      path: '/',
      component: AppShell,
      children: [
        {
          path: '',
          name: 'panel',
          component: () => import('@/views/PanelView.vue'),
          meta: { title: 'Panel' },
        },
        {
          path: 'olts',
          name: 'olts',
          component: () => import('@/views/OltsView.vue'),
          meta: { title: 'OLT' },
        },
        {
          path: 'olts/nueva',
          name: 'olt-new',
          component: () => import('@/views/OltNewView.vue'),
          meta: { title: 'Nueva OLT' },
        },
        {
          path: 'olts/:id/editar',
          name: 'olt-edit',
          component: () => import('@/views/OltEditView.vue'),
          props: true,
          meta: { title: 'Editar OLT' },
        },
        {
          path: 'olts/:id/respaldos',
          name: 'olt-backups',
          component: () => import('@/views/OltBackupsView.vue'),
          props: true,
          meta: { title: 'Respaldos' },
        },
        {
          path: 'clientes',
          name: 'clients',
          component: () => import('@/views/ClientsView.vue'),
          meta: { title: 'Clientes' },
        },
        {
          path: 'clientes/:olt/:pon(\\d+)/:onu(\\d+)',
          name: 'onu',
          component: () => import('@/views/OnuView.vue'),
          props: true,
          meta: { title: 'Cliente' },
        },
        {
          path: 'alarmas',
          name: 'alarms',
          component: () => import('@/views/AlarmsView.vue'),
          meta: { title: 'Alarmas' },
        },
        // La lista de clientes se llamaba "Monitoreo": los enlaces viejos siguen sirviendo.
        { path: 'monitoreo', redirect: (to) => ({ name: 'clients', query: to.query }) },
        {
          path: 'mapa',
          name: 'map',
          component: () => import('@/views/MapView.vue'),
          meta: { title: 'Mapa FTTH' },
        },
        {
          path: 'usuarios',
          name: 'users',
          component: () => import('@/views/UsersView.vue'),
          meta: { title: 'Usuarios' },
        },
        {
          path: 'bitacora',
          name: 'audit',
          component: () => import('@/views/AuditView.vue'),
          meta: { title: 'Bitácora' },
        },
        {
          path: 'olts/:id/clave',
          name: 'olt-password',
          component: () => import('@/views/OltPasswordView.vue'),
          props: true,
          meta: { title: 'Cambiar clave' },
        },
        {
          path: 'olts/:id',
          name: 'olt',
          component: () => import('@/views/OltDetailView.vue'),
          props: true,
          meta: { title: 'OLT' },
        },
        {
          path: 'aprovisionar',
          name: 'provision',
          component: () => import('@/views/ProvisionHomeView.vue'),
          meta: { title: 'Autorizar ONU' },
        },
        {
          path: 'olts/:id/aprovisionar',
          name: 'olt-provision',
          component: () => import('@/views/OltProvisionView.vue'),
          props: true,
          meta: { title: 'Autorizar ONU' },
        },
        {
          path: 'plantillas',
          name: 'templates',
          component: () => import('@/views/TemplatesView.vue'),
          meta: { title: 'Planes' },
        },
        {
          path: 'plantillas/nueva',
          name: 'template-new',
          component: () => import('@/views/TemplateEditView.vue'),
          meta: { title: 'Nuevo plan' },
        },
        {
          path: 'plantillas/:id',
          name: 'template-edit',
          component: () => import('@/views/TemplateEditView.vue'),
          props: true,
          meta: { title: 'Editar plan' },
        },
        {
          path: 'tunel',
          name: 'tunnel',
          component: () => import('@/views/TunnelView.vue'),
          meta: { title: 'Túnel' },
        },
        {
          path: 'conciliacion',
          name: 'recons',
          component: () => import('@/views/ReconListView.vue'),
          meta: { title: 'Conciliación' },
        },
        {
          path: 'conciliacion/nueva',
          name: 'recon-new',
          component: () => import('@/views/ReconNewView.vue'),
          meta: { title: 'Nueva conciliación' },
        },
        {
          path: 'manual',
          name: 'manual',
          component: () => import('@/views/ManualView.vue'),
          meta: { title: 'Manual' },
        },
        {
          path: 'conciliacion/:id',
          name: 'recon',
          component: () => import('@/views/ReconDetailView.vue'),
          props: true,
          meta: { title: 'Conciliación' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'No encontrada', public: true },
    },
  ],
})

router.beforeEach(async (to) => {
  if (to.meta.public) return true
  if (!isConnected.value) {
    return { name: 'connect', query: to.fullPath === '/' ? {} : { volver: to.fullPath } }
  }
  try {
    await loadMe()
  } catch {
    // Un 401 ya cerró la sesión; otro error (API caída) lo muestra cada vista.
    if (!isConnected.value) return { name: 'connect', query: { motivo: 'expirada' } }
  }
  // Con la contraseña inicial solo se puede cambiarla.
  if (mustChangePassword.value && to.name !== 'change-password') {
    return { name: 'change-password' }
  }
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Olterra` : 'Olterra'
})
