/**
 * 微信服务
 * 处理微信小程序登录、用户信息获取等
 */

const axios = require('axios');

class WechatService {
  constructor() {
    this.appId = process.env.WECHAT_APPID;
    this.secret = process.env.WECHAT_SECRET;
    this.baseUrl = 'https://api.weixin.qq.com';
  }

  /**
   * 通过code获取微信用户openid和session_key
   * @param {string} code - 微信登录凭证
   * @returns {Promise<Object>} 包含openid和session_key的对象
   */
  async code2Session(code) {
    try {
      const url = `${this.baseUrl}/sns/jscode2session`;
      const params = {
        appid: this.appId,
        secret: this.secret,
        js_code: code,
        grant_type: 'authorization_code'
      };

      console.log('🔍 请求微信登录接口:', url);
      
      const response = await axios.get(url, { params });
      const data = response.data;

      // 检查是否有错误
      if (data.errcode) {
        throw new Error(`微信登录失败: ${data.errmsg} (${data.errcode})`);
      }

      console.log('✅ 微信登录成功，获取到openid:', data.openid);
      
      return {
        openid: data.openid,
        sessionKey: data.session_key,
        unionid: data.unionid || null
      };
    } catch (error) {
      console.error('❌ 微信登录失败:', error.message);
      throw error;
    }
  }

  /**
   * 解密微信用户信息
   * @param {string} sessionKey - 会话密钥
   * @param {string} encryptedData - 加密数据
   * @param {string} iv - 初始向量
   * @returns {Object} 解密后的用户信息
   */
  decryptUserInfo(sessionKey, encryptedData, iv) {
    try {
      const crypto = require('crypto');
      
      // Base64解码
      const sessionKeyBuffer = Buffer.from(sessionKey, 'base64');
      const encryptedDataBuffer = Buffer.from(encryptedData, 'base64');
      const ivBuffer = Buffer.from(iv, 'base64');

      // 创建解密器
      const decipher = crypto.createDecipheriv('aes-128-cbc', sessionKeyBuffer, ivBuffer);
      decipher.setAutoPadding(true);

      // 解密
      let decrypted = decipher.update(encryptedDataBuffer, null, 'utf8');
      decrypted += decipher.final('utf8');

      const userInfo = JSON.parse(decrypted);
      
      // 验证appId
      if (userInfo.watermark.appid !== this.appId) {
        throw new Error('用户信息解密失败：appId不匹配');
      }

      return {
        openid: userInfo.openId,
        nickname: userInfo.nickName,
        avatarUrl: userInfo.avatarUrl,
        gender: userInfo.gender,
        country: userInfo.country,
        province: userInfo.province,
        city: userInfo.city,
        language: userInfo.language
      };
    } catch (error) {
      console.error('❌ 用户信息解密失败:', error.message);
      throw new Error('用户信息解密失败');
    }
  }

  /**
   * 获取微信访问令牌
   * @returns {Promise<string>} 访问令牌
   */
  async getAccessToken() {
    try {
      const url = `${this.baseUrl}/cgi-bin/token`;
      const params = {
        grant_type: 'client_credential',
        appid: this.appId,
        secret: this.secret
      };

      const response = await axios.get(url, { params });
      const data = response.data;

      if (data.errcode) {
        throw new Error(`获取访问令牌失败: ${data.errmsg} (${data.errcode})`);
      }

      return data.access_token;
    } catch (error) {
      console.error('❌ 获取微信访问令牌失败:', error.message);
      throw error;
    }
  }

  /**
   * 发送模板消息
   * @param {string} openid - 用户openid
   * @param {string} templateId - 模板ID
   * @param {Object} data - 模板数据
   * @param {string} page - 跳转页面
   * @returns {Promise<boolean>} 发送结果
   */
  async sendTemplateMessage(openid, templateId, data, page = '') {
    try {
      const accessToken = await this.getAccessToken();
      const url = `${this.baseUrl}/cgi-bin/message/wxopen/template/send?access_token=${accessToken}`;

      const messageData = {
        touser: openid,
        template_id: templateId,
        page: page,
        data: data
      };

      const response = await axios.post(url, messageData);
      const result = response.data;

      if (result.errcode === 0) {
        console.log('✅ 模板消息发送成功');
        return true;
      } else {
        console.error('❌ 模板消息发送失败:', result.errmsg);
        return false;
      }
    } catch (error) {
      console.error('❌ 发送模板消息失败:', error.message);
      return false;
    }
  }
}

module.exports = new WechatService();

