<template>
  <div class="dialog-app">
    <div class="dialog-box" :id="`dialog-${opt?.uuid}`">
      <!-- 遮罩层 -->
      <Transition
        :name="opt?.maskAnimName || 'fade'"
        appear
        @after-leave="onAfterLeave"
      >
        <div
          v-if="visible"
          class="dialog-mask"
          @click="handleMaskClick"
          :style="{ backgroundColor: opt?.maskBgColor || 'rgba(0, 0, 0, 0.8)' }"
        />
      </Transition>

      <!-- 内容容器（可控制对齐） -->
      <div
        class="dialog-content"
        :style="{
          justifyContent: flexAlign[opt?.alignX || 'center'] || 'center',
          alignItems: flexAlign[opt?.alignY || 'center'] || 'center'
        }"
      >
        <Transition :name="opt?.animName || 'bounce'" appear>
          <div v-if="visible" class="content-inner">
            <slot />
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { DialogOpt } from './DialogApp'

// ======================== Props ========================

const props = withDefaults(defineProps<{
  opt?: DialogOpt
  beforeClose?: (() => Promise<boolean>) | null
}>(), {
  opt: undefined,
  beforeClose: null
})

// ======================== Emits ========================

const emit = defineEmits<{
  (e: 'afterLeave'): void
  (e: 'clickMaskClose'): void
  (e: 'close'): void
}>()

// ======================== 状态 ========================

const visible = ref(false)

/** flex 对齐映射 */
const flexAlign: Record<string, string> = {
  left: 'flex-start',
  top: 'flex-start',
  right: 'flex-end',
  bottom: 'flex-end',
  center: 'center'
}

// ======================== 核心方法 ========================

/** 显示弹窗 */
function show() {
  visible.value = true
  document.body.style.overflow = 'hidden'
}

/** 关闭弹窗 */
async function close(isClickMask = false) {
  // 关闭前拦截
  if (props.beforeClose) {
    const allowClose = await props.beforeClose()
    if (!allowClose) return
  }

  // 点击遮罩关闭检查
  if (isClickMask) {
    if (!props.opt?.maskClose) return
    emit('clickMaskClose')
  }

  visible.value = false
  document.body.style.overflow = ''
  emit('close')
}

/** 点击遮罩 */
function handleMaskClick() {
  close(true)
}

// ======================== afterClose Promise ========================

let resolveAfterClose: (v: boolean) => void = () => {}

function afterClose(): Promise<boolean> {
  return new Promise((resolve) => {
    resolveAfterClose = resolve
  })
}

/** Transition after-leave 回调 */
function onAfterLeave() {
  emit('afterLeave')
  resolveAfterClose(true)
}

// ======================== 暴露给父组件 ========================

defineExpose({ show, close, afterClose })
</script>

<style scoped>
.dialog-app {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 800;
}

.dialog-box {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1002;
}

.dialog-mask {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
}

.dialog-content {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

.content-inner {
  z-index: 1;
  position: relative;
}

/* ========== 内置过渡动画 ========== */

/* --- fade --- */
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.35s ease;
}

/* --- bounce --- */
.bounce-enter-active {
  animation: bounceIn 0.5s;
}
.bounce-leave-active {
  animation: bounceOut 0.5s;
}

/* --- slideUp --- */
.slideUp-enter-active {
  animation: slideUpIn 0.4s ease;
}
.slideUp-leave-active {
  animation: slideUpOut 0.4s ease;
}

/* --- fade-right --- */
.fade-right-enter-active {
  animation: fadeInRight 0.4s ease;
}
.fade-right-leave-active {
  animation: fadeOutRight 0.4s ease;
}

/* ========== keyframes ========== */

@keyframes bounceIn {
  0%, 20%, 40%, 60%, 80%, to {
    animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
  }
  from { opacity: 0; transform: scale(0); }
  to   { opacity: 1; transform: scale(1); }
}

@keyframes bounceOut {
  from { opacity: 1; transform: scale(1); }
  to   { opacity: 0; transform: scale(0); }
}

@keyframes slideUpIn {
  from { opacity: 0; transform: translateY(100%); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes slideUpOut {
  from { opacity: 1; transform: translateY(0); }
  to   { opacity: 0; transform: translateY(100%); }
}

@keyframes fadeInRight {
  from { opacity: 0; transform: translate3d(100%, 0, 0); }
  to   { opacity: 1; transform: translateZ(0); }
}

@keyframes fadeOutRight {
  from { opacity: 1; }
  to   { opacity: 0; transform: translate3d(100%, 0, 0); }
}
</style>
