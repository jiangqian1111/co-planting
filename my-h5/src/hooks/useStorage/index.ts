/**
 * useStorage — 通用 localStorage 封装
 *
 * 提供三种 API 层级：
 * 1. `save/load/remove`    — 带过期时间的键值存储
 * 2. `set/get/del`          — 纯 JSON 序列化存储
 * 3. `createNamespace`      — 创建带命名空间前缀的存储实例
 *
 * @example 基础用法
 * ```ts
 * const storage = useStorage()
 * storage.save('token', 'abc123', 3600)  // 1 小时后过期
 * const token = storage.load('token')
 * ```
 *
 * @example 命名空间
 * ```ts
 * const appStorage = useStorage('myapp')
 * appStorage.save('theme', 'dark')  // 实际 key: myapp:theme
 * ```
 */

// ======================== 类型 ========================

export interface StorageItem<T = any> {
  v: T          // 值
  e: number     // 过期时间戳（秒），-1 = 永不过期
  t: number     // 写入时间戳（秒）
}

export interface StorageInstance {
  /** 存储带过期时间的值（exp 秒后过期，-1 永不过期） */
  save: <T = any>(key: string, value: T, exp?: number) => void
  /** 读取值，过期或不存在返回 defaultValue */
  load: <T = any>(key: string, defaultValue?: T) => T | undefined
  /** 删除 */
  remove: (key: string) => void
  /** 纯 JSON set（不带过期） */
  set: <T = any>(key: string, value: T) => void
  /** 纯 JSON get（不带过期） */
  get: <T = any>(key: string, defaultValue?: T) => T | undefined
  /** 纯 JSON del */
  del: (key: string) => void
  /** 清空当前命名空间下的所有 key */
  clear: () => void
  /** 获取当前命名空间前缀 */
  prefix: string
}

// ======================== 内部工具 ========================

function nowSeconds(): number {
  return Date.now() / 1000
}

// ======================== 工厂函数 ========================

export function useStorage(namespace: string = ''): StorageInstance {
  const prefix = namespace ? `${namespace}:` : ''

  function fullKey(key: string): string {
    return prefix + key
  }

  // ---------- 带过期时间的存储 ----------

  function save<T = any>(key: string, value: T, exp: number = -1): void {
    const data: StorageItem<T> = {
      v: value,
      e: exp,
      t: nowSeconds()
    }
    try {
      localStorage.setItem(fullKey(key), JSON.stringify(data))
    } catch (err) {
      console.warn(`[useStorage] 存储 "${fullKey(key)}" 失败：`, err)
    }
  }

  function load<T = any>(key: string, defaultValue?: T): T | undefined {
    const raw = localStorage.getItem(fullKey(key))
    if (raw === null) return defaultValue

    try {
      const data: StorageItem<T> = JSON.parse(raw)

      // 数据完整性校验
      if (data.e === undefined || data.t === undefined) {
        localStorage.removeItem(fullKey(key))
        return defaultValue
      }

      // 永不过期
      if (data.e === -1) return data.v

      // 过期检查
      if (data.t + data.e <= nowSeconds()) {
        localStorage.removeItem(fullKey(key))
        return defaultValue
      }

      return data.v
    } catch {
      localStorage.removeItem(fullKey(key))
      return defaultValue
    }
  }

  function remove(key: string): void {
    localStorage.removeItem(fullKey(key))
  }

  // ---------- 纯 JSON 存储 ----------

  function set<T = any>(key: string, value: T): void {
    try {
      localStorage.setItem(fullKey(key), JSON.stringify(value))
    } catch (err) {
      console.warn(`[useStorage] set "${fullKey(key)}" 失败：`, err)
    }
  }

  function get<T = any>(key: string, defaultValue?: T): T | undefined {
    const raw = localStorage.getItem(fullKey(key))
    if (raw === null) return defaultValue
    try {
      return JSON.parse(raw) as T
    } catch {
      return (raw as unknown as T) ?? defaultValue
    }
  }

  function del(key: string): void {
    localStorage.removeItem(fullKey(key))
  }

  // ---------- 清空命名空间 ----------

  function clear(): void {
    if (!prefix) {
      localStorage.clear()
      return
    }
    const keysToRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(prefix)) {
        keysToRemove.push(k)
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k))
  }

  return { save, load, remove, set, get, del, clear, prefix }
}

/**
 * 创建一个与主实例隔离的命名空间存储
 * @example
 * const authStorage = createStorageNamespace('auth')
 * authStorage.save('token', 'xxx')  // key: myapp:auth:token
 */
export function createStorageNamespace(parent: StorageInstance, sub: string): StorageInstance {
  return useStorage(parent.prefix ? `${parent.prefix}${sub}` : sub)
}
