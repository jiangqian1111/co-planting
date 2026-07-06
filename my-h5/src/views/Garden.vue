<template>
  <div class="garden-page">
    <div class="garden-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <h1 class="garden-title">🌱 合种小游戏</h1>
    </div>

    <div class="garden-placeholder">
      <div class="garden-icon">🌻</div>
      <p class="garden-text">合种小游戏模块</p>
      <p class="garden-sub">（演示占位页面，实际接入合种 H5 游戏）</p>
      <button class="garden-btn" @click="goBack">返回活动页</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goBack() {
  router.push('/share-rewards')
}
</script>

<style scoped>
.garden-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f8ff, #d0ffd0);
  padding: 20px 32px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.garden-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 60px;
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

.garden-title {
  font-size: 36px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.garden-placeholder {
  text-align: center;
  padding: 80px 0;
}

.garden-icon {
  font-size: 120px;
  margin-bottom: 24px;
}

.garden-text {
  font-size: 36px;
  font-weight: bold;
  color: #333;
  margin: 0 0 8px 0;
}

.garden-sub {
  font-size: 24px;
  color: #999;
  margin: 0 0 32px 0;
}

.garden-btn {
  background: linear-gradient(135deg, #FFA72C, #ff7a01);
  color: #fff;
  border: none;
  border-radius: 40px;
  padding: 16px 48px;
  font-size: 28px;
  font-weight: 600;
  cursor: pointer;
}
</style>
