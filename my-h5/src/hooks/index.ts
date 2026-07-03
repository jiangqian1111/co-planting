// ======================== Hooks 统一导出 ========================

// --- 弹窗引擎 ---
export {
  DialogApp,
  useDialog,
  registerDialog,
  getRegisteredDialogs,
  setDialogAppContext
} from './useDialog'
export type {
  DialogOpt,
  IDialogInstance,
  IDialogProps,
  DialogAlignX,
  DialogAlignY
} from './useDialog'

// --- 页面可见性 ---
export { usePageVisibility } from './usePageVisibility'
export type { PageVisibilityState } from './usePageVisibility'

// --- 本地存储 ---
export { useStorage, createStorageNamespace } from './useStorage'
export type { StorageItem, StorageInstance } from './useStorage'

// --- JWT 工具 ---
export { useJwt, isTokenValid, extractJwtField } from './useJwt'
export type { JwtPayload, JwtResult } from './useJwt'

// --- DOM 事件 ---
export { useEventListener } from './useEventListener'
export type { EventTargetLike } from './useEventListener'
