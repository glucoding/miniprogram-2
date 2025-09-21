/**
 * 认证中间件
 * 验证JWT令牌并设置用户信息到上下文
 */

const authService = require('../services/authService');

/**
 * JWT认证中间件
 * 验证请求头中的Authorization字段
 */
const authMiddleware = async (ctx, next) => {
  try {
    // 获取Authorization头
    const authHeader = ctx.headers.authorization;
    
    if (!authHeader) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '缺少认证令牌',
        data: null
      };
      return;
    }

    // 提取令牌（格式：Bearer <token>）
    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '认证令牌格式错误',
        data: null
      };
      return;
    }

    // 验证令牌并获取用户信息
    const user = await authService.validateUser(token);
    
    // 将用户信息添加到上下文
    ctx.state.user = user;
    
    await next();
  } catch (error) {
    console.error('❌ 认证中间件错误:', error.message);
    
    ctx.status = 401;
    ctx.body = {
      code: 401,
      message: error.message || '认证失败',
      data: null
    };
  }
};

/**
 * 可选认证中间件
 * 不强制要求认证，如果有令牌则验证
 */
const optionalAuthMiddleware = async (ctx, next) => {
  try {
    const authHeader = ctx.headers.authorization;
    
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      if (token) {
        const user = await authService.validateUser(token);
        ctx.state.user = user;
      }
    }
    
    await next();
  } catch (error) {
    // 可选认证失败时不阻止请求继续
    console.log('⚠️ 可选认证失败:', error.message);
    await next();
  }
};

/**
 * 管理员权限中间件
 * 验证用户是否为管理员
 */
const adminMiddleware = async (ctx, next) => {
  try {
    const user = ctx.state.user;
    
    if (!user) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '需要登录',
        data: null
      };
      return;
    }

    // 这里可以根据实际需求添加管理员权限检查
    // 例如检查用户角色字段或特殊标识
    if (user.id !== 1) { // 假设ID为1的用户是管理员
      ctx.status = 403;
      ctx.body = {
        code: 403,
        message: '权限不足',
        data: null
      };
      return;
    }

    await next();
  } catch (error) {
    console.error('❌ 管理员权限检查失败:', error.message);
    
    ctx.status = 403;
    ctx.body = {
      code: 403,
      message: '权限检查失败',
      data: null
    };
  }
};

module.exports = {
  authMiddleware,
  optionalAuthMiddleware,
  adminMiddleware
};

