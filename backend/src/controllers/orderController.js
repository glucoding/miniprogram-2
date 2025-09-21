/**
 * 订单控制器
 * 处理订单相关的HTTP请求
 */

const orderService = require('../services/orderService');

class OrderController {
  /**
   * 创建订单
   * POST /api/orders
   */
  async createOrder(ctx) {
    try {
      const userId = ctx.state.user.id;
      const { addressId, message, cartIds } = ctx.request.body;

      // 验证必要参数
      if (!addressId) {
        return ctx.error('请选择收货地址', 400);
      }

      if (!cartIds || !Array.isArray(cartIds) || cartIds.length === 0) {
        return ctx.error('请选择要购买的商品', 400);
      }

      const orderData = {
        addressId,
        message,
        cartIds
      };

      const order = await orderService.createOrder(userId, orderData);
      
      ctx.success(order, '订单创建成功');
    } catch (error) {
      console.error('❌ 创建订单失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取用户订单列表
   * GET /api/orders
   */
  async getUserOrders(ctx) {
    try {
      const userId = ctx.state.user.id;
      const {
        page = 1,
        pageSize = 10,
        status
      } = ctx.query;

      const options = {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        status: status ? parseInt(status) : undefined
      };

      const result = await orderService.getUserOrders(userId, options);
      
      ctx.pagination(result.orders, result.pagination, '获取订单列表成功');
    } catch (error) {
      console.error('❌ 获取订单列表失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取订单详情
   * GET /api/orders/:id
   */
  async getOrderById(ctx) {
    try {
      const userId = ctx.state.user.id;
      const orderId = parseInt(ctx.params.id);

      if (isNaN(orderId)) {
        return ctx.error('订单ID格式错误', 400);
      }

      const order = await orderService.getOrderById(orderId, userId);
      
      ctx.success(order, '获取订单详情成功');
    } catch (error) {
      console.error('❌ 获取订单详情失败:', error.message);
      
      if (error.message === '订单不存在') {
        ctx.error(error.message, 404);
      } else {
        ctx.error(error.message, 500);
      }
    }
  }

  /**
   * 取消订单
   * PUT /api/orders/:id/cancel
   */
  async cancelOrder(ctx) {
    try {
      const userId = ctx.state.user.id;
      const orderId = parseInt(ctx.params.id);

      if (isNaN(orderId)) {
        return ctx.error('订单ID格式错误', 400);
      }

      await orderService.cancelOrder(orderId, userId);
      
      ctx.success(null, '订单已取消');
    } catch (error) {
      console.error('❌ 取消订单失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 确认收货
   * PUT /api/orders/:id/confirm
   */
  async confirmReceipt(ctx) {
    try {
      const userId = ctx.state.user.id;
      const orderId = parseInt(ctx.params.id);

      if (isNaN(orderId)) {
        return ctx.error('订单ID格式错误', 400);
      }

      await orderService.confirmReceipt(orderId, userId);
      
      ctx.success(null, '确认收货成功');
    } catch (error) {
      console.error('❌ 确认收货失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取订单统计信息
   * GET /api/orders/stats
   */
  async getOrderStats(ctx) {
    try {
      const userId = ctx.state.user.id;
      
      const stats = await orderService.getOrderStats(userId);
      
      ctx.success(stats, '获取订单统计信息成功');
    } catch (error) {
      console.error('❌ 获取订单统计信息失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 更新订单物流信息（管理员功能）
   * PUT /api/orders/:id/shipping
   */
  async updateShippingInfo(ctx) {
    try {
      const orderId = parseInt(ctx.params.id);
      const { expressCompany, expressNo } = ctx.request.body;

      if (isNaN(orderId)) {
        return ctx.error('订单ID格式错误', 400);
      }

      if (!expressCompany || !expressNo) {
        return ctx.error('快递公司和快递单号不能为空', 400);
      }

      const updateData = {
        express_company: expressCompany,
        express_no: expressNo,
        shipped_at: new Date()
      };

      await orderService.updateOrderStatus(orderId, 2, updateData); // 更新为待发货状态
      
      ctx.success(null, '物流信息更新成功');
    } catch (error) {
      console.error('❌ 更新物流信息失败:', error.message);
      ctx.error(error.message, 500);
    }
  }
}

module.exports = new OrderController();

