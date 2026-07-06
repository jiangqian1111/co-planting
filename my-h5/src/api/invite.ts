import { post } from './request'
import { getMockRewardView } from './mockScenarios'

// ======================== 类型定义 ========================

/** 团队成员 */
export interface ITeamMember {
  id: number
  name: string
  head_logo: string
  third_id: string
  /** 是否是自己 */
  myself: boolean
  /** 是否是团长 */
  leader: boolean
  watering_count: number
  watering_energy_total: number
  today_watered: boolean
  alias_name?: string
}

/** 关联用户 */
export interface ILinkUser {
  id: number
  name: string
  head_logo: string
  third_id: string
  alias_name?: string
}

/** 奖励记录条目 */
export interface IRewardItem {
  id: number
  /** 0=邀请方, 1=受邀方 */
  type: number
  link_user: ILinkUser
  integral_value: number
  /** 积分状态: -1=不符合资格, 0=发放中, 1=已发放 */
  integral_status: number
  created_at: string
}

/** 邀请奖励视图响应 */
export interface IRewardViewData {
  /** 活动状态: 0=未开始, 1=进行中, 2=已结束 */
  status: number
  current_team_id: number
  /** 剩余可邀请次数 */
  can_invite_count: number
  /** 累计获得积分 */
  integral_value: number
  /** 团队成员列表 */
  users: ITeamMember[]
  /** 奖励记录 */
  invited_rewards: IRewardItem[]
  /** 弹窗状态: 0=不弹, 1=发放成功, 2=发放失败, 3=风控 */
  popup_status: number
  /** 弹窗积分数值 */
  popup_integral_value: number
}

/** 登录请求参数 */
export interface ILoginParams {
  /** 第三方 token */
  token: string
  /** 区号 */
  zone: number
}

/** 登录响应 */
export interface ILoginResult {
  accessToken: string
  expiresIn: number
  customerCode: string
  customerName: string
  token: string
  third_id: string
}

// ======================== API 方法 ========================

/**
 * 邀请奖励相关 API
 */
export const inviteApi = {
  /**
   * 用户登录
   * @param params 登录参数
   */
  login(params: ILoginParams): Promise<ILoginResult> {
    return post<ILoginResult>('/api/sdk/user/login', params)
  },

  /**
   * 获取邀请奖励视图（首页数据）
   * 包含积分、团队成员、奖励记录、弹窗状态等
   *
   * 🔧 沙箱模式：直接返回本地 mock 数据，不发送真实 HTTP 请求。
   *    如需恢复真实请求，将下行注释掉、还原上面的 get() 调用即可。
   */
  getRewardView(): Promise<IRewardViewData> {
    // 沙箱模式：使用本地 mock 数据
    return getMockRewardView()
    // 真实请求（需要后端）：
    // return get<IRewardViewData>('/api/sdk/user/invited/reward/view')
  }
}

export default inviteApi
