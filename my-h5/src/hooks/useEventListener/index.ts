/**
 * useEventListener — 类型安全的 DOM 事件监听 Hook
 *
 * 自动检测 passive 支持，返回移除监听器的清理函数。
 */

export interface EventTargetLike {
  addEventListener: (
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ) => void
  removeEventListener: (
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ) => void
}

let supportsPassive = false

try {
  const opts = Object.defineProperty({}, 'passive', {
    get() {
      supportsPassive = true
      return true
    }
  })
  window.addEventListener('test-passive', null as any, opts)
} catch {
  // 静默降级
}

/**
 * 在 target 上注册事件监听，返回移除函数
 *
 * @param target  事件目标（document / window / element）
 * @param type    事件类型，支持 string 或 string[]
 * @param handler 事件处理函数
 * @param options 事件选项（capture / passive 等）
 * @returns       调用后移除监听
 */
export function useEventListener(
  target: EventTargetLike,
  type: string | string[],
  handler: EventListenerOrEventListenerObject,
  options?: boolean | AddEventListenerOptions
): () => void {
  // passive 降级处理
  if (options && typeof options !== 'boolean') {
    const { passive = false, capture = false } = options
    options = supportsPassive ? { capture, passive } : capture
  }

  // 单个事件
  if (typeof type === 'string') {
    target.addEventListener(type, handler, options)
    return () => target.removeEventListener(type, handler, options)
  }

  // 批量事件
  const removers: Array<() => void> = []
  type.forEach((t) => {
    target.addEventListener(t, handler, options)
    removers.push(() => target.removeEventListener(t, handler, options))
  })
  return () => removers.forEach((fn) => fn())
}
