<template>
  <div class="base-dialog">
    <!-- 主体内容 -->
    <div class="base-dialog__body">
      <slot />
    </div>

    <!-- 按钮区 -->
    <div v-if="!hideFooter" class="base-dialog__footer">
      <!-- 单按钮模式 -->
      <button
        v-if="singleBtn"
        class="base-dialog__btn base-dialog__btn--primary"
        @click="$emit('ok')"
      >
        {{ okText }}
      </button>

      <!-- 双按钮模式 -->
      <div v-else class="base-dialog__btn-group">
        <button
          class="base-dialog__btn base-dialog__btn--cancel"
          @click="$emit('cancel')"
        >
          {{ cancelText }}
        </button>
        <button
          class="base-dialog__btn base-dialog__btn--confirm"
          @click="$emit('ok')"
        >
          {{ okText }}
        </button>
      </div>
    </div>

    <!-- 底部扩展插槽 -->
    <slot name="footer" />

    <!-- 关闭按钮 -->
    <button class="base-dialog__close" @click="$emit('close')" aria-label="关闭">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
// ======================== Props ========================

withDefaults(defineProps<{
  /** 单按钮模式 */
  singleBtn?: boolean
  /** 确定按钮文字 */
  okText?: string
  /** 取消按钮文字 */
  cancelText?: string
  /** 隐藏底部按钮区 */
  hideFooter?: boolean
}>(), {
  singleBtn: true,
  okText: '确定',
  cancelText: '取消',
  hideFooter: false
})

// ======================== Emits ========================

defineEmits<{
  (e: 'ok'): void
  (e: 'cancel'): void
  (e: 'close'): void
}>()
</script>

<style scoped>
/* ========== 容器 ========== */
.base-dialog {
  position: relative;
  width: 580px;
  max-width: 90vw;
  padding: 44px 36px 32px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  box-sizing: border-box;
}

/* ========== 主体 ========== */
.base-dialog__body {
  position: relative;
  z-index: 1;
}

/* 为子元素提供默认样式钩子 */
.base-dialog__body :deep(.dialog-title) {
  font-size: 34px;
  font-weight: bold;
  color: #1a1a1a;
  text-align: center;
  margin-bottom: 20px;
  line-height: 1.3;
}

.base-dialog__body :deep(.dialog-desc) {
  font-size: 26px;
  color: #666;
  text-align: center;
  line-height: 1.5;
  margin-bottom: 12px;
}

.base-dialog__body :deep(.dialog-highlight) {
  color: #ff6b35;
  font-weight: bold;
}

/* ========== 底部按钮 ========== */
.base-dialog__footer {
  margin-top: 36px;
}

.base-dialog__btn {
  display: block;
  width: 100%;
  height: 80px;
  border: none;
  border-radius: 40px;
  font-size: 30px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
}
.base-dialog__btn:active {
  transform: scale(0.97);
  opacity: 0.9;
}

.base-dialog__btn--primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
}

.base-dialog__btn-group {
  display: flex;
  gap: 16px;
}
.base-dialog__btn-group .base-dialog__btn {
  flex: 1;
}

.base-dialog__btn--cancel {
  background: #f5f5f5;
  color: #666;
  border: 2px solid #e0e0e0;
}

.base-dialog__btn--confirm {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
}

/* ========== 关闭按钮 ========== */
.base-dialog__close {
  position: absolute;
  bottom: -60px;
  left: 50%;
  transform: translateX(-50%);
  width: 48px;
  height: 48px;
  border: 2px solid rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}
.base-dialog__close:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>
