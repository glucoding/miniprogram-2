/**
 * 商品分类模型
 * 支持多级分类结构
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '分类ID'
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '分类名称'
  },
  parent_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: '父分类ID，0表示顶级分类'
  },
  image: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '分类图片URL'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '排序权重，数字越大排序越靠前'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '分类状态：0-禁用，1-启用'
  }
}, {
  tableName: 'categories',
  comment: '商品分类表',
  indexes: [
    {
      fields: ['parent_id']
    },
    {
      fields: ['status', 'sort_order']
    }
  ]
});

// 定义自关联关系
Category.hasMany(Category, {
  as: 'children',
  foreignKey: 'parent_id',
  sourceKey: 'id'
});

Category.belongsTo(Category, {
  as: 'parent',
  foreignKey: 'parent_id',
  targetKey: 'id'
});

module.exports = Category;

