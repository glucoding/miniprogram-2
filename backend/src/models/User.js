/**
 * 用户模型
 * 存储微信小程序用户信息
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '用户ID'
  },
  openid: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    comment: '微信用户唯一标识'
  },
  nickname: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '用户昵称'
  },
  avatar_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '用户头像URL'
  },
  session_key: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '微信会话密钥'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: '手机号码'
  },
  gender: {
    type: DataTypes.TINYINT,
    allowNull: true,
    defaultValue: 0,
    comment: '性别：0-未知，1-男，2-女'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '用户状态：0-禁用，1-正常'
  }
}, {
  tableName: 'users',
  comment: '用户表',
  indexes: [
    {
      fields: ['openid']
    },
    {
      fields: ['phone']
    }
  ]
});

module.exports = User;

