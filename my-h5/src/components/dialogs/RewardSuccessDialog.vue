<template>
  <Base
    :singleBtn="!showGoGarden"
    :okText="okText"
    :cancelText="cancelText"
    @ok="handleOk"
    @cancel="handleCancel"
    @close="handleClose"
  >
    <div class="reward-dialog">
      <!-- 标题 -->
      <div class="dialog-title">{{ title }}</div>

      <!-- 积分数值 -->
      <div v-if="points > 0" class="dialog-points">
        <span class="points-num">+{{ points }}</span>
        <span class="points-unit">{{ pointsUnit }}</span>
      </div>

      <!-- 奖励描述 -->
      <div v-if="tips" class="dialog-desc" v-html="tips" />

      <!-- 补充说明 -->
      <div v-if="subText" class="dialog-sub">{{ subText }}</div>

      <!-- 底部扩展内容 -->
      <slot name="extra" />
    </div>
  </Base>
</template>

<script setup lang="ts">
import Base from './Base.vue'

// ======================== Props ========================

const props = withDefaults(defineProps<{
  /** 弹窗标题 */
  title?: string
  /** 获得的积分 */
  points?: number
  /** 积分单位 */
  pointsUnit?: string
  /** 描述文本（支持 HTML） */
  tips?: string
  /** 底部小字说明 */
  subText?: string
  /** 确认按钮文字 */
  okText?: string
  /** 取消按钮文字（双按钮模式） */
  cancelText?: string
  /** 是否显示"去浇水"引导按钮（开启后变为双按钮） */
  showGoGarden?: boolean
}>(), {
  title: '恭喜获得积分奖赏',
  points: 0,
  pointsUnit: '积分',
  tips: '',
  subText: '',
  okText: '我知道了',
  cancelText: '暂不前往',
  showGoGarden: false
})

// ======================== Emits ========================

const emit = defineEmits<{
  (e: 'ok'): void
  (e: 'cancel'): void
  (e: 'close'): void
  /** 点击"去浇水"时触发 */
  (e: 'goGarden'): void
}>()

function handleOk() {
  if (props.showGoGarden) {
    // 双按钮模式下，ok = 去浇水
    emit('goGarden')
  } else {
    emit('ok')
  }
  emit('close')
}

function handleCancel() {
  emit('cancel')
  emit('close')
}

function handleClose() {
  emit('close')
}
</script>

<style scoped>
.reward-dialog {
  text-align: center;
}

.dialog-points {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
  margin: 12px 0;
}

.points-num {
  font-size: 72px;
  font-weight: bold;
  color: #ff6b35;
  line-height: 1;
  font-family: 'DIN Alternate', 'Helvetica Neue', sans-serif;
}

.points-unit {
  font-size: 28px;
  color: rgba(26, 26, 26, 0.5);
}

.dialog-sub {
  font-size: 22px;
  color: #999;
  line-height: 1.5;
}
</style>
