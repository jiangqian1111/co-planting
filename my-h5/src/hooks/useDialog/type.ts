import type { AppContext, Plugin } from 'vue'

/** 带 install 方法的 SFC 组件类型 */
export type SFCWithInstall<T> = T & Plugin

/** 带有 Vue 上下文的已安装组件 */
export type SFCInstallWithContext<T> = SFCWithInstall<T> & {
  _context: AppContext | null
}
