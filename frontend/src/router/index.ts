import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/dcf',
    },
    {
      path: '/dcf',
      name: 'dcf',
      component: () => import('@/views/DcfView.vue'),
      meta: { title: 'DCF 自由折现现金流计算' },
    },
  ],
})

router.beforeEach((to) => {
  const title = to.meta?.title as string | undefined
  document.title = title ? `${title} | DCF 工具` : 'DCF 工具'
})

export default router
