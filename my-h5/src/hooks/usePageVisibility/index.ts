/**
 * usePageVisibility — 页面可见性监听 Hook
 *
 * 模块级单例：所有调用者共享同一份 isHidden 状态，避免重复监听。
 * 同时提供 onHidden / onVisible 回调注册，替代原项目 EventBus 模式。
 *
 * @example 基础用法
 * ```ts
 * const { isHidden } = usePageVisibility()
 * watch(isHidden, (hidden) => {
 *   if (hidden) pausePolling()
 *   else        resumePolling()
 * })
 * ```
 *
 * @example 回调模式
 * ```ts
 * const { onHidden, onVisible } = usePageVisibility()
 * onHidden(() => stopAnimation())
 * onVisible(() => startAnimation())
 * ```
 */

import { ref, readonly, onUnmounted, type Ref, type DeepReadonly } from 'vue'
import { useEventListener } from '../useEventListener'

// ======================== 类型 ========================

export interface PageVisibilityState {
  isHidden: Ref<boolean>
  visibilityState: DeepReadonly<Ref<DocumentVisibilityState>>
  /** 注册页面隐藏回调（组件卸载时自动清理） */
  onHidden: (cb: () => void) => void
  /** 注册页面可见回调（组件卸载时自动清理） */
  onVisible: (cb: () => void) => void
}

// ======================== 模块级单例 ========================

const isHidden = ref(false)
const visibilityState = ref<DocumentVisibilityState>('visible')

const hiddenCallbacks = new Set<() => void>()
const visibleCallbacks = new Set<() => void>()

let initialized = false

function init() {
  if (initialized) return
  initialized = true

  // ---- 浏览器兼容探测 ----
  let hiddenProp: string | null = null
  if ('hidden' in document) hiddenProp = 'hidden'
  else if ('webkitHidden' in document) hiddenProp = 'webkitHidden'
  else if ('mozHidden' in document) hiddenProp = 'mozHidden'
  else if ('msHidden' in document) hiddenProp = 'msHidden'

  if (!hiddenProp) return

  const eventName = hiddenProp.replace(/hidden/i, 'visibilitychange')

  useEventListener(document, eventName, () => {
    const hidden = !!(document as any)[hiddenProp!]
    isHidden.value = hidden
    visibilityState.value = document.visibilityState

    if (hidden) {
      hiddenCallbacks.forEach((cb) => cb())
    } else {
      visibleCallbacks.forEach((cb) => cb())
    }
  })

  // 初始值
  isHidden.value = !!(document as any)[hiddenProp]
}

// ======================== 公共 API ========================

export function usePageVisibility(): PageVisibilityState {
  init()

  // ---- 回调注册（自动绑定组件生命周期） ----
  const localHiddenCbs = new Set<() => void>()
  const localVisibleCbs = new Set<() => void>()

  function onHidden(cb: () => void) {
    hiddenCallbacks.add(cb)
    localHiddenCbs.add(cb)
  }

  function onVisible(cb: () => void) {
    visibleCallbacks.add(cb)
    localVisibleCbs.add(cb)
  }

  // 组件卸载时自动清理
  onUnmounted(() => {
    localHiddenCbs.forEach((cb) => hiddenCallbacks.delete(cb))
    localVisibleCbs.forEach((cb) => visibleCallbacks.delete(cb))
  })

  return {
    isHidden,
    visibilityState: readonly(visibilityState),
    onHidden,
    onVisible
  }
}
