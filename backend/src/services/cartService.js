/**
 * 购物车服务
 * 处理购物车相关的业务逻辑
 */

const { Cart, Product, sequelize } = require('../models');
const { Op } = require('sequelize');

class CartService {
  /**
   * 获取用户购物车
   * @param {number} userId - 用户ID
   * @returns {Promise<Array>} 购物车商品列表
   */
  async getCart(userId) {
    try {
      const cartItems = await Cart.findAll({
        where: { user_id: userId },
        include: [
          {
            model: Product,
            as: 'product',
            attributes: [
              'id', 'name', 'price', 'original_price', 'main_image', 
              'stock', 'status', 'sales_count'
            ]
          }
        ],
        order: [['created_at', 'DESC']]
      });

      // 过滤掉已下架的商品
      const validItems = cartItems.filter(item => {
        return item.product && item.product.status === 1;
      });

      // 计算总价
      const totalPrice = validItems.reduce((sum, item) => {
        return sum + (item.product.price * item.quantity);
      }, 0);

      return {
        items: validItems,
        totalPrice: parseFloat(totalPrice.toFixed(2)),
        totalCount: validItems.reduce((sum, item) => sum + item.quantity, 0)
      };
    } catch (error) {
      console.error('❌ 获取购物车失败:', error.message);
      throw error;
    }
  }

  /**
   * 添加商品到购物车
   * @param {number} userId - 用户ID
   * @param {number} productId - 商品ID
   * @param {number} quantity - 数量
   * @returns {Promise<Object>} 添加结果
   */
  async addToCart(userId, productId, quantity = 1) {
    const transaction = await sequelize.transaction();
    
    try {
      // 检查商品是否存在且上架
      const product = await Product.findByPk(productId, { transaction });
      
      if (!product) {
        throw new Error('商品不存在');
      }
      
      if (product.status !== 1) {
        throw new Error('商品已下架');
      }
      
      if (product.stock < quantity) {
        throw new Error('库存不足');
      }

      // 检查购物车中是否已有该商品
      const existingItem = await Cart.findOne({
        where: {
          user_id: userId,
          product_id: productId
        },
        transaction
      });

      if (existingItem) {
        // 更新数量
        const newQuantity = existingItem.quantity + quantity;
        
        if (newQuantity > product.stock) {
          throw new Error('库存不足');
        }
        
        await existingItem.update({ quantity: newQuantity }, { transaction });
        
        await transaction.commit();
        console.log(`✅ 购物车商品数量更新成功，用户${userId}，商品${productId}，数量${newQuantity}`);
        
        return {
          success: true,
          message: '商品数量已更新',
          item: existingItem
        };
      } else {
        // 添加新商品
        const newItem = await Cart.create({
          user_id: userId,
          product_id: productId,
          quantity: quantity,
          selected: true
        }, { transaction });
        
        await transaction.commit();
        console.log(`✅ 商品添加到购物车成功，用户${userId}，商品${productId}，数量${quantity}`);
        
        return {
          success: true,
          message: '商品已添加到购物车',
          item: newItem
        };
      }
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 添加商品到购物车失败:', error.message);
      throw error;
    }
  }

  /**
   * 更新购物车商品数量
   * @param {number} userId - 用户ID
   * @param {number} cartId - 购物车项ID
   * @param {number} quantity - 新数量
   * @returns {Promise<Object>} 更新结果
   */
  async updateCartItem(userId, cartId, quantity) {
    const transaction = await sequelize.transaction();
    
    try {
      if (quantity <= 0) {
        throw new Error('商品数量必须大于0');
      }

      const cartItem = await Cart.findOne({
        where: {
          id: cartId,
          user_id: userId
        },
        include: [
          {
            model: Product,
            as: 'product'
          }
        ],
        transaction
      });

      if (!cartItem) {
        throw new Error('购物车商品不存在');
      }

      if (!cartItem.product || cartItem.product.status !== 1) {
        throw new Error('商品已下架');
      }

      if (quantity > cartItem.product.stock) {
        throw new Error('库存不足');
      }

      await cartItem.update({ quantity }, { transaction });
      
      await transaction.commit();
      console.log(`✅ 购物车商品数量更新成功，用户${userId}，商品${cartItem.product_id}，数量${quantity}`);
      
      return {
        success: true,
        message: '商品数量更新成功',
        item: cartItem
      };
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 更新购物车商品数量失败:', error.message);
      throw error;
    }
  }

  /**
   * 删除购物车商品
   * @param {number} userId - 用户ID
   * @param {number} cartId - 购物车项ID
   * @returns {Promise<boolean>} 删除结果
   */
  async removeFromCart(userId, cartId) {
    try {
      const cartItem = await Cart.findOne({
        where: {
          id: cartId,
          user_id: userId
        }
      });

      if (!cartItem) {
        throw new Error('购物车商品不存在');
      }

      await cartItem.destroy();
      
      console.log(`✅ 购物车商品删除成功，用户${userId}，商品${cartItem.product_id}`);
      return true;
    } catch (error) {
      console.error('❌ 删除购物车商品失败:', error.message);
      throw error;
    }
  }

  /**
   * 批量删除购物车商品
   * @param {number} userId - 用户ID
   * @param {Array} cartIds - 购物车项ID数组
   * @returns {Promise<boolean>} 删除结果
   */
  async batchRemoveFromCart(userId, cartIds) {
    try {
      const deletedCount = await Cart.destroy({
        where: {
          id: {
            [Op.in]: cartIds
          },
          user_id: userId
        }
      });

      console.log(`✅ 批量删除购物车商品成功，用户${userId}，删除${deletedCount}个商品`);
      return true;
    } catch (error) {
      console.error('❌ 批量删除购物车商品失败:', error.message);
      throw error;
    }
  }

  /**
   * 切换购物车商品选中状态
   * @param {number} userId - 用户ID
   * @param {number} cartId - 购物车项ID
   * @param {boolean} selected - 选中状态
   * @returns {Promise<Object>} 更新结果
   */
  async toggleCartItemSelection(userId, cartId, selected) {
    try {
      const cartItem = await Cart.findOne({
        where: {
          id: cartId,
          user_id: userId
        }
      });

      if (!cartItem) {
        throw new Error('购物车商品不存在');
      }

      await cartItem.update({ selected });
      
      console.log(`✅ 购物车商品选中状态更新成功，用户${userId}，商品${cartItem.product_id}，选中${selected}`);
      
      return {
        success: true,
        message: '选中状态更新成功',
        item: cartItem
      };
    } catch (error) {
      console.error('❌ 更新购物车商品选中状态失败:', error.message);
      throw error;
    }
  }

  /**
   * 全选/取消全选购物车商品
   * @param {number} userId - 用户ID
   * @param {boolean} selected - 选中状态
   * @returns {Promise<boolean>} 更新结果
   */
  async toggleAllCartItems(userId, selected) {
    try {
      await Cart.update(
        { selected },
        {
          where: { user_id: userId }
        }
      );

      console.log(`✅ 购物车全选状态更新成功，用户${userId}，选中${selected}`);
      return true;
    } catch (error) {
      console.error('❌ 更新购物车全选状态失败:', error.message);
      throw error;
    }
  }

  /**
   * 清空购物车
   * @param {number} userId - 用户ID
   * @returns {Promise<boolean>} 清空结果
   */
  async clearCart(userId) {
    try {
      await Cart.destroy({
        where: { user_id: userId }
      });

      console.log(`✅ 购物车清空成功，用户${userId}`);
      return true;
    } catch (error) {
      console.error('❌ 清空购物车失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取购物车统计信息
   * @param {number} userId - 用户ID
   * @returns {Promise<Object>} 统计信息
   */
  async getCartStats(userId) {
    try {
      const cartItems = await Cart.findAll({
        where: { 
          user_id: userId,
          selected: true
        },
        include: [
          {
            model: Product,
            as: 'product',
            attributes: ['id', 'price', 'stock', 'status']
          }
        ]
      });

      const validItems = cartItems.filter(item => {
        return item.product && item.product.status === 1;
      });

      const totalPrice = validItems.reduce((sum, item) => {
        return sum + (item.product.price * item.quantity);
      }, 0);

      const totalCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

      return {
        totalPrice: parseFloat(totalPrice.toFixed(2)),
        totalCount,
        itemCount: validItems.length
      };
    } catch (error) {
      console.error('❌ 获取购物车统计信息失败:', error.message);
      throw error;
    }
  }
}

module.exports = new CartService();

