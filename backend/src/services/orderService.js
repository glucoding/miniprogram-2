/**
 * 订单服务
 * 处理订单相关的业务逻辑
 */

const { Order, OrderItem, Cart, Product, Address, sequelize } = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

class OrderService {
  /**
   * 创建订单
   * @param {number} userId - 用户ID
   * @param {Object} orderData - 订单数据
   * @returns {Promise<Object>} 创建的订单
   */
  async createOrder(userId, orderData) {
    const transaction = await sequelize.transaction();
    
    try {
      const { addressId, message, cartIds } = orderData;

      // 验证收货地址
      const address = await Address.findOne({
        where: {
          id: addressId,
          user_id: userId
        },
        transaction
      });

      if (!address) {
        throw new Error('收货地址不存在');
      }

      // 获取购物车商品
      const cartItems = await Cart.findAll({
        where: {
          id: {
            [Op.in]: cartIds
          },
          user_id: userId,
          selected: true
        },
        include: [
          {
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'price', 'main_image', 'stock', 'status']
          }
        ],
        transaction
      });

      if (cartItems.length === 0) {
        throw new Error('购物车中没有选中的商品');
      }

      // 验证商品状态和库存
      let totalPrice = 0;
      const orderItems = [];

      for (const cartItem of cartItems) {
        const product = cartItem.product;
        
        if (!product || product.status !== 1) {
          throw new Error(`商品"${product?.name || '未知商品'}"已下架`);
        }
        
        if (product.stock < cartItem.quantity) {
          throw new Error(`商品"${product.name}"库存不足`);
        }

        const itemPrice = product.price * cartItem.quantity;
        totalPrice += itemPrice;

        orderItems.push({
          product_id: product.id,
          product_name: product.name,
          product_image: product.main_image,
          price: product.price,
          quantity: cartItem.quantity,
          total_price: itemPrice
        });
      }

      // 生成订单号
      const orderNo = this.generateOrderNo();

      // 创建订单
      const order = await Order.create({
        order_no: orderNo,
        user_id: userId,
        total_price: totalPrice,
        status: 1, // 待付款
        address: {
          name: address.name,
          tel: address.tel,
          province: address.province,
          city: address.city,
          county: address.county,
          detail: address.detail,
          postal_code: address.postal_code
        },
        message: message || ''
      }, { transaction });

      // 创建订单商品项
      for (const item of orderItems) {
        await OrderItem.create({
          order_id: order.id,
          ...item
        }, { transaction });
      }

      // 删除购物车中的商品
      await Cart.destroy({
        where: {
          id: {
            [Op.in]: cartIds
          },
          user_id: userId
        },
        transaction
      });

      await transaction.commit();
      
      console.log(`✅ 订单创建成功，订单号：${orderNo}，用户：${userId}`);
      
      return order;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 创建订单失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取用户订单列表
   * @param {number} userId - 用户ID
   * @param {Object} options - 查询选项
   * @returns {Promise<Object>} 订单列表和分页信息
   */
  async getUserOrders(userId, options = {}) {
    try {
      const {
        page = 1,
        pageSize = 10,
        status
      } = options;

      const where = { user_id: userId };
      
      if (status !== undefined) {
        where.status = status;
      }

      const offset = (page - 1) * pageSize;

      const { count, rows } = await Order.findAndCountAll({
        where,
        include: [
          {
            model: OrderItem,
            as: 'items',
            attributes: ['id', 'product_id', 'product_name', 'product_image', 'price', 'quantity', 'total_price']
          }
        ],
        order: [['created_at', 'DESC']],
        limit: pageSize,
        offset,
        distinct: true
      });

      return {
        orders: rows,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total: count,
          totalPages: Math.ceil(count / pageSize)
        }
      };
    } catch (error) {
      console.error('❌ 获取用户订单列表失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取订单详情
   * @param {number} orderId - 订单ID
   * @param {number} userId - 用户ID
   * @returns {Promise<Object>} 订单详情
   */
  async getOrderById(orderId, userId) {
    try {
      const order = await Order.findOne({
        where: {
          id: orderId,
          user_id: userId
        },
        include: [
          {
            model: OrderItem,
            as: 'items',
            attributes: ['id', 'product_id', 'product_name', 'product_image', 'price', 'quantity', 'total_price']
          }
        ]
      });

      if (!order) {
        throw new Error('订单不存在');
      }

      return order;
    } catch (error) {
      console.error('❌ 获取订单详情失败:', error.message);
      throw error;
    }
  }

  /**
   * 更新订单状态
   * @param {number} orderId - 订单ID
   * @param {number} status - 新状态
   * @param {Object} updateData - 其他更新数据
   * @returns {Promise<Object>} 更新后的订单
   */
  async updateOrderStatus(orderId, status, updateData = {}) {
    const transaction = await sequelize.transaction();
    
    try {
      const order = await Order.findByPk(orderId, { transaction });
      
      if (!order) {
        throw new Error('订单不存在');
      }

      // 根据状态设置相应的时间字段
      const statusUpdates = { status };
      
      if (status === 2) { // 待发货
        statusUpdates.shipped_at = new Date();
      } else if (status === 3) { // 待收货
        statusUpdates.received_at = new Date();
      }

      // 合并其他更新数据
      const finalUpdates = { ...statusUpdates, ...updateData };

      await order.update(finalUpdates, { transaction });

      // 如果订单完成，更新商品销量
      if (status === 4) {
        const orderItems = await OrderItem.findAll({
          where: { order_id: orderId },
          transaction
        });

        for (const item of orderItems) {
          await Product.increment('sales_count', {
            by: item.quantity,
            where: { id: item.product_id },
            transaction
          });
        }
      }

      await transaction.commit();
      
      console.log(`✅ 订单状态更新成功，订单${orderId}，状态：${status}`);
      
      return order;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 更新订单状态失败:', error.message);
      throw error;
    }
  }

  /**
   * 取消订单
   * @param {number} orderId - 订单ID
   * @param {number} userId - 用户ID
   * @returns {Promise<boolean>} 取消结果
   */
  async cancelOrder(orderId, userId) {
    const transaction = await sequelize.transaction();
    
    try {
      const order = await Order.findOne({
        where: {
          id: orderId,
          user_id: userId,
          status: 1 // 只能取消待付款订单
        },
        transaction
      });

      if (!order) {
        throw new Error('订单不存在或无法取消');
      }

      // 恢复库存
      const orderItems = await OrderItem.findAll({
        where: { order_id: orderId },
        transaction
      });

      for (const item of orderItems) {
        await Product.increment('stock', {
          by: item.quantity,
          where: { id: item.product_id },
          transaction
        });
      }

      // 更新订单状态为已取消
      await order.update({ status: 5 }, { transaction });

      await transaction.commit();
      
      console.log(`✅ 订单取消成功，订单${orderId}，用户${userId}`);
      
      return true;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 取消订单失败:', error.message);
      throw error;
    }
  }

  /**
   * 确认收货
   * @param {number} orderId - 订单ID
   * @param {number} userId - 用户ID
   * @returns {Promise<boolean>} 确认结果
   */
  async confirmReceipt(orderId, userId) {
    try {
      const order = await Order.findOne({
        where: {
          id: orderId,
          user_id: userId,
          status: 3 // 只能确认待收货订单
        }
      });

      if (!order) {
        throw new Error('订单不存在或无法确认收货');
      }

      await this.updateOrderStatus(orderId, 4); // 更新为已完成
      
      console.log(`✅ 确认收货成功，订单${orderId}，用户${userId}`);
      
      return true;
    } catch (error) {
      console.error('❌ 确认收货失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取订单统计信息
   * @param {number} userId - 用户ID
   * @returns {Promise<Object>} 统计信息
   */
  async getOrderStats(userId) {
    try {
      const stats = await Order.findAll({
        where: { user_id: userId },
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });

      const result = {
        total: 0,
        pending_payment: 0,    // 待付款
        pending_shipment: 0,  // 待发货
        pending_receipt: 0,   // 待收货
        completed: 0,         // 已完成
        cancelled: 0          // 已取消
      };

      stats.forEach(stat => {
        result.total += parseInt(stat.count);
        
        switch (stat.status) {
          case 1:
            result.pending_payment = parseInt(stat.count);
            break;
          case 2:
            result.pending_shipment = parseInt(stat.count);
            break;
          case 3:
            result.pending_receipt = parseInt(stat.count);
            break;
          case 4:
            result.completed = parseInt(stat.count);
            break;
          case 5:
            result.cancelled = parseInt(stat.count);
            break;
        }
      });

      return result;
    } catch (error) {
      console.error('❌ 获取订单统计信息失败:', error.message);
      throw error;
    }
  }

  /**
   * 生成订单号
   * @returns {string} 订单号
   */
  generateOrderNo() {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 5).toUpperCase();
    return `ST${timestamp}${random}`;
  }
}

module.exports = new OrderService();

