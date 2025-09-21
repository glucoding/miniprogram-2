/**
 * 个人中心页面
 * 用户信息展示和功能入口
 */

import { request, showToast, showLoading, hideLoading, navigation, auth } from '../../utils/util'

interface UserInfo {
  id: number
  openid: string
  nickname: string
  avatar_url: string
  phone?: string
  gender: number
}

interface OrderStats {
  total: number
  pending_payment: number
  pending_shipment: number
  pending_receipt: number
  completed: number
  cancelled: number
}

Page({
  data: {
    // 用户信息
    userInfo: null as UserInfo | null,
    
    // 订单统计
    orderStats: {
      total: 0,
      pending_payment: 0,
      pending_shipment: 0,
      pending_receipt: 0,
      completed: 0,
      cancelled: 0
    } as OrderStats,
    
    // 加载状态
    loading: false
  },

  /**
   * 页面加载
   */
  onLoad() {
    this.initPage()
  },

  /**
   * 页面显示
   */
  onShow() {
    this.loadUserData()
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadUserData().finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 初始化页面
   */
  initPage() {
    this.loadUserData()
  },

  /**
   * 加载用户数据
   */
  async loadUserData() {
    try {
      const userInfo = auth.getUserInfo()
      
      if (userInfo) {
        this.setData({ userInfo })
        await this.loadOrderStats()
      } else {
        this.setData({ 
          userInfo: null,
          orderStats: {
            total: 0,
            pending_payment: 0,
            pending_shipment: 0,
            pending_receipt: 0,
            completed: 0,
            cancelled: 0
          }
        })
      }
    } catch (error) {
      console.error('加载用户数据失败:', error)
    }
  },

  /**
   * 加载订单统计
   */
  async loadOrderStats() {
    if (!auth.isLoggedIn()) return
    
    try {
      const result = await request.get('/orders/stats')
      
      if (result.code === 200) {
        this.setData({
          orderStats: result.data || {
            total: 0,
            pending_payment: 0,
            pending_shipment: 0,
            pending_receipt: 0,
            completed: 0,
            cancelled: 0
          }
        })
      }
    } catch (error) {
      console.error('加载订单统计失败:', error)
    }
  },

  /**
   * 用户登录
   */
  async onLogin() {
    try {
      showLoading('登录中...')
      const userInfo = await auth.login()
      this.setData({ userInfo })
      await this.loadOrderStats()
      showToast('登录成功', 'success')
    } catch (error) {
      console.error('登录失败:', error)
      showToast('登录失败', 'error')
    } finally {
      hideLoading()
    }
  },

  /**
   * 编辑个人资料
   */
  onEditProfile() {
    // 这里可以跳转到编辑资料页面
    showToast('功能开发中', 'none')
  },

  /**
   * 查看所有订单
   */
  onViewAllOrders() {
    navigation.navigateTo('/pages/order-list/order-list')
  },

  /**
   * 查看指定状态订单
   */
  onViewOrders(e: any) {
    const { status } = e.currentTarget.dataset
    navigation.navigateTo('/pages/order-list/order-list', { status })
  },

  /**
   * 查看收货地址
   */
  onViewAddresses() {
    if (!auth.isLoggedIn()) {
      showToast('请先登录', 'none')
      return
    }
    navigation.navigateTo('/pages/address-list/address-list')
  },

  /**
   * 查看优惠券
   */
  onViewCoupons() {
    showToast('功能开发中', 'none')
  },

  /**
   * 联系客服
   */
  onContactService() {
    wx.showModal({
      title: '联系客服',
      content: '客服电话：400-123-4567\n工作时间：9:00-18:00',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  /**
   * 关于我们
   */
  onAboutUs() {
    wx.showModal({
      title: '关于我们',
      content: '莓好时光 - 专注新鲜草莓\n\n我们致力于为用户提供最新鲜、最优质的草莓产品，让每一颗草莓都充满阳光的味道。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  /**
   * 退出登录
   */
  onLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          auth.logout()
          this.setData({ 
            userInfo: null,
            orderStats: {
              total: 0,
              pending_payment: 0,
              pending_shipment: 0,
              pending_receipt: 0,
              completed: 0,
              cancelled: 0
            }
          })
          showToast('已退出登录', 'success')
        }
      }
    })
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    return {
      title: '莓好时光 - 新鲜草莓，品质保证',
      path: '/pages/index/index',
      imageUrl: 'https://via.placeholder.com/500x400/ff6b6b/ffffff?text=莓好时光'
    }
  }
})

