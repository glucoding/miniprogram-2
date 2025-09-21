/**
 * 商品服务
 * 处理商品相关的业务逻辑
 */

const { Product, Category, sequelize } = require('../models');
const { Op } = require('sequelize');

class ProductService {
  /**
   * 获取商品列表（带分页和筛选）
   * @param {Object} options - 查询选项
   * @returns {Promise<Object>} 商品列表和分页信息
   */
  async getProducts(options = {}) {
    try {
      const {
        page = 1,
        pageSize = 10,
        categoryId,
        keyword,
        minPrice,
        maxPrice,
        sortBy = 'created_at',
        sortOrder = 'DESC',
        isHot,
        isNew,
        status = 1
      } = options;

      // 构建查询条件
      const where = { status };

      // 分类筛选
      if (categoryId) {
        where.category_id = categoryId;
      }

      // 关键词搜索
      if (keyword) {
        where[Op.or] = [
          { name: { [Op.like]: `%${keyword}%` } },
          { description: { [Op.like]: `%${keyword}%` } }
        ];
      }

      // 价格筛选
      if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined) where.price[Op.gte] = minPrice;
        if (maxPrice !== undefined) where.price[Op.lte] = maxPrice;
      }

      // 热门商品筛选
      if (isHot !== undefined) {
        where.is_hot = isHot;
      }

      // 新品筛选
      if (isNew !== undefined) {
        where.is_new = isNew;
      }

      // 计算偏移量
      const offset = (page - 1) * pageSize;

      // 执行查询
      const { count, rows } = await Product.findAndCountAll({
        where,
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          }
        ],
        order: [[sortBy, sortOrder]],
        limit: pageSize,
        offset,
        distinct: true
      });

      return {
        products: rows,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total: count,
          totalPages: Math.ceil(count / pageSize)
        }
      };
    } catch (error) {
      console.error('❌ 获取商品列表失败:', error.message);
      throw error;
    }
  }

  /**
   * 根据ID获取商品详情
   * @param {number} productId - 商品ID
   * @returns {Promise<Object>} 商品详情
   */
  async getProductById(productId) {
    try {
      const product = await Product.findByPk(productId, {
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          }
        ]
      });

      if (!product) {
        throw new Error('商品不存在');
      }

      // 增加浏览次数
      await product.increment('view_count');

      return product;
    } catch (error) {
      console.error('❌ 获取商品详情失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取热门商品
   * @param {number} limit - 数量限制
   * @returns {Promise<Array>} 热门商品列表
   */
  async getHotProducts(limit = 10) {
    try {
      const products = await Product.findAll({
        where: {
          status: 1,
          is_hot: true
        },
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          }
        ],
        order: [['sales_count', 'DESC'], ['sort_order', 'DESC']],
        limit
      });

      return products;
    } catch (error) {
      console.error('❌ 获取热门商品失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取新品推荐
   * @param {number} limit - 数量限制
   * @returns {Promise<Array>} 新品列表
   */
  async getNewProducts(limit = 10) {
    try {
      const products = await Product.findAll({
        where: {
          status: 1,
          is_new: true
        },
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          }
        ],
        order: [['created_at', 'DESC'], ['sort_order', 'DESC']],
        limit
      });

      return products;
    } catch (error) {
      console.error('❌ 获取新品失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取推荐商品（基于浏览量和销量）
   * @param {number} limit - 数量限制
   * @returns {Promise<Array>} 推荐商品列表
   */
  async getRecommendedProducts(limit = 10) {
    try {
      const products = await Product.findAll({
        where: {
          status: 1
        },
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          }
        ],
        order: [
          ['sales_count', 'DESC'],
          ['view_count', 'DESC'],
          ['sort_order', 'DESC']
        ],
        limit
      });

      return products;
    } catch (error) {
      console.error('❌ 获取推荐商品失败:', error.message);
      throw error;
    }
  }

  /**
   * 搜索商品
   * @param {string} keyword - 搜索关键词
   * @param {Object} options - 搜索选项
   * @returns {Promise<Object>} 搜索结果
   */
  async searchProducts(keyword, options = {}) {
    try {
      const {
        page = 1,
        pageSize = 10,
        categoryId,
        sortBy = 'sales_count',
        sortOrder = 'DESC'
      } = options;

      const where = {
        status: 1,
        [Op.or]: [
          { name: { [Op.like]: `%${keyword}%` } },
          { description: { [Op.like]: `%${keyword}%` } }
        ]
      };

      if (categoryId) {
        where.category_id = categoryId;
      }

      const offset = (page - 1) * pageSize;

      const { count, rows } = await Product.findAndCountAll({
        where,
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          }
        ],
        order: [[sortBy, sortOrder]],
        limit: pageSize,
        offset,
        distinct: true
      });

      return {
        products: rows,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total: count,
          totalPages: Math.ceil(count / pageSize)
        }
      };
    } catch (error) {
      console.error('❌ 搜索商品失败:', error.message);
      throw error;
    }
  }

  /**
   * 更新商品库存
   * @param {number} productId - 商品ID
   * @param {number} quantity - 变更数量（正数为增加，负数为减少）
   * @returns {Promise<boolean>} 更新结果
   */
  async updateStock(productId, quantity) {
    const transaction = await sequelize.transaction();
    
    try {
      const product = await Product.findByPk(productId, { transaction });
      
      if (!product) {
        throw new Error('商品不存在');
      }

      const newStock = product.stock + quantity;
      
      if (newStock < 0) {
        throw new Error('库存不足');
      }

      await product.update({ stock: newStock }, { transaction });
      
      await transaction.commit();
      console.log(`✅ 商品${productId}库存更新成功，变更数量：${quantity}`);
      
      return true;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 更新商品库存失败:', error.message);
      throw error;
    }
  }

  /**
   * 增加商品销量
   * @param {number} productId - 商品ID
   * @param {number} quantity - 销售数量
   * @returns {Promise<boolean>} 更新结果
   */
  async increaseSales(productId, quantity) {
    try {
      const product = await Product.findByPk(productId);
      
      if (!product) {
        throw new Error('商品不存在');
      }

      await product.increment('sales_count', { by: quantity });
      
      console.log(`✅ 商品${productId}销量增加${quantity}`);
      return true;
    } catch (error) {
      console.error('❌ 增加商品销量失败:', error.message);
      throw error;
    }
  }
}

module.exports = new ProductService();

