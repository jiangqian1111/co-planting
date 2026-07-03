/**
 * 弹窗注册中心
 *
 * 在此文件统一注册所有业务弹窗，然后通过 useDialog 引擎动态调用。
 *
 * @example 在 main.ts 中安装
 * ```ts
 * import { installDialogs } from './components/dialogs'
 * installDialogs()  // 注册所有弹窗 + 安装 DialogApp 插件
 * ```
 */

import type { App } from 'vue'
import { registerDialog, DialogApp } from '../../hooks/useDialog'
import RulesDialog from './RulesDialog.vue'
import RewardSuccessDialog from './RewardSuccessDialog.vue'

/** 已注册的弹窗字典 */
const dialogs = {
  Rules: RulesDialog,
  RewardSuccess: RewardSuccessDialog
}

/**
 * 安装弹窗（注册到引擎 + 安装 DialogApp 插件）
 * 在 main.ts 中调用：installDialogs(app)
 */
export function installDialogs(app?: App) {
  registerDialog(dialogs)
  if (app) {
    app.use(DialogApp)
  }
}

/** 只注册弹窗不安装插件（用于非全局场景） */
export function registerOnly() {
  registerDialog(dialogs)
}

export { RulesDialog, RewardSuccessDialog }
export default dialogs
