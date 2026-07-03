import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/share-rewards'
    },
    {
      path: '/share-rewards',
      name: 'ShareRewards',
      component: () => import('../views/ShareReward.vue'),
      meta: { title: '分享奖励' }
    }
  ]
})

export default router
