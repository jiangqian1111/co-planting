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
    },
    {
      path: '/record',
      name: 'Record',
      component: () => import('../views/Record.vue'),
      meta: { title: '奖赏明细' }
    },
    {
      path: '/garden',
      name: 'Garden',
      component: () => import('../views/Garden.vue'),
      meta: { title: '合种小游戏' }
    }
  ]
})

export default router
