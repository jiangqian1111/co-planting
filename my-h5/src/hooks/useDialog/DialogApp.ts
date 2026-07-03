import { createVNode, render, isReactive, toRefs, type Reactive, type AppContext, type ComponentPublicInstance } from 'vue'
import DialogAppVue from './DialogApp.vue'

// ======================== 类型定义 ========================

/** 弹窗水平对齐 */
export type DialogAlignX = 'left' | 'center' | 'right'
/** 弹窗垂直对齐 */
export type DialogAlignY = 'top' | 'center' | 'bottom'

/** 弹窗配置选项 */
export interface DialogOpt {
  /** 唯一标识（自动生成） */
  uuid?: string
  /** 点击遮罩是否关闭 */
  maskClose?: boolean
  /** 内容动画名称 */
  animName?: string
  /** 遮罩动画名称 */
  maskAnimName?: string
  /** 遮罩背景色 */
  maskBgColor?: string
  /** 水平对齐 */
  alignX?: DialogAlignX
  /** 垂直对齐 */
  alignY?: DialogAlignY
  /** 是否局部弹窗（局部队列不受全局队列影响） */
  isLocal?: boolean
}

/** 弹窗组件实例接口 */
export interface IDialogInstance extends ComponentPublicInstance {
  show: () => IDialogInstance
  close: () => Promise<void>
  afterClose: () => Promise<boolean>
}

/** 弹窗 Props */
export interface IDialogProps {
  onClickMaskClose?: () => void
  onClose?: () => void
  beforeClose?: () => Promise<boolean>
  props?: Record<string, any> | Reactive<Record<string, any>>
  [key: string]: any
}

// ======================== 内部状态 ========================

/** 弹窗注册表：name → component */
const dialogRegistry = new Map<string, any>()

/** 全局弹窗队列 */
const globalQueue: Array<[string, IDialogProps, DialogOpt]> = []

/** 全局 AppContext 引用 */
let _appContext: AppContext | null = null

/** 生成唯一 ID */
function uid(): string {
  return 'dlg_' + crypto.randomUUID().slice(0, 8)
}

// ======================== 核心引擎 ========================

/**
 * 初始化弹窗实例
 * @description 纯引擎——创建 VNode → render 到 div → 挂载 body
 */
function initInstance(
  opt: DialogOpt,
  props: IDialogProps,
  component: any,
  appContext: AppContext | null = null
) {
  const { props: customProps, ...events } = props
  const resolvedProps = customProps
    ? (isReactive(customProps) ? toRefs(customProps) : customProps)
    : {}

  /** 动画结束后清理 DOM */
  const afterLeave = () => {
    render(null, container)
    container.remove()
  }

  const vnode = createVNode(
    DialogAppVue,
    {
      opt,
      ...events,
      onAfterLeave: afterLeave
    },
    {
      default: () => {
        // beforeClose 传给 DialogAppVue 使用，不需要再往下传
        const { beforeClose, ...restEvents } = events
        return createVNode(component, {
          ...restEvents,
          ...resolvedProps,
          onClose: () => {
            ;(vnode.component?.proxy as IDialogInstance).close()
          }
        })
      }
    }
  )

  vnode.appContext = appContext ?? _appContext

  const container = document.createElement('div')
  container.id = 'v--' + opt.uuid
  render(vnode, container)
  document.body.appendChild(container)

  return vnode.component
}

// ======================== 公共 API ========================

/**
 * 注册弹窗组件
 * @param dialogs 弹窗字典 { Name: Component }
 *
 * @example
 * registerDialog({ Confirm: ConfirmDialog, Alert: AlertDialog })
 */
export function registerDialog(dialogs: Record<string, any>) {
  Object.entries(dialogs).forEach(([name, comp]) => {
    dialogRegistry.set(name, comp)
  })
}

/**
 * 创建 useDialog 实例
 * @param defaultOptions 默认弹窗配置
 * @param appContext    Vue 应用上下文
 * @returns { getDialog, showDialog, closeAll, queueDialog }
 */
export function useDialog(defaultOptions?: DialogOpt, appContext?: AppContext | null) {
  const context = appContext ?? _appContext

  /** 当前实例所有弹窗引用 */
  const instances: IDialogInstance[] = []

  /** 局部弹窗队列 */
  const localQueue: Array<[string, IDialogProps, DialogOpt]> = []
  const isLocal = defaultOptions?.isLocal ?? false

  // ---- 工具函数 ----

  /**
   * 创建弹窗（不立即显示）
   * @param name  注册时的弹窗名称
   * @param props 弹窗 props + 事件
   * @param opt   本次弹窗配置（覆盖默认值）
   */
  function getDialog(name: string, props: IDialogProps = { props: {} }, opt: DialogOpt = {}) {
    const mergedOpt: DialogOpt = {
      uuid: uid(),
      maskClose: true,
      animName: 'bounce',
      maskAnimName: 'fade',
      maskBgColor: 'rgba(0, 0, 0, 0.8)',
      ...defaultOptions,
      ...opt
    }

    const dialogComp = dialogRegistry.get(name)
    if (!dialogComp) {
      throw new Error(`[useDialog] 弹窗 "${name}" 未注册，请先调用 registerDialog()`)
    }

    const component = initInstance(mergedOpt, props, dialogComp, context)
    const instance = component?.proxy as IDialogInstance

    // 包装 show，自动记录到实例列表
    const oShow = instance.show
    instance.show = () => {
      instances.push(instance)
      oShow()
      return instance
    }

    return instance
  }

  /**
   * 显示弹窗（创建 + 立即显示）
   */
  function showDialog(name: string, props: IDialogProps = { props: {} }, opt: DialogOpt = {}) {
    const instance = getDialog(name, props, opt)
    instance.show()
    return instance
  }

  /**
   * 关闭当前实例管理的所有弹窗
   */
  function closeAll() {
    instances.forEach((d) => d.close())
  }

  // ---- 队列模式 ----

  /** 递归消费队列 */
  async function drainQueue(queue: Array<[string, IDialogProps, DialogOpt]>) {
    if (queue.length === 0) return

    const args = queue[0]
    if (!args) {
      queue.shift()
      drainQueue(queue)
      return
    }

    const [name, props, opt] = args
    const { afterClose } = showDialog(name, props, opt)
    await afterClose()
    queue.shift()
    drainQueue(queue)
  }

  /**
   * 加入弹窗队列（前一个关闭后才显示下一个）
   */
  function queueDialog(name: string, props: IDialogProps = { props: {} }, opt: DialogOpt = {}) {
    if (isLocal) {
      localQueue.push([name, props, opt])
      if (localQueue.length === 1) {
        drainQueue(localQueue)
      }
    } else {
      globalQueue.push([name, props, opt])
      if (globalQueue.length === 1) {
        drainQueue(globalQueue)
      }
    }
  }

  return { getDialog, showDialog, closeAll, queueDialog }
}

/**
 * 注入 AppContext（在 app.use 时调用）
 */
export function setDialogAppContext(ctx: AppContext) {
  _appContext = ctx
}

/**
 * 获取已注册的弹窗名称列表（调试用）
 */
export function getRegisteredDialogs(): string[] {
  return Array.from(dialogRegistry.keys())
}
