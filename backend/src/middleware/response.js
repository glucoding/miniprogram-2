/**
 * 响应处理中间件
 * 统一API响应格式
 */

/**
 * 成功响应
 * @param {Object} ctx - Koa上下文
 * @param {*} data - 响应数据
 * @param {string} message - 响应消息
 * @param {number} code - 响应码
 */
const success = (ctx, data = null, message = '操作成功', code = 200) => {
  ctx.status = code;
  ctx.body = {
    code,
    message,
    data,
    timestamp: new Date().toISOString()
  };
};

/**
 * 错误响应
 * @param {Object} ctx - Koa上下文
 * @param {string} message - 错误消息
 * @param {number} code - 错误码
 * @param {*} data - 错误数据
 */
const error = (ctx, message = '操作失败', code = 400, data = null) => {
  ctx.status = code;
  ctx.body = {
    code,
    message,
    data,
    timestamp: new Date().toISOString()
  };
};

/**
 * 分页响应
 * @param {Object} ctx - Koa上下文
 * @param {Array} data - 数据列表
 * @param {Object} pagination - 分页信息
 * @param {string} message - 响应消息
 */
const pagination = (ctx, data, pagination, message = '获取成功') => {
  ctx.status = 200;
  ctx.body = {
    code: 200,
    message,
    data: {
      list: data,
      pagination: {
        page: pagination.page || 1,
        pageSize: pagination.pageSize || 10,
        total: pagination.total || 0,
        totalPages: Math.ceil((pagination.total || 0) / (pagination.pageSize || 10))
      }
    },
    timestamp: new Date().toISOString()
  };
};

/**
 * 响应中间件
 * 为ctx添加统一的响应方法
 */
const responseMiddleware = async (ctx, next) => {
  // 添加响应方法到上下文
  ctx.success = (data, message, code) => success(ctx, data, message, code);
  ctx.error = (message, code, data) => error(ctx, message, code, data);
  ctx.pagination = (data, pagination, message) => pagination(ctx, data, pagination, message);
  
  await next();
};

/**
 * 错误处理中间件
 * 捕获并处理未捕获的错误
 */
const errorHandler = async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    console.error('❌ 服务器错误:', err);
    
    // 根据错误类型返回不同的响应
    if (err.name === 'ValidationError') {
      // 数据验证错误
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '数据验证失败',
        data: err.errors || err.message,
        timestamp: new Date().toISOString()
      };
    } else if (err.name === 'SequelizeValidationError') {
      // Sequelize验证错误
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '数据验证失败',
        data: err.errors.map(e => e.message),
        timestamp: new Date().toISOString()
      };
    } else if (err.name === 'SequelizeUniqueConstraintError') {
      // 唯一约束错误
      ctx.status = 409;
      ctx.body = {
        code: 409,
        message: '数据已存在',
        data: null,
        timestamp: new Date().toISOString()
      };
    } else if (err.status) {
      // 已知的HTTP错误
      ctx.status = err.status;
      ctx.body = {
        code: err.status,
        message: err.message,
        data: null,
        timestamp: new Date().toISOString()
      };
    } else {
      // 未知错误
      ctx.status = 500;
      ctx.body = {
        code: 500,
        message: process.env.NODE_ENV === 'development' ? err.message : '服务器内部错误',
        data: process.env.NODE_ENV === 'development' ? err.stack : null,
        timestamp: new Date().toISOString()
      };
    }
  }
};

module.exports = {
  success,
  error,
  pagination,
  responseMiddleware,
  errorHandler
};

