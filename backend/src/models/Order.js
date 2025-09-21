/**
 * 订单模型
 * 存储订单基本信息
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '订单ID'
  },
  order_no: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '订单号'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '用户ID'
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '订单总金额'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '订单状态：1-待付款，2-待发货，3-待收货，4-已完成，5-已取消，6-退款中，7-已退款'
  },
  address: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: '收货地址信息（快照）'
  },
  message: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '买家留言'
  },
  transaction_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '微信支付交易号'
  },
  paid_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '支付时间'
  },
  shipped_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '发货时间'
  },
  received_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '收货时间'
  },
  express_company: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '快递公司'
  },
  express_no: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '快递单号'
  }
}, {
  tableName: 'orders',
  comment: '订单表',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['order_no']
    },
    {
      fields: ['status']
    },
    {
      fields: ['transaction_id']
    }
  ]
});

module.exports = Order;

