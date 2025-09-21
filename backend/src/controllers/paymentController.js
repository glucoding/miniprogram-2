/**
 * 支付控制器
 * 处理支付相关的HTTP请求
 */

const paymentService = require('../services/paymentService');

class PaymentController {
  /**
   * 创建支付订单
   * POST /api/payment/create
   */
  async createPayment(ctx) {
    try {
      const userId = ctx.state.user.id;
      const { orderId } = ctx.request.body;

      if (!orderId) {
        return ctx.error('订单ID不能为空', 400);
      }

      // 获取用户openid
      const openid = ctx.state.user.openid;

      const paymentParams = await paymentService.createPayment(orderId, openid);
      
      ctx.success(paymentParams, '支付参数生成成功');
    } catch (error) {
      console.error('❌ 创建支付订单失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 处理微信支付回调通知 (API v3)
   * POST /api/payment/notify
   */
  async handlePaymentNotify(ctx) {
    try {
      const headers = ctx.headers;
      const body = ctx.request.body;
      
      const result = await paymentService.handlePaymentNotify(headers, body);
      
      // 返回微信API v3要求的JSON格式响应
      const response = paymentService.generateNotifyResponse(result.success, result.message);
      
      ctx.type = 'application/json';
      ctx.body = response;
    } catch (error) {
      console.error('❌ 处理支付回调失败:', error.message);
      
      const response = paymentService.generateNotifyResponse(false, error.message);
      ctx.type = 'application/json';
      ctx.body = response;
    }
  }

  /**
   * 查询支付结果
   * GET /api/payment/result/:orderNo
   */
  async queryPaymentResult(ctx) {
    try {
      const { orderNo } = ctx.params;

      if (!orderNo) {
        return ctx.error('订单号不能为空', 400);
      }

      const result = await paymentService.queryPaymentResult(orderNo);
      
      ctx.success(result, '查询支付结果成功');
    } catch (error) {
      console.error('❌ 查询支付结果失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 支付成功页面回调
   * GET /api/payment/success
   */
  async paymentSuccess(ctx) {
    try {
      const { orderNo } = ctx.query;

      if (!orderNo) {
        return ctx.error('订单号不能为空', 400);
      }

      const result = await paymentService.queryPaymentResult(orderNo);
      
      ctx.success(result, '支付成功');
    } catch (error) {
      console.error('❌ 支付成功回调失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 申请退款
   * POST /api/payment/refund
   */
  async refund(ctx) {
    try {
      const userId = ctx.state.user.id;
      const { orderNo, refundAmount, reason } = ctx.request.body;

      if (!orderNo || !refundAmount) {
        return ctx.error('订单号和退款金额不能为空', 400);
      }

      // 验证退款金额（转换为分）
      const refundAmountInCents = Math.round(refundAmount * 100);
      if (refundAmountInCents <= 0) {
        return ctx.error('退款金额必须大于0', 400);
      }

      const result = await paymentService.refund(orderNo, refundAmountInCents, reason);
      
      ctx.success(result, '退款申请成功');
    } catch (error) {
      console.error('❌ 申请退款失败:', error.message);
      ctx.error(error.message, 500);
    }
  }
}

module.exports = new PaymentController();
