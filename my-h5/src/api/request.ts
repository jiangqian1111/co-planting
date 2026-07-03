import axios, { type AxiosResponse, type AxiosRequestConfig } from 'axios'

/** 统一响应结构 */
export interface ApiResponse<T = any> {
  code: number
  msg: string
  data: T
}

/** 扩展请求选项 */
export interface RequestOptions extends AxiosRequestConfig {
  /** 需要鉴权（自动携带 token） */
  useAuth?: boolean
  /** 显示全局 loading */
  loading?: boolean
  /** 隐藏通用错误提示 */
  hideCommToast?: boolean
}

const instance = axios.create({
  timeout: 15000,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
    'Content-Type': 'application/json'
  }
})

// ========== 请求拦截器 ==========
instance.interceptors.request.use(
  (config) => {
    // 从 localStorage 读取 token 注入 Authorization
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // 语言标识
    const lang = localStorage.getItem('lang') || 'zh-CN'
    config.headers['Accept-Language'] = lang
    return config
  },
  (error) => Promise.reject(error)
)

// ========== 响应拦截器 ==========
instance.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const res = response.data
    // code !== 0 视为业务错误
    if (res.code !== 0 && res.code !== 200) {
      console.error(`[API Error] ${response.config.url}:`, res.msg || 'Unknown error')
      return Promise.reject(new Error(res.msg || 'Request failed'))
    }
    return response
  },
  (error) => {
    if (error.response) {
      const { status } = error.response
      switch (status) {
        case 401:
          // token 过期，可在此处触发重新登录
          localStorage.removeItem('token')
          console.warn('[Auth] Token expired, please login again')
          break
        case 403:
          console.warn('[Auth] Access denied')
          break
        default:
          console.error(`[HTTP Error] ${status}:`, error.response.data)
      }
    }
    return Promise.reject(error)
  }
)

/**
 * 通用 GET 请求
 */
export async function get<T = any>(url: string, params?: Record<string, any>, options: RequestOptions = {}): Promise<T> {
  const response = await instance.get<ApiResponse<T>>(url, { ...options, params })
  return response.data.data
}

/**
 * 通用 POST 请求
 */
export async function post<T = any>(url: string, data?: Record<string, any>, options: RequestOptions = {}): Promise<T> {
  const response = await instance.post<ApiResponse<T>>(url, data, options)
  return response.data.data
}

/**
 * 带鉴权的 GET 请求
 */
export async function authGet<T = any>(url: string, params?: Record<string, any>, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('token')
  const response = await instance.get<ApiResponse<T>>(url, {
    ...options,
    params,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`
    }
  })
  return response.data.data
}

/**
 * 带鉴权的 POST 请求
 */
export async function authPost<T = any>(url: string, data?: Record<string, any>, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('token')
  const response = await instance.post<ApiResponse<T>>(url, data, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`
    }
  })
  return response.data.data
}

export default instance
