/**
 * 商品模型
 * 存储商品基本信息
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '商品ID'
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: '商品名称'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '商品简介'
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '商品分类ID'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '商品价格'
  },
  original_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: '商品原价'
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '库存数量'
  },
  main_image: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '商品主图URL'
  },
  slideshow_images: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: '商品轮播图URL数组'
  },
  detail: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '商品详情描述（富文本）'
  },
  sales_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '销售数量'
  },
  view_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '浏览次数'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '商品状态：0-下架，1-上架'
  },
  is_hot: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: '是否热门商品'
  },
  is_new: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: '是否新品'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '排序权重'
  },
  weight: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: '商品重量（克）'
  },
  origin: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '商品产地'
  },
  shelf_life: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '保质期（天）'
  }
}, {
  tableName: 'products',
  comment: '商品表',
  indexes: [
    {
      fields: ['category_id']
    },
    {
      fields: ['status', 'sort_order']
    },
    {
      fields: ['is_hot']
    },
    {
      fields: ['is_new']
    },
    {
      fields: ['sales_count']
    }
  ]
});

module.exports = Product;

