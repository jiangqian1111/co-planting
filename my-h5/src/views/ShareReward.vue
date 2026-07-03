<template>
  <div class="share-reward">
    <!-- ========== KV 横幅区域 ========== -->
    <div class="banner">
      <img :src="kvImage" class="kv-img" alt="banner" />
      <div class="rule-btn" @click="$emit('goRule')">
        <span>{{ texts.rule }}</span>
        <span class="arrow">›</span>
      </div>
    </div>

    <!-- ========== 主卡片区域 ========== -->
    <div class="main-card">
      <!-- a. 积分展示 -->
      <div class="score-part">
        <div class="flex-row">
          <div class="score-left">
            <div class="score-label-1">{{ texts.totalEarned }}</div>
            <div class="score-label-2">{{ texts.pointsReward }}</div>
          </div>
          <div class="score-center">
            <div class="score-num-box">
              <span class="score-num">{{ isLoggedIn ? userScore : '*' }}</span>
            </div>
            <span class="score-unit">{{ texts.points }}</span>
          </div>
        </div>
        <div class="score-right" @click="handleGoRecord">
          <span class="record-text">{{ texts.rewardDetail }}</span>
          <span class="arrow">›</span>
        </div>
      </div>

      <div class="card-divider" />

      <!-- b. 团队区域 -->
      <div class="team-part">
        <div class="team-title">{{ texts.myTeam }}</div>

        <!-- 头像组 -->
        <div class="avatar-group">
          <div
            v-for="(slot, idx) in displaySlots"
            :key="idx"
            class="avatar-slot"
            @click="handleSlotClick(slot)"
          >
            <div class="img-wrapper">
              <!-- 团长标签 -->
              <div v-if="!slot.isEmpty && slot.isLeader" class="leader-tag">
                {{ texts.leader }}
              </div>
              <!-- 空坑位 / 真实头像 -->
              <img
                v-if="slot.isEmpty"
                :src="defaultAvatar"
                class="slot-img empty-slot"
                alt="empty"
              />
              <img
                v-else
                :src="slot.avatar || defaultAvatar"
                class="slot-img"
                alt="avatar"
              />
            </div>
            <span v-if="!slot.isEmpty" class="avatar-label">
              {{ slot.isSelf ? texts.myself : slot.name }}
            </span>
          </div>
        </div>

        <!-- c. 动态提示框 -->
        <div class="tip-box">
          <div class="tip-content">
            <!-- 未登录 -->
            <template v-if="!isLoggedIn">
              <p class="tip-line">{{ texts.loginTip }}</p>
            </template>
            <!-- 未组队（≥3空位） -->
            <template v-else-if="remainingSlots >= teamSize - 1">
              <p class="tip-line">{{ texts.noTeam }}</p>
              <p class="tip-line highlight">{{ texts.inviteRewardTip }}</p>
            </template>
            <!-- 最后 1-2 名名额 -->
            <template v-else-if="remainingSlots > 0 && remainingSlots <= teamSize - 2">
              <p class="tip-line">
                {{ texts.lastSlots.replace('{n}', String(remainingSlots)) }}
              </p>
              <p class="tip-line highlight">{{ texts.inviteRewardTip }}</p>
            </template>
            <!-- 满员 -->
            <template v-else-if="remainingSlots === 0">
              <p class="tip-line">{{ texts.teamFull }}</p>
            </template>
          </div>
        </div>

        <!-- 底部说明 -->
        <div class="bottom-note">
          <span class="note-icon">ℹ</span>
          <span class="note-text">{{ texts.maxRewardNote }}</span>
        </div>
      </div>
    </div>

    <!-- ========== 底部按钮（状态机驱动） ========== -->
    <div
      class="bottom-btn"
      :class="{ disabled: btnDisabled }"
      @click="btnDisabled ? undefined : handleMainAction()"
    >
      <span class="btn-text">{{ btnText }}</span>
    </div>

    <!-- ========== 奖励弹窗 ========== -->
    <Teleport to="body">
      <div v-if="dialog.visible" class="dialog-overlay" @click.self="closeDialog">
        <div class="dialog-card">
          <!-- 状态 A：风控 -->
          <template v-if="dialog.type === 'risk'">
            <div class="dialog-title">{{ texts.riskTitle }}</div>
            <div class="dialog-desc">{{ texts.riskDesc }}</div>
            <button class="dialog-btn" @click="closeDialog">{{ texts.confirm }}</button>
          </template>

          <!-- 状态 B：发放失败/延迟 -->
          <template v-else-if="dialog.type === 'delayed'">
            <div class="dialog-title">{{ texts.rewardDelayedTitle }}</div>
            <div class="dialog-desc">{{ texts.rewardDelayedDesc }}</div>
            <div class="dialog-sub">{{ texts.rewardDelayedSub }}</div>
            <button class="dialog-btn" @click="closeDialog">{{ texts.confirm }}</button>
          </template>

          <!-- 状态 C：发放成功 + 有剩余名额 -->
          <template v-else-if="dialog.type === 'successMore'">
            <div class="dialog-title">{{ texts.rewardSuccessTitle }}</div>
            <div class="dialog-points">{{ dialog.points }}</div>
            <div class="dialog-desc" v-html="dialog.moreText" />
            <div class="dialog-sub">{{ texts.checkPointsDetail }}</div>
            <button class="dialog-btn" @click="closeDialog">{{ texts.confirm }}</button>
          </template>

          <!-- 状态 D：发放成功 + 无剩余名额 -->
          <template v-else-if="dialog.type === 'successFull'">
            <div class="dialog-title">{{ texts.rewardSuccessTitle }}</div>
            <div class="dialog-points">{{ dialog.points }}</div>
            <div class="dialog-desc">{{ texts.teamReady }}</div>
            <button class="dialog-btn primary" @click="handleGoGarden">
              {{ texts.goWater }}
            </button>
          </template>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { inviteApi, type ITeamMember, type IRewardViewData } from '../api/invite'
import { usePageVisibility } from '../hooks/usePageVisibility'

// ======================== Props ========================

export interface ShareRewardTexts {
  rule: string
  totalEarned: string
  pointsReward: string
  points: string
  rewardDetail: string
  myTeam: string
  leader: string
  myself: string
  loginTip: string
  noTeam: string
  inviteRewardTip: string
  lastSlots: string
  teamFull: string
  maxRewardNote: string
  notStarted: string
  ended: string
  joinNow: string
  goGarden: string
  riskTitle: string
  riskDesc: string
  confirm: string
  rewardDelayedTitle: string
  rewardDelayedDesc: string
  rewardDelayedSub: string
  rewardSuccessTitle: string
  checkPointsDetail: string
  teamReady: string
  goWater: string
  networkError: string
}

const props = withDefaults(defineProps<{
  /** 自定义文案 */
  texts?: Partial<ShareRewardTexts>
  /** 队伍最大人数 */
  teamSize?: number
  /** KV 横幅图片地址 */
  kvImage?: string
  /** 默认头像占位图 */
  defaultAvatar?: string
  /** 奖励金额（用于展示） */
  rewardAmount?: number
  /** 最大可领取次数 */
  maxRewardCount?: number
  /** 跳转花园的 URL */
  gardenUrl?: string
}>(), {
  teamSize: 4,
  kvImage: '',
  defaultAvatar: '',
  rewardAmount: 100,
  maxRewardCount: 3
})

// ======================== Emits ========================

const emit = defineEmits<{
  (e: 'login'): void
  (e: 'goRule'): void
  (e: 'goRecord'): void
  (e: 'goGarden', url: string): void
  (e: 'invite'): void
  (e: 'dataLoaded', data: IRewardViewData): void
  (e: 'error', error: Error): void
}>()

// ======================== 默认文案 ========================

const defaultTexts: ShareRewardTexts = {
  rule: '活动规则',
  totalEarned: '累计获得',
  pointsReward: '积分奖赏',
  points: '积分',
  rewardDetail: '奖赏明细',
  myTeam: '我的团队',
  leader: '团长',
  myself: '我',
  loginTip: '登录后，活动期间邀请人和受邀人均可获得积分奖励',
  noTeam: '当前未组队',
  inviteRewardTip: '邀请人和受邀人均可获得积分！',
  lastSlots: '最后 {n} 个名额，活动期间继续邀请',
  teamFull: '队伍齐了！快去看看你们一起养护的植物吧',
  maxRewardNote: '每人最多可领取3次，非活动期间成功邀请加入的不计入',
  notStarted: '活动未开始',
  ended: '活动已结束',
  joinNow: '马上参与',
  goGarden: '去合种',
  riskTitle: '您的账号、手机或设备可获得积分奖赏的数量已超出限制',
  riskDesc: '详情查看活动条款',
  confirm: '我知道了',
  rewardDelayedTitle: '恭喜获得积分奖赏',
  rewardDelayedDesc: '奖赏即将到账',
  rewardDelayedSub: '预计7个工作日内到账，请留意积分明细',
  rewardSuccessTitle: '恭喜获得积分奖赏',
  checkPointsDetail: '积分请到积分明细查看',
  teamReady: '队伍齐了，快去看看你们一起养护的植物吧',
  goWater: '去浇水',
  networkError: '网络异常，请稍后重试'
}

const texts = computed<ShareRewardTexts>(() => ({
  ...defaultTexts,
  ...props.texts
}))

// ======================== 状态 ========================

const homeData = ref<IRewardViewData | null>(null)
const isLoggedIn = ref(false)
const loading = ref(false)

// ---- 页面可见性（切后台优化）----
const { isHidden, onHidden, onVisible } = usePageVisibility()

/** 轮询定时器（0 = 不轮询） */
const POLL_INTERVAL = 0 // 设为 30000 即为 30 秒轮询
let pollTimer: ReturnType<typeof setInterval> | null = null

function startPolling() {
  if (POLL_INTERVAL <= 0) return
  stopPolling()
  pollTimer = setInterval(() => {
    if (!isHidden.value && isLoggedIn.value) {
      fetchPageData()
    }
  }, POLL_INTERVAL)
}

function stopPolling() {
  if (pollTimer !== null) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

interface ISlot {
  isSelf: boolean
  isEmpty: boolean
  isLeader: boolean
  name: string
  avatar: string
}

/** 计算展示坑位 */
const displaySlots = computed<ISlot[]>(() => {
  const slots: ISlot[] = []
  const members: ITeamMember[] = homeData.value?.users || []

  for (let i = 0; i < props.teamSize; i++) {
    const member = members[i]
    if (member) {
      slots.push({
        isSelf: member.myself,
        isEmpty: false,
        isLeader: member.leader,
        name: member.alias_name || member.name,
        avatar: member.head_logo
      })
    } else {
      slots.push({
        isSelf: false,
        isEmpty: true,
        isLeader: false,
        name: '',
        avatar: ''
      })
    }
  }
  return slots
})

/** 剩余坑位数 */
const remainingSlots = computed(() => {
  if (!isLoggedIn.value) return props.teamSize
  return Math.max(0, props.teamSize - (homeData.value?.users?.length || 0))
})

/** 用户积分 */
const userScore = computed(() => homeData.value?.integral_value || 0)

// ======================== 按钮状态机 ========================

type BtnState = 'NOT_START' | 'ENDED' | 'NEED_LOGIN' | 'FULL' | 'ACTIVE'

const btnState = computed<BtnState>(() => {
  if (!isLoggedIn.value) return 'NEED_LOGIN'
  const data = homeData.value
  if (!data) return 'ACTIVE'
  if (data.status === 0) return 'NOT_START'
  if (data.status === 2) return 'ENDED'
  if ((data.users?.length || 0) >= props.teamSize) return 'FULL'
  return 'ACTIVE'
})

const btnText = computed(() => {
  switch (btnState.value) {
    case 'NOT_START': return texts.value.notStarted
    case 'ENDED': return texts.value.ended
    case 'FULL': return texts.value.goGarden
    case 'NEED_LOGIN':
    case 'ACTIVE':
    default: return texts.value.joinNow
  }
})

const btnDisabled = computed(() =>
  btnState.value === 'NOT_START' || btnState.value === 'ENDED'
)

// ======================== 弹窗状态 ========================

interface DialogState {
  visible: boolean
  type: 'risk' | 'delayed' | 'successMore' | 'successFull' | null
  points: number
  moreText: string
}

const dialog = ref<DialogState>({
  visible: false,
  type: null,
  points: 0,
  moreText: ''
})

function closeDialog() {
  dialog.value.visible = false
}

function showRewardDialog(res: IRewardViewData) {
  const { popup_status, popup_integral_value, can_invite_count } = res

  if (popup_status === 3) {
    // 风控
    dialog.value = { visible: true, type: 'risk', points: 0, moreText: '' }
  } else if (popup_status === 2) {
    // 发放失败/延迟
    dialog.value = { visible: true, type: 'delayed', points: 0, moreText: '' }
  } else if (popup_status === 1) {
    if (can_invite_count > 0) {
      // 有剩余名额
      dialog.value = {
        visible: true,
        type: 'successMore',
        points: popup_integral_value,
        moreText: texts.value.lastSlots
          .replace('{n}', `<span style="color: #FFA72C;">${can_invite_count}</span>`)
      }
    } else {
      // 无剩余名额
      dialog.value = {
        visible: true,
        type: 'successFull',
        points: popup_integral_value,
        moreText: ''
      }
    }
  }
}

// ======================== 数据获取 ========================

async function fetchPageData(): Promise<IRewardViewData | null> {
  if (!isLoggedIn.value) return null
  loading.value = true
  try {
    const res = await inviteApi.getRewardView()
    homeData.value = res
    emit('dataLoaded', res)
    return res
  } catch (e) {
    console.error('获取页面数据失败', e)
    emit('error', e as Error)
    return null
  } finally {
    loading.value = false
  }
}

// ======================== 交互事件 ========================

function handleGoRecord() {
  if (!isLoggedIn.value) {
    emit('login')
  } else {
    emit('goRecord')
  }
}

function handleSlotClick(slot: ISlot) {
  if (!slot.isEmpty) return
  if (!isLoggedIn.value) {
    emit('login')
  } else {
    emit('invite')
  }
}

function handleGoGarden() {
  closeDialog()
  emit('goGarden', props.gardenUrl || '')
}

/** 底部按钮主操作 */
async function handleMainAction() {
  if (!isLoggedIn.value) {
    emit('login')
    return
  }

  try {
    const res = await fetchPageData()
    if (!res || !res.popup_status) {
      // 无弹窗，直接跳转花园
      emit('goGarden', props.gardenUrl || '')
      return
    }
    showRewardDialog(res)
  } catch (e) {
    console.error('操作失败', e)
    alert(texts.value.networkError)
  }
}

/** 登录后自动检查奖励弹窗 */
async function checkAndShowReward() {
  if (!isLoggedIn.value) return
  try {
    const data = await fetchPageData()
    if (data && data.popup_status) {
      showRewardDialog(data)
    }
  } catch (e) {
    console.error('检查奖励弹窗失败', e)
  }
}

// ======================== 暴露方法 ========================

defineExpose({
  /** 设置登录状态 */
  setLoginState(loggedIn: boolean) {
    isLoggedIn.value = loggedIn
    if (loggedIn) {
      checkAndShowReward()
    }
  },
  /** 刷新页面数据 */
  refresh: fetchPageData,
  /** 获取当前数据 */
  getData: () => homeData.value
})

// ======================== 生命周期 ========================

/** 页面从后台切回前台 → 自动刷新数据 */
onVisible(() => {
  if (isLoggedIn.value) {
    fetchPageData()
  }
})

/** 页面切到后台 → 清空轮询节能 */
onHidden(() => {
  stopPolling()
})

onMounted(() => {
  if (isLoggedIn.value) {
    fetchPageData()
  }
  startPolling()
})

onUnmounted(() => {
  stopPolling()
})
</script>

<style scoped>
/* ========== 变量 ========== */
.share-reward {
  --primary: #FFA72C;
  --primary-dark: #ff7a01;
  --bg: #e8ffbf;
  --card-bg: #fff;
  --text-color: #333;
  --text-sub: #A0B2B4;
  --text-green: #5daab2;
  --border-green: #ccf08c;

  width: 100%;
  min-height: 100vh;
  background: var(--bg);
  padding-bottom: 180px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* ========== Banner ========== */
.banner {
  position: relative;
  width: 100%;
  max-width: 750px;
  margin: 0 auto;
  aspect-ratio: 1 / 1;
  overflow: hidden;
}
.kv-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.rule-btn {
  position: absolute;
  top: 160px;
  right: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 16px 8px 24px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 30px 0 0 30px;
  font-size: 24px;
  color: #36a7fe;
  cursor: pointer;
}
.rule-btn .arrow {
  font-size: 16px;
}

/* ========== 主卡片 ========== */
.main-card {
  position: relative;
  z-index: 10;
  width: calc(100% - 64px);
  max-width: 686px;
  margin: -160px auto 0;
  background: var(--card-bg);
  border-radius: 72px 72px 32px 32px;
  border: 4px solid var(--border-green);
  padding: 28px 0 48px;
  box-sizing: border-box;
}

/* ---- 积分区域 ---- */
.score-part {
  position: relative;
  padding: 0 32px;
}
.flex-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100% - 150px);
}
.score-left {
  font-weight: bold;
  font-size: 28px;
  line-height: 1.2;
  white-space: nowrap;
}
.score-label-1 { color: #8bccd3; }
.score-label-2 { color: #5daab2; }
.score-center {
  display: flex;
  align-items: flex-end;
}
.score-num-box {
  background: #f1f8e3;
  border-radius: 40px;
  padding: 4px 30px;
  min-width: 200px;
  text-align: center;
}
.score-num {
  font-size: 72px;
  font-weight: bold;
  color: var(--primary);
}
.score-unit {
  font-size: 24px;
  color: #8bccd3;
  margin-left: 8px;
  margin-bottom: 12px;
}
.score-right {
  position: absolute;
  top: 28px;
  right: 24px;
  background: #f5f6f2;
  border-radius: 40px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  height: 52px;
  cursor: pointer;
}
.record-text {
  font-size: 24px;
  color: var(--text-sub);
  white-space: nowrap;
}
.score-right .arrow {
  font-size: 16px;
  color: var(--text-sub);
  margin-left: 4px;
}
.card-divider {
  width: calc(100% - 64px);
  max-width: 620px;
  margin: 30px auto;
  height: 6px;
  background: linear-gradient(to right, transparent, #ccf08c, transparent);
  border-radius: 3px;
}

/* ---- 团队区域 ---- */
.team-part {
  padding: 0 32px;
}
.team-title {
  text-align: center;
  font-size: 32px;
  font-weight: bold;
  color: var(--text-green);
  margin-bottom: 30px;
}

/* 头像组 */
.avatar-group {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40px;
}
.avatar-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 140px;
  cursor: pointer;
}
.img-wrapper {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 50%;
}
.slot-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}
.empty-slot {
  opacity: 0.5;
  border: 2px dashed #ccc;
}
.leader-tag {
  position: absolute;
  bottom: -14px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(to bottom right, #ff3ff2, #ff91f8);
  color: #fff;
  font-size: 18px;
  padding: 4px 16px;
  border-radius: 8px;
  white-space: nowrap;
  z-index: 2;
}
.avatar-label {
  margin-top: 12px;
  width: 100%;
  font-size: 22px;
  color: #333;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 提示框 */
.tip-box {
  position: relative;
  width: calc(100% - 64px);
  max-width: 620px;
  min-height: 140px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e8f8ff, #d0f0ff);
  border-radius: 24px;
  border: 2px solid #b8e6ff;
}
.tip-content {
  text-align: center;
  color: #5abcf0;
  padding: 20px 30px;
}
.tip-line {
  font-size: 26px;
  margin-bottom: 4px;
}
.tip-line.highlight {
  font-size: 28px;
  font-weight: bold;
}

/* 底部说明 */
.bottom-note {
  margin-top: 24px;
  background: #f9f9f9;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #9fa88e;
  font-size: 20px;
}
.note-icon { font-style: normal; }
.note-text { line-height: 1.4; }

/* ========== 底部按钮 ========== */
.bottom-btn {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  z-index: 100;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 15px 60px;
  padding-bottom: calc(42px + env(safe-area-inset-bottom));
  cursor: pointer;
}
.btn-text {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 630px;
  height: 135px;
  background: linear-gradient(to top, #fff377, #ff7a01);
  box-shadow: inset 0px 8px 8px 0px #ff8c1a;
  color: #ffffff;
  font-weight: bold;
  font-size: 55px;
  text-shadow:
    1px 1px 0 #ffc936,
    -2px -2px 0 #ff8d30,
    2px -2px 0 #ff8d30,
    -1px 1px 0 #ffc435,
    6px 6px 21px #ffc735;
  border: 10px solid #ffffff;
  border-radius: 100px;
}
.bottom-btn.disabled {
  cursor: not-allowed;
}
.bottom-btn.disabled .btn-text {
  background: #cccccc;
  box-shadow: 0px 6px 0px 0px #999999;
  border-color: #eeeeee;
  color: #999999;
  text-shadow: none;
}

/* ========== 弹窗 ========== */
.dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}
.dialog-card {
  width: 580px;
  background: #fff;
  border-radius: 32px;
  padding: 48px 40px 36px;
  text-align: center;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.15);
}
.dialog-title {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 16px;
}
.dialog-points {
  font-size: 80px;
  font-weight: bold;
  color: var(--primary);
  margin: 16px 0;
}
.dialog-desc {
  font-size: 26px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 12px;
}
.dialog-sub {
  font-size: 22px;
  color: #999;
  margin-bottom: 32px;
}
.dialog-btn {
  width: 100%;
  height: 88px;
  border: none;
  border-radius: 44px;
  font-size: 32px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(to right, #FFA72C, #FF7A01);
  cursor: pointer;
}
.dialog-btn.primary {
  background: linear-gradient(to right, #4CAF50, #2E7D32);
}
</style>
