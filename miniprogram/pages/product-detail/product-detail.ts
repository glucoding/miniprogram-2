// product-detail.ts
Page({
  data: {
    productId: '',
    loading: true
  },

  onLoad(options: any) {
    const { productId } = options
    this.setData({ productId })
    // 模拟加载
    setTimeout(() => {
      this.setData({ loading: false })
    }, 1000)
  }
})

