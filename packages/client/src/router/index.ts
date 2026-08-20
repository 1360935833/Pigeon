import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/index.vue')
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/login.vue')
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/pages/register.vue')
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/pages/dashboard.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/write',
      name: 'write',
      component: () => import('@/pages/write.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/letter/:id',
      name: 'letter',
      component: () => import('@/pages/letter.vue')
    },
    {
      path: '/journey/:id',
      name: 'journey',
      component: () => import('@/pages/journey.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/unlock/:key',
      name: 'unlock',
      component: () => import('@/pages/letter.vue')
    },
    {
      path: '/inbox',
      name: 'inbox',
      component: () => import('@/pages/inbox.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/verify-email/:token',
      name: 'verify-email',
      component: () => import('@/pages/verify-email.vue')
    }
  ]
})

// Navigation guard
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('accessToken')
  if (to.meta.requiresAuth && !token) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router