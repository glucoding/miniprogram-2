/**
 * 商品控制器
 * 处理商品相关的HTTP请求
 */

const productService = require('../services/productService');

class ProductController {
  /**
   * 获取商品列表
   * GET /api/products
   */
  async getProducts(ctx) {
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
        isNew
      } = ctx.query;

      const options = {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        categoryId: categoryId ? parseInt(categoryId) : undefined,
        keyword,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        sortBy,
        sortOrder: sortOrder.toUpperCase(),
        isHot: isHot !== undefined ? isHot === 'true' : undefined,
        isNew: isNew !== undefined ? isNew === 'true' : undefined
      };

      const result = await productService.getProducts(options);
      
      ctx.pagination(result.products, result.pagination, '获取商品列表成功');
    } catch (error) {
      console.error('❌ 获取商品列表失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取商品详情
   * GET /api/products/:id
   */
  async getProductById(ctx) {
    try {
      const productId = parseInt(ctx.params.id);
      
      if (isNaN(productId)) {
        return ctx.error('商品ID格式错误', 400);
      }

      const product = await productService.getProductById(productId);
      
      ctx.success(product, '获取商品详情成功');
    } catch (error) {
      console.error('❌ 获取商品详情失败:', error.message);
      
      if (error.message === '商品不存在') {
        ctx.error(error.message, 404);
      } else {
        ctx.error(error.message, 500);
      }
    }
  }

  /**
   * 获取热门商品
   * GET /api/products/hot
   */
  async getHotProducts(ctx) {
    try {
      const limit = parseInt(ctx.query.limit) || 10;
      
      const products = await productService.getHotProducts(limit);
      
      ctx.success(products, '获取热门商品成功');
    } catch (error) {
      console.error('❌ 获取热门商品失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取新品推荐
   * GET /api/products/new
   */
  async getNewProducts(ctx) {
    try {
      const limit = parseInt(ctx.query.limit) || 10;
      
      const products = await productService.getNewProducts(limit);
      
      ctx.success(products, '获取新品推荐成功');
    } catch (error) {
      console.error('❌ 获取新品推荐失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取推荐商品
   * GET /api/products/recommended
   */
  async getRecommendedProducts(ctx) {
    try {
      const limit = parseInt(ctx.query.limit) || 10;
      
      const products = await productService.getRecommendedProducts(limit);
      
      ctx.success(products, '获取推荐商品成功');
    } catch (error) {
      console.error('❌ 获取推荐商品失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 搜索商品
   * GET /api/products/search
   */
  async searchProducts(ctx) {
    try {
      const { keyword } = ctx.query;
      
      if (!keyword || keyword.trim() === '') {
        return ctx.error('搜索关键词不能为空', 400);
      }

      const {
        page = 1,
        pageSize = 10,
        categoryId,
        sortBy = 'sales_count',
        sortOrder = 'DESC'
      } = ctx.query;

      const options = {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        categoryId: categoryId ? parseInt(categoryId) : undefined,
        sortBy,
        sortOrder: sortOrder.toUpperCase()
      };

      const result = await productService.searchProducts(keyword.trim(), options);
      
      ctx.pagination(result.products, result.pagination, '搜索商品成功');
    } catch (error) {
      console.error('❌ 搜索商品失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取商品分类
   * GET /api/categories
   */
  async getCategories(ctx) {
    try {
      const { Category } = require('../models');
      
      const categories = await Category.findAll({
        where: { status: 1 },
        order: [['sort_order', 'DESC'], ['created_at', 'ASC']]
      });
      
      ctx.success(categories, '获取商品分类成功');
    } catch (error) {
      console.error('❌ 获取商品分类失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取分类树
   * GET /api/categories/tree
   */
  async getCategoryTree(ctx) {
    try {
      const { Category } = require('../models');
      
      // 获取所有分类
      const categories = await Category.findAll({
        where: { status: 1 },
        order: [['sort_order', 'DESC'], ['created_at', 'ASC']]
      });

      // 构建分类树
      const categoryMap = new Map();
      const rootCategories = [];

      // 先创建所有分类的映射
      categories.forEach(category => {
        categoryMap.set(category.id, {
          ...category.toJSON(),
          children: []
        });
      });

      // 构建树形结构
      categories.forEach(category => {
        const categoryData = categoryMap.get(category.id);
        
        if (category.parent_id === 0 || !category.parent_id) {
          // 顶级分类
          rootCategories.push(categoryData);
        } else {
          // 子分类
          const parent = categoryMap.get(category.parent_id);
          if (parent) {
            parent.children.push(categoryData);
          }
        }
      });

      ctx.success(rootCategories, '获取分类树成功');
    } catch (error) {
      console.error('❌ 获取分类树失败:', error.message);
      ctx.error(error.message, 500);
    }
  }
}

module.exports = new ProductController();

