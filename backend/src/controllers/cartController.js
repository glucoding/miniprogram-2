/**
 * 购物车控制器
 * 处理购物车相关的HTTP请求
 */

const cartService = require('../services/cartService');

class CartController {
  /**
   * 获取购物车
   * GET /api/cart
   */
  async getCart(ctx) {
    try {
      const userId = ctx.state.user.id;
      
      const cartData = await cartService.getCart(userId);
      
      ctx.success(cartData, '获取购物车成功');
    } catch (error) {
      console.error('❌ 获取购物车失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 添加商品到购物车
   * POST /api/cart
   */
  async addToCart(ctx) {
    try {
      const userId = ctx.state.user.id;
      const { productId, quantity = 1 } = ctx.request.body;

      // 验证参数
      if (!productId) {
        return ctx.error('商品ID不能为空', 400);
      }

      if (quantity <= 0) {
        return ctx.error('商品数量必须大于0', 400);
      }

      const result = await cartService.addToCart(userId, productId, quantity);
      
      ctx.success(result, result.message);
    } catch (error) {
      console.error('❌ 添加商品到购物车失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 更新购物车商品数量
   * PUT /api/cart/:id
   */
  async updateCartItem(ctx) {
    try {
      const userId = ctx.state.user.id;
      const cartId = parseInt(ctx.params.id);
      const { quantity } = ctx.request.body;

      if (isNaN(cartId)) {
        return ctx.error('购物车项ID格式错误', 400);
      }

      if (!quantity || quantity <= 0) {
        return ctx.error('商品数量必须大于0', 400);
      }

      const result = await cartService.updateCartItem(userId, cartId, quantity);
      
      ctx.success(result, result.message);
    } catch (error) {
      console.error('❌ 更新购物车商品数量失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 删除购物车商品
   * DELETE /api/cart/:id
   */
  async removeFromCart(ctx) {
    try {
      const userId = ctx.state.user.id;
      const cartId = parseInt(ctx.params.id);

      if (isNaN(cartId)) {
        return ctx.error('购物车项ID格式错误', 400);
      }

      await cartService.removeFromCart(userId, cartId);
      
      ctx.success(null, '商品已从购物车删除');
    } catch (error) {
      console.error('❌ 删除购物车商品失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 批量删除购物车商品
   * DELETE /api/cart/batch
   */
  async batchRemoveFromCart(ctx) {
    try {
      const userId = ctx.state.user.id;
      const { cartIds } = ctx.request.body;

      if (!cartIds || !Array.isArray(cartIds) || cartIds.length === 0) {
        return ctx.error('请选择要删除的商品', 400);
      }

      await cartService.batchRemoveFromCart(userId, cartIds);
      
      ctx.success(null, '商品已批量删除');
    } catch (error) {
      console.error('❌ 批量删除购物车商品失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 切换购物车商品选中状态
   * PUT /api/cart/:id/select
   */
  async toggleCartItemSelection(ctx) {
    try {
      const userId = ctx.state.user.id;
      const cartId = parseInt(ctx.params.id);
      const { selected } = ctx.request.body;

      if (isNaN(cartId)) {
        return ctx.error('购物车项ID格式错误', 400);
      }

      if (typeof selected !== 'boolean') {
        return ctx.error('选中状态参数错误', 400);
      }

      const result = await cartService.toggleCartItemSelection(userId, cartId, selected);
      
      ctx.success(result, result.message);
    } catch (error) {
      console.error('❌ 切换购物车商品选中状态失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 全选/取消全选购物车商品
   * PUT /api/cart/select-all
   */
  async toggleAllCartItems(ctx) {
    try {
      const userId = ctx.state.user.id;
      const { selected } = ctx.request.body;

      if (typeof selected !== 'boolean') {
        return ctx.error('选中状态参数错误', 400);
      }

      await cartService.toggleAllCartItems(userId, selected);
      
      ctx.success(null, selected ? '已全选' : '已取消全选');
    } catch (error) {
      console.error('❌ 切换购物车全选状态失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 清空购物车
   * DELETE /api/cart/clear
   */
  async clearCart(ctx) {
    try {
      const userId = ctx.state.user.id;
      
      await cartService.clearCart(userId);
      
      ctx.success(null, '购物车已清空');
    } catch (error) {
      console.error('❌ 清空购物车失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取购物车统计信息
   * GET /api/cart/stats
   */
  async getCartStats(ctx) {
    try {
      const userId = ctx.state.user.id;
      
      const stats = await cartService.getCartStats(userId);
      
      ctx.success(stats, '获取购物车统计信息成功');
    } catch (error) {
      console.error('❌ 获取购物车统计信息失败:', error.message);
      ctx.error(error.message, 500);
    }
  }
}

module.exports = new CartController();

