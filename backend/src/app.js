/**
 * 草莓电商微信小程序后端服务
 * 主应用入口文件
 */

const Koa = require('koa');
const cors = require('koa-cors');
const bodyParser = require('koa-bodyparser');
const static = require('koa-static');
const path = require('path');
require('dotenv').config();

// 导入配置和服务
const { sequelize, testConnection } = require('./config/database');
const { responseMiddleware, errorHandler } = require('./middleware/response');
const router = require('./routes');

// 创建Koa应用实例
const app = new Koa();

// 设置端口
const PORT = process.env.PORT || 3000;

// 中间件配置

// 错误处理中间件（必须放在最前面）
app.use(errorHandler);

// CORS跨域配置
app.use(cors({
  origin: '*', // 生产环境应该设置具体的域名
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// 请求体解析中间件
app.use(bodyParser({
  enableTypes: ['json', 'form', 'text'],
  jsonLimit: '10mb',
  formLimit: '10mb',
  textLimit: '10mb'
}));

// 静态文件服务
app.use(static(path.join(__dirname, '../uploads')));

// 响应处理中间件
app.use(responseMiddleware);

// 请求日志中间件
app.use(async (ctx, next) => {
  const start = Date.now();
  console.log(`📝 ${ctx.method} ${ctx.url} - ${ctx.ip}`);
  
  await next();
  
  const ms = Date.now() - start;
  console.log(`✅ ${ctx.method} ${ctx.url} - ${ctx.status} - ${ms}ms`);
});

// 注册路由
app.use(router.routes());
app.use(router.allowedMethods());

// 404处理
app.use(async (ctx) => {
  ctx.status = 404;
  ctx.body = {
    code: 404,
    message: '接口不存在',
    data: null,
    timestamp: new Date().toISOString()
  };
});

// 启动服务器
const startServer = async () => {
  try {
    // 测试数据库连接
    await testConnection();
    
    // 同步数据库模型（开发环境）
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('✅ 数据库模型同步完成');
    }
    
    // 启动HTTP服务器
    app.listen(PORT, () => {
      console.log('🚀 草莓电商后端服务启动成功!');
      console.log(`📡 服务地址: http://localhost:${PORT}`);
      console.log(`🌍 环境: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊 API文档: http://localhost:${PORT}/api`);
      console.log(`💚 健康检查: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ 服务器启动失败:', error.message);
    process.exit(1);
  }
};

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('📴 收到SIGTERM信号，正在关闭服务器...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('📴 收到SIGINT信号，正在关闭服务器...');
  await sequelize.close();
  process.exit(0);
});

// 启动服务器
startServer();

module.exports = app;

