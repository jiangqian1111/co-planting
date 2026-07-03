import DialogAppVue from './DialogApp.vue'
import { setDialogAppContext, useDialog, registerDialog, getRegisteredDialogs } from './DialogApp'
import type { App, Plugin } from 'vue'
import type { DialogOpt, IDialogInstance, IDialogProps, DialogAlignX, DialogAlignY } from './DialogApp'

// ======================== Vue 插件安装 ========================

const DialogApp: typeof DialogAppVue & Plugin = Object.assign(DialogAppVue, {
  install(app: App) {
    // 捕获 AppContext，注入引擎
    setDialogAppContext(app._context)
  }
})

// ======================== 导出 ========================

export {
  DialogApp,
  useDialog,
  registerDialog,
  getRegisteredDialogs,
  setDialogAppContext
}

export type {
  DialogOpt,
  IDialogInstance,
  IDialogProps,
  DialogAlignX,
  DialogAlignY
}
