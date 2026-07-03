/**
 * useJwt — 纯前端 JWT 解码与过期校验
 *
 * 不依赖任何第三方库（无 jwt-decode、dayjs），仅用浏览器原生 API。
 *
 * @example
 * ```ts
 * const { payload, isValid, timeLeft } = useJwt(token)
 * if (!isValid) redirectToLogin()
 * ```
 */

// ======================== 类型 ========================

export interface JwtPayload {
  /** 过期时间戳（秒） */
  exp?: number
  /** 签发时间戳（秒） */
  iat?: number
  /** 主题 */
  sub?: string
  /** 签发者 */
  iss?: string
  [key: string]: any
}

export interface JwtResult<T = JwtPayload> {
  /** 解码后的 payload */
  payload: T | null
  /** 是否有效（未过期 + 格式正确） */
  isValid: boolean
  /** 是否已过期 */
  isExpired: boolean
  /** 剩余有效时间（毫秒），过期返回 0 */
  timeLeft: number
  /** 过期时间 Date，无 exp 返回 null */
  expiresAt: Date | null
}

// ======================== base64url 解码 ========================

function base64UrlDecode(str: string): string {
  // 补齐 padding 并替换 URL-safe 字符
  str = str.replace(/-/g, '+').replace(/_/g, '/')
  switch (str.length % 4) {
    case 2: str += '=='; break
    case 3: str += '='; break
  }
  return decodeURIComponent(
    atob(str)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  )
}

// ======================== 主函数 ========================

export function useJwt<T extends JwtPayload = JwtPayload>(token: string): JwtResult<T> {
  const result: JwtResult<T> = {
    payload: null,
    isValid: false,
    isExpired: false,
    timeLeft: 0,
    expiresAt: null
  }

  if (!token || typeof token !== 'string') return result

  const parts = token.split('.')
  if (parts.length !== 3) {
    console.warn('[useJwt] token 格式无效（非标准 JWT）')
    return result
  }

  // 解码 payload（中间段）
  try {
    result.payload = JSON.parse(base64UrlDecode(parts[1])) as T
  } catch (err) {
    console.warn('[useJwt] payload 解码失败：', err)
    return result
  }

  // 过期检查
  if (result.payload?.exp && typeof result.payload.exp === 'number') {
    const nowSec = Date.now() / 1000
    result.expiresAt = new Date(result.payload.exp * 1000)
    result.isExpired = result.payload.exp <= nowSec
    result.timeLeft = result.isExpired ? 0 : (result.payload.exp - nowSec) * 1000
  } else {
    // 无 exp 字段 → 永不过期
    result.timeLeft = Infinity
  }

  result.isValid = !result.isExpired
  return result
}

/**
 * 快捷判断：token 是否有效
 */
export function isTokenValid(token: string): boolean {
  return useJwt(token).isValid
}

/**
 * 从 JWT token 中提取指定字段
 * @example
 * const userId = extractJwtField(token, 'sub')
 */
export function extractJwtField<T = string>(token: string, field: string): T | null {
  const { payload } = useJwt(token)
  return (payload?.[field] as T) ?? null
}
