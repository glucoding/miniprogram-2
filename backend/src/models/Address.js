/**
 * 收货地址模型
 * 存储用户收货地址信息
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Address = sequelize.define('Address', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '地址ID'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '用户ID'
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '收货人姓名'
  },
  tel: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '收货人电话'
  },
  province: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '省份'
  },
  city: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '城市'
  },
  county: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '区县'
  },
  detail: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: '详细地址'
  },
  is_default: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: '是否默认地址'
  },
  postal_code: {
    type: DataTypes.STRING(10),
    allowNull: true,
    comment: '邮政编码'
  }
}, {
  tableName: 'addresses',
  comment: '收货地址表',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['is_default']
    }
  ]
});

module.exports = Address;

