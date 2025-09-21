/**
 * 支付服务
 * 使用微信支付API v3处理支付相关的业务逻辑
 */

const WechatPay = require('wechatpay-node-v3');
const fs = require('fs');
const { Order, sequelize } = require('../models');
require('dotenv').config();

class PaymentService {
  constructor() {
    // 微信支付API v3配置
    this.config = {
      appid: process.env.WECHAT_APPID,
      mchid: process.env.WECHAT_MCHID,
      privateKey: fs.readFileSync(process.env.WECHAT_PRIVATE_KEY_PATH), // 商户API证书私钥
      serial_no: process.env.WECHAT_CERT_SERIAL_NO, // 商户API证书序列号
      notify_url: process.env.WECHAT_NOTIFY_URL, // 支付回调地址
    };
    
    try {
      this.api = new WechatPay(this.config);
      console.log('✅ 微信支付API v3初始化成功');
    } catch (error) {
      console.error('❌ 微信支付初始化失败:', error);
      throw new Error('微信支付配置错误');
    }
  }

  /**
   * 创建微信支付订单 (JSAPI支付)
   * @param {number} orderId - 订单ID
   * @param {string} openid - 用户openid
   * @returns {Promise<Object>} 支付参数
   */
  async createPayment(orderId, openid) {
    const transaction = await sequelize.transaction();
    
    try {
      // 获取订单信息
      const order = await Order.findByPk(orderId, { transaction });
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      if (order.status !== 1) {
        throw new Error('订单状态异常，无法支付');
      }

      console.log('🔍 发起微信支付API v3统一下单请求:', order.order_no);

      // 构建JSAPI支付参数
      const params = {
        appid: this.config.appid,
        mchid: this.config.mchid,
        description: `草莓电商-${order.order_no}`,
        out_trade_no: order.order_no,
        notify_url: this.config.notify_url,
        amount: {
          total: Math.round(order.total_price * 100), // 转换为分
          currency: 'CNY'
        },
        payer: {
          openid: openid
        }
      };

      // 调用微信支付API v3统一下单
      const result = await this.api.transactions_jsapi(params);

      if (!result.prepay_id) {
        throw new Error('获取预支付交易会话标识失败');
      }

      // 生成小程序支付参数
      const paymentParams = await this.generatePaymentParams(result.prepay_id);

      await transaction.commit();
      
      console.log(`✅ 微信支付订单创建成功，订单号：${order.order_no}`);
      
      return paymentParams;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 创建微信支付订单失败:', error.message);
      throw error;
    }
  }

  /**
   * 处理微信支付回调通知 (API v3)
   * @param {Object} headers - 请求头
   * @param {Object} body - 请求体
   * @returns {Promise<Object>} 处理结果
   */
  async handlePaymentNotify(headers, body) {
    const transaction = await sequelize.transaction();
    
    try {
      console.log('🔍 收到微信支付API v3回调通知');

      // 验证签名
      const isValid = this.api.verifySignature(
        headers['wechatpay-signature'],
        headers['wechatpay-timestamp'],
        headers['wechatpay-nonce'],
        JSON.stringify(body),
        headers['wechatpay-serial']
      );

      if (!isValid) {
        throw new Error('签名验证失败');
      }

      // 解密资源数据
      const decryptedData = this.api.decryptResource(body.resource);
      
      console.log('🔍 解密后的支付通知数据:', decryptedData.out_trade_no);

      // 检查支付结果
      if (decryptedData.trade_state !== 'SUCCESS') {
        throw new Error(`支付失败: ${decryptedData.trade_state}`);
      }

      // 查找订单
      const order = await Order.findOne({
        where: { order_no: decryptedData.out_trade_no },
        transaction
      });

      if (!order) {
        throw new Error('订单不存在');
      }

      // 检查订单状态
      if (order.status !== 1) {
        console.log(`⚠️ 订单${order.order_no}状态异常，当前状态：${order.status}`);
        return { success: true, message: '订单状态异常' };
      }

      // 更新订单状态
      await order.update({
        status: 2, // 待发货
        transaction_id: decryptedData.transaction_id,
        paid_at: new Date()
      }, { transaction });

      // 扣减库存
      const { OrderItem, Product } = require('../models');
      const orderItems = await OrderItem.findAll({
        where: { order_id: order.id },
        transaction
      });

      for (const item of orderItems) {
        await Product.decrement('stock', {
          by: item.quantity,
          where: { id: item.product_id },
          transaction
        });
      }

      await transaction.commit();
      
      console.log(`✅ 微信支付回调处理成功，订单号：${order.order_no}`);
      
      return { success: true, message: '支付成功' };
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 处理微信支付回调失败:', error.message);
      throw error;
    }
  }

  /**
   * 查询支付结果
   * @param {string} orderNo - 订单号
   * @returns {Promise<Object>} 查询结果
   */
  async queryPaymentResult(orderNo) {
    try {
      const order = await Order.findOne({
        where: { order_no: orderNo }
      });

      if (!order) {
        throw new Error('订单不存在');
      }

      return {
        orderNo: order.order_no,
        status: order.status,
        paidAt: order.paid_at,
        transactionId: order.transaction_id
      };
    } catch (error) {
      console.error('❌ 查询支付结果失败:', error.message);
      throw error;
    }
  }

  /**
   * 生成小程序支付参数
   * @param {string} prepayId - 预支付交易会话标识
   * @returns {Promise<Object>} 支付参数
   */
  async generatePaymentParams(prepayId) {
    try {
      const timeStamp = Math.floor(Date.now() / 1000).toString();
      const nonceStr = this.generateNonceStr();
      const packageStr = `prepay_id=${prepayId}`;

      const params = {
        appId: this.config.appid,
        timeStamp: timeStamp,
        nonceStr: nonceStr,
        package: packageStr,
        signType: 'RSA'
      };

      // 使用API v3的签名方式
      const signString = `${params.appId}\n${params.timeStamp}\n${params.nonceStr}\n${params.package}\n`;
      const paySign = this.api.sign(signString);

      return {
        timeStamp: params.timeStamp,
        nonceStr: params.nonceStr,
        package: params.package,
        signType: params.signType,
        paySign: paySign
      };
    } catch (error) {
      console.error('❌ 生成支付参数失败:', error.message);
      throw error;
    }
  }

  /**
   * 申请退款
   * @param {string} orderNo - 订单号
   * @param {number} refundAmount - 退款金额（分）
   * @param {string} reason - 退款原因
   * @returns {Promise<Object>} 退款结果
   */
  async refund(orderNo, refundAmount, reason = '用户申请退款') {
    try {
      const order = await Order.findOne({
        where: { order_no: orderNo }
      });

      if (!order) {
        throw new Error('订单不存在');
      }

      if (!order.transaction_id) {
        throw new Error('订单未支付，无法退款');
      }

      const refundParams = {
        out_trade_no: orderNo,
        out_refund_no: `RF${Date.now()}${Math.floor(Math.random() * 1000)}`,
        reason: reason,
        amount: {
          refund: refundAmount,
          total: Math.round(order.total_price * 100),
          currency: 'CNY'
        }
      };

      const result = await this.api.refund(refundParams);
      
      console.log(`✅ 退款申请成功，订单号：${orderNo}`);
      
      return result;
    } catch (error) {
      console.error('❌ 申请退款失败:', error.message);
      throw error;
    }
  }

  /**
   * 生成随机字符串
   * @param {number} length - 长度
   * @returns {string} 随机字符串
   */
  generateNonceStr(length = 32) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * 生成回调响应
   * @param {boolean} success - 是否成功
   * @param {string} message - 消息
   * @returns {Object} 响应对象
   */
  generateNotifyResponse(success, message) {
    return {
      code: success ? 'SUCCESS' : 'FAIL',
      message: message
    };
  }
}

module.exports = new PaymentService();