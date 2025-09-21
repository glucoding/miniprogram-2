/**
 * 商品分类页面
 * 展示商品分类和对应商品列表
 */

import { request, showToast, showLoading, hideLoading, navigation } from '../../utils/util'

interface Category {
  id: number
  name: string
  image?: string
  parent_id: number
}

interface Product {
  id: number
  name: string
  price: number
  original_price?: number
  main_image: string
  sales_count: number
  is_hot: boolean
  is_new: boolean
  category_id: number
}

Page({
  data: {
    // 分类数据
    categories: [] as Category[],
    currentCategoryId: 0,
    
    // 商品数据
    products: [] as Product[],
    
    // 分页参数
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,
    
    // 搜索关键词
    keyword: '',
    
    // 排序方式
    sortBy: 'created_at',
    sortOrder: 'DESC'
  },

  /**
   * 页面加载
   */
  onLoad(options: any) {
    const { categoryId, type } = options
    
    if (categoryId) {
      this.setData({ currentCategoryId: parseInt(categoryId) })
    }
    
    if (type) {
      this.handleSpecialType(type)
    }
    
    this.initPage()
  },

  /**
   * 页面显示
   */
  onShow() {
    // 刷新数据
    this.loadCategories()
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.refreshData().finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 初始化页面
   */
  async initPage() {
    try {
      showLoading('加载中...')
      await this.loadCategories()
      await this.loadProducts()
    } catch (error) {
      console.error('页面初始化失败:', error)
      showToast('页面加载失败', 'error')
    } finally {
      hideLoading()
    }
  },

  /**
   * 处理特殊类型（热门、新品、推荐）
   */
  handleSpecialType(type: string) {
    let sortBy = 'created_at'
    let sortOrder = 'DESC'
    
    switch (type) {
      case 'hot':
        sortBy = 'sales_count'
        sortOrder = 'DESC'
        break
      case 'new':
        sortBy = 'created_at'
        sortOrder = 'DESC'
        break
      case 'recommended':
        sortBy = 'sales_count'
        sortOrder = 'DESC'
        break
    }
    
    this.setData({ sortBy, sortOrder })
  },

  /**
   * 加载分类数据
   */
  async loadCategories() {
    try {
      const result = await request.get('/categories')
      
      if (result.code === 200) {
        const categories = result.data || []
        
        // 如果没有选中分类，默认选中第一个
        if (categories.length > 0 && this.data.currentCategoryId === 0) {
          this.setData({ 
            categories,
            currentCategoryId: categories[0].id 
          })
        } else {
          this.setData({ categories })
        }
      }
    } catch (error) {
      console.error('加载分类失败:', error)
      // 使用默认分类
      this.setData({
        categories: [
          { id: 1, name: '新鲜草莓', parent_id: 0 },
          { id: 2, name: '有机草莓', parent_id: 0 },
          { id: 3, name: '礼品包装', parent_id: 0 },
          { id: 4, name: '当季热卖', parent_id: 0 },
          { id: 5, name: '新品上市', parent_id: 0 }
        ],
        currentCategoryId: 1
      })
    }
  },

  /**
   * 加载商品数据
   */
  async loadProducts() {
    if (this.data.loading) return
    
    try {
      this.setData({ loading: true })
      
      const params = {
        page: this.data.page,
        pageSize: this.data.pageSize,
        categoryId: this.data.currentCategoryId,
        keyword: this.data.keyword,
        sortBy: this.data.sortBy,
        sortOrder: this.data.sortOrder
      }
      
      const result = await request.get('/products', params)
      
      if (result.code === 200) {
        const { list, pagination } = result.data
        
        if (this.data.page === 1) {
          // 第一页，直接设置数据
          this.setData({
            products: list || [],
            hasMore: pagination.page < pagination.totalPages
          })
        } else {
          // 后续页，追加数据
          this.setData({
            products: [...this.data.products, ...(list || [])],
            hasMore: pagination.page < pagination.totalPages
          })
        }
      }
    } catch (error) {
      console.error('加载商品失败:', error)
      showToast('加载商品失败', 'error')
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 刷新数据
   */
  async refreshData() {
    this.setData({
      page: 1,
      products: [],
      hasMore: true
    })
    await this.loadProducts()
  },

  /**
   * 分类点击事件
   */
  onCategoryTap(e: any) {
    const { id } = e.currentTarget.dataset
    
    if (id === this.data.currentCategoryId) return
    
    this.setData({ 
      currentCategoryId: id,
      page: 1,
      products: [],
      hasMore: true
    })
    
    this.loadProducts()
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
   * 加载更多
   */
  onLoadMore() {
    if (!this.data.hasMore || this.data.loading) return
    
    this.setData({
      page: this.data.page + 1
    })
    
    this.loadProducts()
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    return {
      title: '莓好时光 - 商品分类',
      path: '/pages/category/category',
      imageUrl: 'https://via.placeholder.com/500x400/ff6b6b/ffffff?text=商品分类'
    }
  }
})

