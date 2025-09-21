/**
 * 数据库配置文件
 * 使用Sequelize ORM连接MySQL数据库
 */

const { Sequelize } = require('sequelize');
require('dotenv').config();

// 数据库连接配置
const sequelize = new Sequelize({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'strawberry_ecommerce',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  dialect: 'mysql',
  timezone: '+08:00', // 设置时区为中国标准时间
  logging: process.env.NODE_ENV === 'development' ? console.log : false, // 开发环境显示SQL日志
  pool: {
    max: 10, // 连接池最大连接数
    min: 0,  // 连接池最小连接数
    acquire: 30000, // 获取连接的最大等待时间
    idle: 10000     // 连接空闲的最大时间
  },
  define: {
    timestamps: true, // 自动添加createdAt和updatedAt字段
    underscored: true, // 使用下划线命名风格
    freezeTableName: true // 禁止复数表名
  }
});

// 测试数据库连接
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ 数据库连接成功');
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
  }
};

module.exports = {
  sequelize,
  testConnection
};

