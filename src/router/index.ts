import Main from '@/pages/MainView.vue'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'Main', component: Main },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@/pages/DashboardView.vue'),
      props: true,
    },
    {
      path: '/privacy',
      name: 'Privacidade',
      component: () => import('@/pages/PrivacyView.vue'),
    },
    {
      path: '/about',
      name: 'Sobre',
      component: () => import('@/pages/AboutView.vue'),
    },
    {
      path: '/how-to-use',
      name: 'HowToUse',
      component: () => import('@/pages/HowToUseView.vue'),
    },
  ],
})

export default router
