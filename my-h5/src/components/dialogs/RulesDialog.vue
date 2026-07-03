<template>
  <Base
    :singleBtn="true"
    :okText="okText"
    @ok="handleOk"
    @close="handleOk"
  >
    <div class="rules-dialog">
      <div class="dialog-title">{{ title }}</div>
      <div class="dialog-body" v-html="content" />
    </div>
  </Base>
</template>

<script setup lang="ts">
import Base from './Base.vue'

// ======================== Props ========================

withDefaults(defineProps<{
  /** 弹窗标题 */
  title?: string
  /** 规则正文（支持 HTML） */
  content?: string
  /** 按钮文字 */
  okText?: string
}>(), {
  title: '活动规则',
  content: '',
  okText: '我知道了'
})

// ======================== Emits ========================

const emit = defineEmits<{
  (e: 'ok'): void
  (e: 'close'): void
}>()

function handleOk() {
  emit('ok')
  emit('close')
}
</script>

<style scoped>
.rules-dialog {
  text-align: left;
}

.dialog-body {
  font-size: 26px;
  color: #444;
  line-height: 1.7;
  max-height: 60vh;
  overflow-y: auto;
  padding: 0 8px;
}

/* 富文本通用样式 */
.dialog-body :deep(h3) {
  font-size: 28px;
  color: #1a1a1a;
  margin: 16px 0 8px;
}
.dialog-body :deep(p) {
  margin: 8px 0;
}
.dialog-body :deep(strong) {
  color: #ff6b35;
}
</style>
