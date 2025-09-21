/**
 * 认证服务
 * 处理用户登录、JWT令牌生成和验证
 */

const jwt = require('jsonwebtoken');
const { User } = require('../models');

class AuthService {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'default_secret_key';
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
  }

  /**
   * 生成JWT令牌
   * @param {Object} payload - 令牌载荷
   * @returns {string} JWT令牌
   */
  generateToken(payload) {
    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn
    });
  }

  /**
   * 验证JWT令牌
   * @param {string} token - JWT令牌
   * @returns {Object} 解码后的载荷
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, this.jwtSecret);
    } catch (error) {
      throw new Error('令牌无效或已过期');
    }
  }

  /**
   * 用户登录或注册
   * @param {string} openid - 微信用户openid
   * @param {Object} userInfo - 用户信息
   * @returns {Promise<Object>} 用户信息和令牌
   */
  async loginOrRegister(openid, userInfo = {}) {
    try {
      // 查找现有用户
      let user = await User.findOne({
        where: { openid }
      });

      if (user) {
        // 更新用户信息
        await user.update({
          nickname: userInfo.nickname || user.nickname,
          avatar_url: userInfo.avatarUrl || user.avatar_url,
          session_key: userInfo.sessionKey || user.session_key,
          gender: userInfo.gender || user.gender
        });
        console.log('✅ 用户登录成功:', user.nickname);
      } else {
        // 创建新用户
        user = await User.create({
          openid,
          nickname: userInfo.nickname || '微信用户',
          avatar_url: userInfo.avatarUrl || '',
          session_key: userInfo.sessionKey || '',
          gender: userInfo.gender || 0
        });
        console.log('✅ 新用户注册成功:', user.nickname);
      }

      // 生成JWT令牌
      const token = this.generateToken({
        userId: user.id,
        openid: user.openid
      });

      return {
        user: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname,
          avatar_url: user.avatar_url,
          phone: user.phone,
          gender: user.gender
        },
        token
      };
    } catch (error) {
      console.error('❌ 用户登录/注册失败:', error.message);
      throw error;
    }
  }

  /**
   * 根据用户ID获取用户信息
   * @param {number} userId - 用户ID
   * @returns {Promise<Object>} 用户信息
   */
  async getUserById(userId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('用户不存在');
      }
      return user;
    } catch (error) {
      console.error('❌ 获取用户信息失败:', error.message);
      throw error;
    }
  }

  /**
   * 更新用户信息
   * @param {number} userId - 用户ID
   * @param {Object} updateData - 更新数据
   * @returns {Promise<Object>} 更新后的用户信息
   */
  async updateUser(userId, updateData) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('用户不存在');
      }

      // 过滤允许更新的字段
      const allowedFields = ['nickname', 'avatar_url', 'phone', 'gender'];
      const filteredData = {};
      
      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          filteredData[field] = updateData[field];
        }
      }

      await user.update(filteredData);
      console.log('✅ 用户信息更新成功');
      
      return user;
    } catch (error) {
      console.error('❌ 更新用户信息失败:', error.message);
      throw error;
    }
  }

  /**
   * 验证用户权限
   * @param {string} token - JWT令牌
   * @returns {Promise<Object>} 用户信息
   */
  async validateUser(token) {
    try {
      const payload = this.verifyToken(token);
      const user = await this.getUserById(payload.userId);
      
      if (!user || user.status !== 1) {
        throw new Error('用户状态异常');
      }
      
      return user;
    } catch (error) {
      console.error('❌ 用户验证失败:', error.message);
      throw error;
    }
  }
}

module.exports = new AuthService();

