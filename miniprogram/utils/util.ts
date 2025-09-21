/**
 * 草莓电商微信小程序工具函数
 * 提供常用的工具方法和API封装
 */

// 基础配置
const API_BASE_URL = 'http://localhost:3000/api'; // 开发环境API地址
const TOKEN_KEY = 'user_token';
const USER_INFO_KEY = 'user_info';

/**
 * 格式化时间
 * @param date 日期对象
 * @returns 格式化后的时间字符串
 */
export const formatTime = (date: Date) => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return (
    [year, month, day].map(formatNumber).join('/') +
    ' ' +
    [hour, minute, second].map(formatNumber).join(':')
  )
}

/**
 * 格式化数字（补零）
 * @param n 数字
 * @returns 格式化后的字符串
 */
const formatNumber = (n: number) => {
  const s = n.toString()
  return s[1] ? s : '0' + s
}

/**
 * 格式化价格
 * @param price 价格
 * @returns 格式化后的价格字符串
 */
export const formatPrice = (price: number): string => {
  return `¥${price.toFixed(2)}`
}

/**
 * 格式化日期
 * @param date 日期字符串或Date对象
 * @param format 格式类型
 * @returns 格式化后的日期字符串
 */
export const formatDate = (date: string | Date, format: 'date' | 'datetime' | 'time' = 'date'): string => {
  const d = new Date(date)
  
  if (format === 'date') {
    return `${d.getFullYear()}-${formatNumber(d.getMonth() + 1)}-${formatNumber(d.getDate())}`
  } else if (format === 'datetime') {
    return formatTime(d)
  } else if (format === 'time') {
    return `${formatNumber(d.getHours())}:${formatNumber(d.getMinutes())}`
  }
  
  return d.toString()
}

/**
 * 防抖函数
 * @param func 要防抖的函数
 * @param wait 等待时间
 * @returns 防抖后的函数
 */
export const debounce = (func: Function, wait: number) => {
  let timeout: NodeJS.Timeout
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * 节流函数
 * @param func 要节流的函数
 * @param limit 限制时间
 * @returns 节流后的函数
 */
export const throttle = (func: Function, limit: number) => {
  let inThrottle: boolean
  return function executedFunction(...args: any[]) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

/**
 * 本地存储工具
 */
export const storage = {
  /**
   * 设置存储
   * @param key 键
   * @param value 值
   */
  set(key: string, value: any): void {
    try {
      wx.setStorageSync(key, value)
    } catch (error) {
      console.error('存储失败:', error)
    }
  },

  /**
   * 获取存储
   * @param key 键
   * @returns 存储的值
   */
  get(key: string): any {
    try {
      return wx.getStorageSync(key)
    } catch (error) {
      console.error('获取存储失败:', error)
      return null
    }
  },

  /**
   * 删除存储
   * @param key 键
   */
  remove(key: string): void {
    try {
      wx.removeStorageSync(key)
    } catch (error) {
      console.error('删除存储失败:', error)
    }
  },

  /**
   * 清空存储
   */
  clear(): void {
    try {
      wx.clearStorageSync()
    } catch (error) {
      console.error('清空存储失败:', error)
    }
  }
}

/**
 * HTTP请求封装
 */
export const request = {
  /**
   * 发送请求
   * @param options 请求选项
   * @returns Promise
   */
  async send(options: {
    url: string
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
    data?: any
    header?: any
  }): Promise<any> {
    const { url, method = 'GET', data, header = {} } = options

    // 获取token
    const token = storage.get(TOKEN_KEY)
    if (token) {
      header.Authorization = `Bearer ${token}`
    }

    // 设置默认header
    header['Content-Type'] = header['Content-Type'] || 'application/json'

    return new Promise((resolve, reject) => {
      wx.request({
        url: `${API_BASE_URL}${url}`,
        method,
        data,
        header,
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(new Error(`请求失败: ${res.statusCode}`))
          }
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  },

  /**
   * GET请求
   * @param url 请求地址
   * @param data 请求参数
   * @returns Promise
   */
  get(url: string, data?: any): Promise<any> {
    return this.send({ url, method: 'GET', data })
  },

  /**
   * POST请求
   * @param url 请求地址
   * @param data 请求数据
   * @returns Promise
   */
  post(url: string, data?: any): Promise<any> {
    return this.send({ url, method: 'POST', data })
  },

  /**
   * PUT请求
   * @param url 请求地址
   * @param data 请求数据
   * @returns Promise
   */
  put(url: string, data?: any): Promise<any> {
    return this.send({ url, method: 'PUT', data })
  },

  /**
   * DELETE请求
   * @param url 请求地址
   * @param data 请求数据
   * @returns Promise
   */
  delete(url: string, data?: any): Promise<any> {
    return this.send({ url, method: 'DELETE', data })
  }
}

/**
 * 用户认证相关
 */
export const auth = {
  /**
   * 微信登录
   * @returns Promise<用户信息>
   */
  async login(): Promise<any> {
    try {
      // 获取登录凭证
      const loginRes = await new Promise<any>((resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject
        })
      })

      if (!loginRes.code) {
        throw new Error('获取登录凭证失败')
      }

      // 获取用户信息
      const userInfoRes = await new Promise<any>((resolve, reject) => {
        wx.getUserProfile({
          desc: '用于完善用户资料',
          success: resolve,
          fail: reject
        })
      })

      // 调用后端登录接口
      const result = await request.post('/auth/login', {
        code: loginRes.code,
        userInfo: userInfoRes.userInfo
      })

      if (result.code === 200) {
        // 保存token和用户信息
        storage.set(TOKEN_KEY, result.data.token)
        storage.set(USER_INFO_KEY, result.data.user)
        return result.data.user
      } else {
        throw new Error(result.message || '登录失败')
      }
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  },

  /**
   * 检查登录状态
   * @returns boolean
   */
  isLoggedIn(): boolean {
    const token = storage.get(TOKEN_KEY)
    return !!token
  },

  /**
   * 获取用户信息
   * @returns 用户信息
   */
  getUserInfo(): any {
    return storage.get(USER_INFO_KEY)
  },

  /**
   * 登出
   */
  logout(): void {
    storage.remove(TOKEN_KEY)
    storage.remove(USER_INFO_KEY)
  }
}

/**
 * 页面跳转工具
 */
export const navigation = {
  /**
   * 跳转到页面
   * @param url 页面路径
   * @param params 参数
   */
  navigateTo(url: string, params?: any): void {
    const query = params ? '?' + Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&') : ''
    wx.navigateTo({
      url: `${url}${query}`
    })
  },

  /**
   * 重定向到页面
   * @param url 页面路径
   * @param params 参数
   */
  redirectTo(url: string, params?: any): void {
    const query = params ? '?' + Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&') : ''
    wx.redirectTo({
      url: `${url}${query}`
    })
  },

  /**
   * 切换到tabBar页面
   * @param url 页面路径
   */
  switchTab(url: string): void {
    wx.switchTab({
      url
    })
  },

  /**
   * 返回上一页
   * @param delta 返回层数
   */
  navigateBack(delta: number = 1): void {
    wx.navigateBack({
      delta
    })
  }
}

/**
 * 显示提示信息
 * @param title 提示内容
 * @param icon 图标类型
 * @param duration 显示时长
 */
export const showToast = (title: string, icon: 'success' | 'error' | 'loading' | 'none' = 'none', duration: number = 2000): void => {
  wx.showToast({
    title,
    icon,
    duration
  })
}

/**
 * 显示加载中
 * @param title 提示内容
 */
export const showLoading = (title: string = '加载中...'): void => {
  wx.showLoading({
    title,
    mask: true
  })
}

/**
 * 隐藏加载中
 */
export const hideLoading = (): void => {
  wx.hideLoading()
}

/**
 * 显示确认对话框
 * @param content 内容
 * @param title 标题
 * @returns Promise<boolean>
 */
export const showModal = (content: string, title: string = '提示'): Promise<boolean> => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      success: (res) => {
        resolve(res.confirm)
      }
    })
  })
}
