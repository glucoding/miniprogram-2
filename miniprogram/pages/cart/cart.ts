/**
 * 购物车页面
 * 管理用户购物车商品
 */

import { request, showToast, showLoading, hideLoading, navigation, auth } from '../../utils/util'

interface CartItem {
  id: number
  user_id: number
  product_id: number
  quantity: number
  selected: boolean
  product: {
    id: number
    name: string
    price: number
    original_price?: number
    main_image: string
    stock: number
  }
}

Page({
  data: {
    // 购物车商品列表
    cartItems: [] as CartItem[],
    
    // 统计信息
    totalPrice: 0,
    selectedCount: 0,
    allSelected: false,
    
    // 加载状态
    loading: false
  },

  /**
   * 页面加载
   */
  onLoad() {
    this.checkLoginAndLoadCart()
  },

  /**
   * 页面显示
   */
  onShow() {
    this.loadCartData()
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadCartData().finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 检查登录状态并加载购物车
   */
  checkLoginAndLoadCart() {
    if (!auth.isLoggedIn()) {
      showToast('请先登录', 'none')
      setTimeout(() => {
        navigation.switchTab('/pages/profile/profile')
      }, 1500)
      return
    }
    
    this.loadCartData()
  },

  /**
   * 加载购物车数据
   */
  async loadCartData() {
    if (!auth.isLoggedIn()) return
    
    try {
      this.setData({ loading: true })
      
      const result = await request.get('/cart')
      
      if (result.code === 200) {
        const cartData = result.data
        this.setData({
          cartItems: cartData.items || [],
          totalPrice: cartData.totalPrice || 0,
          selectedCount: cartData.totalCount || 0
        })
        
        this.updateSelectAllStatus()
      }
    } catch (error) {
      console.error('加载购物车失败:', error)
      showToast('加载购物车失败', 'error')
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 更新全选状态
   */
  updateSelectAllStatus() {
    const { cartItems } = this.data
    const selectedItems = cartItems.filter(item => item.selected)
    const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length
    
    this.setData({ allSelected })
  },

  /**
   * 计算总价和选中数量
   */
  calculateTotal() {
    const { cartItems } = this.data
    let totalPrice = 0
    let selectedCount = 0
    
    cartItems.forEach(item => {
      if (item.selected) {
        totalPrice += item.product.price * item.quantity
        selectedCount += item.quantity
      }
    })
    
    this.setData({
      totalPrice: parseFloat(totalPrice.toFixed(2)),
      selectedCount
    })
    
    this.updateSelectAllStatus()
  },

  /**
   * 切换商品选中状态
   */
  async onToggleSelect(e: any) {
    const { id } = e.currentTarget.dataset
    
    try {
      const cartItem = this.data.cartItems.find(item => item.id === id)
      if (!cartItem) return
      
      const newSelected = !cartItem.selected
      
      const result = await request.put(`/cart/${id}/select`, { selected: newSelected })
      
      if (result.code === 200) {
        // 更新本地数据
        const cartItems = this.data.cartItems.map(item => 
          item.id === id ? { ...item, selected: newSelected } : item
        )
        
        this.setData({ cartItems })
        this.calculateTotal()
      }
    } catch (error) {
      console.error('切换选中状态失败:', error)
      showToast('操作失败', 'error')
    }
  },

  /**
   * 全选/取消全选
   */
  async onToggleSelectAll() {
    try {
      const newSelected = !this.data.allSelected
      
      const result = await request.put('/cart/select-all', { selected: newSelected })
      
      if (result.code === 200) {
        const cartItems = this.data.cartItems.map(item => ({
          ...item,
          selected: newSelected
        }))
        
        this.setData({ cartItems })
        this.calculateTotal()
      }
    } catch (error) {
      console.error('全选操作失败:', error)
      showToast('操作失败', 'error')
    }
  },

  /**
   * 增加商品数量
   */
  async onIncreaseQuantity(e: any) {
    const { id } = e.currentTarget.dataset
    
    try {
      const cartItem = this.data.cartItems.find(item => item.id === id)
      if (!cartItem) return
      
      if (cartItem.quantity >= cartItem.product.stock) {
        showToast('库存不足', 'none')
        return
      }
      
      const newQuantity = cartItem.quantity + 1
      
      const result = await request.put(`/cart/${id}`, { quantity: newQuantity })
      
      if (result.code === 200) {
        const cartItems = this.data.cartItems.map(item => 
          item.id === id ? { ...item, quantity: newQuantity } : item
        )
        
        this.setData({ cartItems })
        this.calculateTotal()
      }
    } catch (error) {
      console.error('增加数量失败:', error)
      showToast('操作失败', 'error')
    }
  },

  /**
   * 减少商品数量
   */
  async onDecreaseQuantity(e: any) {
    const { id } = e.currentTarget.dataset
    
    try {
      const cartItem = this.data.cartItems.find(item => item.id === id)
      if (!cartItem) return
      
      if (cartItem.quantity <= 1) {
        // 数量为1时，删除商品
        this.onDeleteItem(e)
        return
      }
      
      const newQuantity = cartItem.quantity - 1
      
      const result = await request.put(`/cart/${id}`, { quantity: newQuantity })
      
      if (result.code === 200) {
        const cartItems = this.data.cartItems.map(item => 
          item.id === id ? { ...item, quantity: newQuantity } : item
        )
        
        this.setData({ cartItems })
        this.calculateTotal()
      }
    } catch (error) {
      console.error('减少数量失败:', error)
      showToast('操作失败', 'error')
    }
  },

  /**
   * 删除商品
   */
  async onDeleteItem(e: any) {
    const { id } = e.currentTarget.dataset
    
    try {
      const confirmed = await new Promise<boolean>((resolve) => {
        wx.showModal({
          title: '确认删除',
          content: '确定要删除这个商品吗？',
          success: (res) => resolve(res.confirm)
        })
      })
      
      if (!confirmed) return
      
      const result = await request.delete(`/cart/${id}`)
      
      if (result.code === 200) {
        const cartItems = this.data.cartItems.filter(item => item.id !== id)
        this.setData({ cartItems })
        this.calculateTotal()
        showToast('删除成功', 'success')
      }
    } catch (error) {
      console.error('删除商品失败:', error)
      showToast('删除失败', 'error')
    }
  },

  /**
   * 商品点击事件
   */
  onProductTap(e: any) {
    const { id } = e.currentTarget.dataset
    navigation.navigateTo('/pages/product-detail/product-detail', { productId: id })
  },

  /**
   * 去购物
   */
  onGoShopping() {
    navigation.switchTab('/pages/index/index')
  },

  /**
   * 结算
   */
  onCheckout() {
    const selectedItems = this.data.cartItems.filter(item => item.selected)
    
    if (selectedItems.length === 0) {
      showToast('请选择要结算的商品', 'none')
      return
    }
    
    // 跳转到订单确认页面
    navigation.navigateTo('/pages/order-confirm/order-confirm', {
      cartIds: selectedItems.map(item => item.id)
    })
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    return {
      title: '莓好时光 - 购物车',
      path: '/pages/cart/cart',
      imageUrl: 'https://via.placeholder.com/500x400/ff6b6b/ffffff?text=购物车'
    }
  }
})

