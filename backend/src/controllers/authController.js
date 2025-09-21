/**
 * 认证控制器
 * 处理用户登录、注册、信息更新等认证相关操作
 */

const authService = require('../services/authService');
const wechatService = require('../services/wechatService');

class AuthController {
  /**
   * 微信登录
   * POST /api/auth/login
   */
  async login(ctx) {
    try {
      const { code, userInfo } = ctx.request.body;

      // 验证必要参数
      if (!code) {
        return ctx.error('缺少登录凭证code', 400);
      }

      // 通过code获取微信用户信息
      const wechatData = await wechatService.code2Session(code);
      
      // 登录或注册用户
      const result = await authService.loginOrRegister(wechatData.openid, {
        ...userInfo,
        sessionKey: wechatData.sessionKey
      });

      ctx.success(result, '登录成功');
    } catch (error) {
      console.error('❌ 登录失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取用户信息
   * GET /api/auth/user
   */
  async getUserInfo(ctx) {
    try {
      const user = ctx.state.user;
      
      ctx.success({
        id: user.id,
        openid: user.openid,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        phone: user.phone,
        gender: user.gender,
        created_at: user.created_at
      }, '获取用户信息成功');
    } catch (error) {
      console.error('❌ 获取用户信息失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 更新用户信息
   * PUT /api/auth/user
   */
  async updateUserInfo(ctx) {
    try {
      const userId = ctx.state.user.id;
      const updateData = ctx.request.body;

      // 验证更新数据
      const allowedFields = ['nickname', 'avatar_url', 'phone', 'gender'];
      const filteredData = {};
      
      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          filteredData[field] = updateData[field];
        }
      }

      if (Object.keys(filteredData).length === 0) {
        return ctx.error('没有需要更新的数据', 400);
      }

      // 更新用户信息
      const updatedUser = await authService.updateUser(userId, filteredData);

      ctx.success({
        id: updatedUser.id,
        nickname: updatedUser.nickname,
        avatar_url: updatedUser.avatar_url,
        phone: updatedUser.phone,
        gender: updatedUser.gender
      }, '用户信息更新成功');
    } catch (error) {
      console.error('❌ 更新用户信息失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 刷新令牌
   * POST /api/auth/refresh
   */
  async refreshToken(ctx) {
    try {
      const user = ctx.state.user;
      
      // 生成新的令牌
      const token = authService.generateToken({
        userId: user.id,
        openid: user.openid
      });

      ctx.success({ token }, '令牌刷新成功');
    } catch (error) {
      console.error('❌ 刷新令牌失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 用户登出
   * POST /api/auth/logout
   */
  async logout(ctx) {
    try {
      // 这里可以实现令牌黑名单机制
      // 目前只是简单返回成功
      ctx.success(null, '登出成功');
    } catch (error) {
      console.error('❌ 登出失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 验证令牌有效性
   * GET /api/auth/verify
   */
  async verifyToken(ctx) {
    try {
      const user = ctx.state.user;
      
      ctx.success({
        valid: true,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatar_url: user.avatar_url
        }
      }, '令牌验证成功');
    } catch (error) {
      console.error('❌ 令牌验证失败:', error.message);
      ctx.error(error.message, 401);
    }
  }
}

module.exports = new AuthController();

