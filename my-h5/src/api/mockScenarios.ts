/**
 * Mock 场景管理器
 *
 * 用于沙箱演示：不依赖后端 API，直接从本地 mock/invite.json 返回数据。
 * 通过 setMockScenario() 切换不同场景，向面试官展示各种边界条件下的弹窗逻辑。
 */

import inviteMock from '../../mock/invite.json'
import type { IRewardViewData } from './invite'

// ======================== 类型 ========================

/** 可切换的场景 key */
export type ScenarioKey =
  | 'default'           // 正常队伍，3人，剩1坑，popup=1（发放成功）
  | 'empty_team'        // 空队伍，只有自己，popup=0（不弹窗）
  | 'team_full'         // 满员4人，popup=0
  | 'activity_not_started'  // 活动未开始
  | 'activity_ended'    // 活动已结束
  | 'popup_risk'        // 风控拦截 popup=3
  | 'popup_delayed'     // 发放延迟 popup=2
  | 'popup_success_full' // 发放成功+满员，引导去浇水

/** 场景选项（供 UI 下拉框使用） */
export interface ScenarioOption {
  key: ScenarioKey
  label: string
  description: string
}

// ======================== 场景列表 ========================

export const SCENARIO_OPTIONS: ScenarioOption[] = [
  { key: 'default',            label: '正常队伍（3人1坑）', description: '队伍未满，popup=发放成功' },
  { key: 'empty_team',         label: '空队伍',             description: '刚加入，没有任何队员' },
  { key: 'team_full',          label: '队伍已满',           description: '4人满员，按钮变"去合种"' },
  { key: 'activity_not_started', label: '活动未开始',       description: '按钮置灰，显示未开始' },
  { key: 'activity_ended',     label: '活动已结束',         description: '按钮置灰，显示已结束' },
  { key: 'popup_risk',         label: '🔴 触发风控',        description: '弹窗：账号/设备超出限制' },
  { key: 'popup_delayed',      label: '🟡 发放延迟',        description: '弹窗：奖赏即将到账' },
  { key: 'popup_success_full', label: '🟢 满员成功',        description: '弹窗：满员+引导去浇水' },
]

// ======================== 状态 ========================

/** 当前激活的场景 */
let currentScenario: ScenarioKey = 'default'

/** 模拟网络延迟（毫秒） */
const MOCK_DELAY = 300

// ======================== API ========================

/**
 * 切换当前 Mock 场景
 */
export function setMockScenario(key: ScenarioKey): void {
  if (key in (inviteMock as any).endpoints['/api/sdk/user/invited/reward/view'].scenarios) {
    currentScenario = key
    console.log(`[Mock] 场景切换 → "${key}" (${SCENARIO_OPTIONS.find(s => s.key === key)?.label})`)
  } else {
    console.warn(`[Mock] 未知场景: "${key}"，保持当前场景`)
  }
}

/**
 * 获取当前场景 key
 */
export function getMockScenario(): ScenarioKey {
  return currentScenario
}

/**
 * 获取当前场景的 Mock 响应数据
 * 模拟网络延迟，返回 IRewardViewData
 */
export function getMockRewardView(): Promise<IRewardViewData> {
  const endpoint = (inviteMock as any).endpoints['/api/sdk/user/invited/reward/view']
  const scenario = endpoint.scenarios[currentScenario] || endpoint.scenarios.default

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (scenario.code === 0) {
        resolve(scenario.data as IRewardViewData)
      } else {
        reject(new Error(scenario.msg || 'Mock 数据异常'))
      }
    }, MOCK_DELAY)
  })
}
