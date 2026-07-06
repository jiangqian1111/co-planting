<template>
  <div class="record-page">
    <div class="record-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <h1 class="record-title">奖赏明细</h1>
    </div>

    <div class="record-list">
      <div v-if="records.length === 0" class="empty-state">
        <p>暂无奖励记录</p>
      </div>

      <div
        v-for="item in records"
        :key="item.id"
        class="record-item"
      >
        <div class="record-avatar">
          <img :src="item.link_user.head_logo" alt="avatar" />
        </div>
        <div class="record-info">
          <p class="record-name">{{ item.link_user.alias_name || item.link_user.name }}</p>
          <p class="record-date">{{ formatDate(item.created_at) }}</p>
        </div>
        <div class="record-points">
          <span class="points-value">+{{ item.integral_value }}</span>
          <span class="points-unit">积分</span>
        </div>
        <div class="record-status">
          <span v-if="item.integral_status === 1" class="status-done">已发放</span>
          <span v-else-if="item.integral_status === 0" class="status-pending">发放中</span>
          <span v-else class="status-fail">不符合资格</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getMockRewardView } from '../api/mockScenarios'
import type { IRewardItem } from '../api/invite'

const router = useRouter()

const records = ref<IRewardItem[]>([])

function goBack() {
  router.push('/share-rewards')
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

onMounted(async () => {
  try {
    const data = await getMockRewardView()
    records.value = data.invited_rewards || []
  } catch (e) {
    console.error('获取奖励记录失败', e)
  }
})
</script>

<style scoped>
.record-page {
  min-height: 100vh;
  background: #f5f6f2;
  padding: 20px 32px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.record-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-top: 20px;
}

.back-btn {
  background: #fff;
  border: 2px solid #e0e0e0;
  border-radius: 40px;
  padding: 12px 24px;
  font-size: 26px;
  color: #666;
  cursor: pointer;
}

.record-title {
  font-size: 36px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.empty-state {
  text-align: center;
  padding: 80px 0;
  color: #999;
  font-size: 28px;
}

.record-item {
  display: flex;
  align-items: center;
  gap: 20px;
  background: #fff;
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 16px;
}

.record-avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.record-info {
  flex: 1;
}

.record-name {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
}

.record-date {
  font-size: 22px;
  color: #999;
  margin: 0;
}

.record-points {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.points-value {
  font-size: 36px;
  font-weight: bold;
  color: #FFA72C;
}

.points-unit {
  font-size: 22px;
  color: #999;
}

.record-status {
  margin-left: 8px;
}

.status-done {
  background: #e8f5e9;
  color: #4CAF50;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 22px;
}

.status-pending {
  background: #fff3e0;
  color: #FF9800;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 22px;
}

.status-fail {
  background: #fce4ec;
  color: #f44336;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 22px;
}
</style>
