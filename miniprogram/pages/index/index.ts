/**
 * 草莓电商小程序首页
 * 展示轮播图、分类导航、商品推荐等
 */

import { request, showToast, showLoading, hideLoading, navigation, auth } from '../../utils/util'

interface BannerItem {
  id: number
  image: string
  title: string
  link?: string
}

interface CategoryItem {
  id: number
  name: string
  image: string
}

interface ProductItem {
  id: number
  name: string
  price: number
  original_price?: number
  main_image: string
  sales_count: number
  is_hot: boolean
  is_new: boolean
}

Page({
  data: {
    // 轮播图数据
    banners: [] as BannerItem[],
    currentBanner: 0,
    
    // 分类导航数据
    categories: [] as CategoryItem[],
    
    // 热门商品
    hotProducts: [] as ProductItem[],
    
    // 新品推荐
    newProducts: [] as ProductItem[],
    
    // 推荐商品
    recommendedProducts: [] as ProductItem[],
    
    // 加载状态
    loading: true,
    
    // 用户信息
    userInfo: null as any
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
    this.checkLoginStatus()
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadData().finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 初始化页面
   */
  async initPage() {
    try {
      showLoading('加载中...')
      await this.loadData()
      this.checkLoginStatus()
    } catch (error) {
      console.error('页面初始化失败:', error)
      showToast('页面加载失败', 'error')
    } finally {
      hideLoading()
      this.setData({ loading: false })
    }
  },

  /**
   * 加载页面数据
   */
  async loadData() {
    try {
      // 并行加载所有数据
      const [banners, categories, hotProducts, newProducts, recommendedProducts] = await Promise.all([
        this.loadBanners(),
        this.loadCategories(),
        this.loadHotProducts(),
        this.loadNewProducts(),
        this.loadRecommendedProducts()
      ])

      this.setData({
        banners,
        categories,
        hotProducts,
        newProducts,
        recommendedProducts
      })
    } catch (error) {
      console.error('加载数据失败:', error)
      throw error
    }
  },

  /**
   * 加载轮播图数据
   */
  async loadBanners(): Promise<BannerItem[]> {
    try {
      // 这里应该调用后端API获取轮播图数据
      // 暂时使用模拟数据
      return [
        {
          id: 1,
          image: 'https://via.placeholder.com/750x300/ff6b6b/ffffff?text=新鲜草莓',
          title: '新鲜草莓上市'
        },
        {
          id: 2,
          image: 'https://via.placeholder.com/750x300/4ecdc4/ffffff?text=限时特惠',
          title: '限时特惠活动'
        },
        {
          id: 3,
          image: 'https://via.placeholder.com/750x300/45b7d1/ffffff?text=品质保证',
          title: '品质保证'
        }
      ]
    } catch (error) {
      console.error('加载轮播图失败:', error)
      return []
    }
  },

  /**
   * 加载分类数据
   */
  async loadCategories(): Promise<CategoryItem[]> {
    try {
      const result = await request.get('/categories')
      return result.data || []
    } catch (error) {
      console.error('加载分类失败:', error)
      // 返回默认分类
      return [
        { id: 1, name: '当季热卖', image: 'https://via.placeholder.com/100x100/ff6b6b/ffffff?text=热卖' },
        { id: 2, name: '新品上市', image: 'https://via.placeholder.com/100x100/4ecdc4/ffffff?text=新品' },
        { id: 3, name: '礼品包装', image: 'https://via.placeholder.com/100x100/45b7d1/ffffff?text=礼品' },
        { id: 4, name: '有机认证', image: 'https://via.placeholder.com/100x100/96ceb4/ffffff?text=有机' }
      ]
    }
  },

  /**
   * 加载热门商品
   */
  async loadHotProducts(): Promise<ProductItem[]> {
    try {
      const result = await request.get('/products/hot', { limit: 6 })
      return result.data || []
    } catch (error) {
      console.error('加载热门商品失败:', error)
      return []
    }
  },

  /**
   * 加载新品推荐
   */
  async loadNewProducts(): Promise<ProductItem[]> {
    try {
      const result = await request.get('/products/new', { limit: 6 })
      return result.data || []
    } catch (error) {
      console.error('加载新品推荐失败:', error)
      return []
    }
  },

  /**
   * 加载推荐商品
   */
  async loadRecommendedProducts(): Promise<ProductItem[]> {
    try {
      const result = await request.get('/products/recommended', { limit: 8 })
      return result.data || []
    } catch (error) {
      console.error('加载推荐商品失败:', error)
      return []
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const userInfo = auth.getUserInfo()
    this.setData({ userInfo })
  },

  /**
   * 轮播图切换事件
   */
  onBannerChange(e: any) {
    this.setData({
      currentBanner: e.detail.current
    })
  },

  /**
   * 轮播图点击事件
   */
  onBannerTap(e: any) {
    const { index } = e.currentTarget.dataset
    const banner = this.data.banners[index]
    
    if (banner.link) {
      // 处理轮播图跳转逻辑
      console.log('轮播图跳转:', banner.link)
    }
  },

  /**
   * 分类点击事件
   */
  onCategoryTap(e: any) {
    const { id } = e.currentTarget.dataset
    navigation.navigateTo('/pages/category/category', { categoryId: id })
  },

  /**
   * 商品点击事件
   */
  onProductTap(e: any) {
    const { id } = e.currentTarget.dataset
    navigation.navigateTo('/pages/product-detail/product-detail', { productId: id })
  },

  /**
   * 搜索框点击事件
   */
  onSearchTap() {
    navigation.navigateTo('/pages/search/search')
  },

  /**
   * 查看更多热门商品
   */
  onViewMoreHot() {
    navigation.navigateTo('/pages/category/category', { type: 'hot' })
  },

  /**
   * 查看更多新品
   */
  onViewMoreNew() {
    navigation.navigateTo('/pages/category/category', { type: 'new' })
  },

  /**
   * 查看更多推荐商品
   */
  onViewMoreRecommended() {
    navigation.navigateTo('/pages/category/category', { type: 'recommended' })
  },

  /**
   * 用户登录
   */
  async onLogin() {
    try {
      showLoading('登录中...')
      const userInfo = await auth.login()
      this.setData({ userInfo })
      showToast('登录成功', 'success')
    } catch (error) {
      console.error('登录失败:', error)
      showToast('登录失败', 'error')
    } finally {
      hideLoading()
    }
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
