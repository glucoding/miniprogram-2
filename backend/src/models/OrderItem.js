/**
 * 订单商品模型
 * 存储订单中的商品详情（快照）
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '订单商品项ID'
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '订单ID'
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '商品ID'
  },
  product_name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: '商品名称（快照）'
  },
  product_image: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '商品图片（快照）'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '商品单价（快照）'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '商品数量'
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '商品总价'
  }
}, {
  tableName: 'order_items',
  comment: '订单商品表',
  indexes: [
    {
      fields: ['order_id']
    },
    {
      fields: ['product_id']
    }
  ]
});

module.exports = OrderItem;

