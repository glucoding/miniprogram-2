/**
 * 地址服务
 * 处理收货地址相关的业务逻辑
 */

const { Address, sequelize } = require('../models');

class AddressService {
  /**
   * 获取用户地址列表
   * @param {number} userId - 用户ID
   * @returns {Promise<Array>} 地址列表
   */
  async getUserAddresses(userId) {
    try {
      const addresses = await Address.findAll({
        where: { user_id: userId },
        order: [['is_default', 'DESC'], ['created_at', 'DESC']]
      });

      return addresses;
    } catch (error) {
      console.error('❌ 获取用户地址列表失败:', error.message);
      throw error;
    }
  }

  /**
   * 根据ID获取地址详情
   * @param {number} addressId - 地址ID
   * @param {number} userId - 用户ID
   * @returns {Promise<Object>} 地址详情
   */
  async getAddressById(addressId, userId) {
    try {
      const address = await Address.findOne({
        where: {
          id: addressId,
          user_id: userId
        }
      });

      if (!address) {
        throw new Error('地址不存在');
      }

      return address;
    } catch (error) {
      console.error('❌ 获取地址详情失败:', error.message);
      throw error;
    }
  }

  /**
   * 创建新地址
   * @param {number} userId - 用户ID
   * @param {Object} addressData - 地址数据
   * @returns {Promise<Object>} 创建的地址
   */
  async createAddress(userId, addressData) {
    const transaction = await sequelize.transaction();
    
    try {
      const {
        name,
        tel,
        province,
        city,
        county,
        detail,
        postalCode,
        isDefault = false
      } = addressData;

      // 验证必要字段
      if (!name || !tel || !province || !city || !county || !detail) {
        throw new Error('请填写完整的地址信息');
      }

      // 验证手机号格式
      const phoneRegex = /^1[3-9]\d{9}$/;
      if (!phoneRegex.test(tel)) {
        throw new Error('手机号格式不正确');
      }

      // 如果设置为默认地址，先取消其他默认地址
      if (isDefault) {
        await Address.update(
          { is_default: false },
          {
            where: { user_id: userId },
            transaction
          }
        );
      }

      // 创建新地址
      const address = await Address.create({
        user_id: userId,
        name,
        tel,
        province,
        city,
        county,
        detail,
        postal_code: postalCode,
        is_default: isDefault
      }, { transaction });

      await transaction.commit();
      
      console.log(`✅ 地址创建成功，用户${userId}，地址${address.id}`);
      
      return address;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 创建地址失败:', error.message);
      throw error;
    }
  }

  /**
   * 更新地址
   * @param {number} addressId - 地址ID
   * @param {number} userId - 用户ID
   * @param {Object} updateData - 更新数据
   * @returns {Promise<Object>} 更新后的地址
   */
  async updateAddress(addressId, userId, updateData) {
    const transaction = await sequelize.transaction();
    
    try {
      const address = await Address.findOne({
        where: {
          id: addressId,
          user_id: userId
        },
        transaction
      });

      if (!address) {
        throw new Error('地址不存在');
      }

      const {
        name,
        tel,
        province,
        city,
        county,
        detail,
        postalCode,
        isDefault
      } = updateData;

      // 验证必要字段
      if (name || tel || province || city || county || detail) {
        if (!name || !tel || !province || !city || !county || !detail) {
          throw new Error('请填写完整的地址信息');
        }
      }

      // 验证手机号格式
      if (tel) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(tel)) {
          throw new Error('手机号格式不正确');
        }
      }

      // 如果设置为默认地址，先取消其他默认地址
      if (isDefault === true) {
        await Address.update(
          { is_default: false },
          {
            where: { 
              user_id: userId,
              id: { [sequelize.Op.ne]: addressId }
            },
            transaction
          }
        );
      }

      // 更新地址
      const updateFields = {};
      if (name !== undefined) updateFields.name = name;
      if (tel !== undefined) updateFields.tel = tel;
      if (province !== undefined) updateFields.province = province;
      if (city !== undefined) updateFields.city = city;
      if (county !== undefined) updateFields.county = county;
      if (detail !== undefined) updateFields.detail = detail;
      if (postalCode !== undefined) updateFields.postal_code = postalCode;
      if (isDefault !== undefined) updateFields.is_default = isDefault;

      await address.update(updateFields, { transaction });

      await transaction.commit();
      
      console.log(`✅ 地址更新成功，用户${userId}，地址${addressId}`);
      
      return address;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 更新地址失败:', error.message);
      throw error;
    }
  }

  /**
   * 删除地址
   * @param {number} addressId - 地址ID
   * @param {number} userId - 用户ID
   * @returns {Promise<boolean>} 删除结果
   */
  async deleteAddress(addressId, userId) {
    try {
      const address = await Address.findOne({
        where: {
          id: addressId,
          user_id: userId
        }
      });

      if (!address) {
        throw new Error('地址不存在');
      }

      await address.destroy();
      
      console.log(`✅ 地址删除成功，用户${userId}，地址${addressId}`);
      
      return true;
    } catch (error) {
      console.error('❌ 删除地址失败:', error.message);
      throw error;
    }
  }

  /**
   * 设置默认地址
   * @param {number} addressId - 地址ID
   * @param {number} userId - 用户ID
   * @returns {Promise<boolean>} 设置结果
   */
  async setDefaultAddress(addressId, userId) {
    const transaction = await sequelize.transaction();
    
    try {
      const address = await Address.findOne({
        where: {
          id: addressId,
          user_id: userId
        },
        transaction
      });

      if (!address) {
        throw new Error('地址不存在');
      }

      // 取消其他默认地址
      await Address.update(
        { is_default: false },
        {
          where: { 
            user_id: userId,
            id: { [sequelize.Op.ne]: addressId }
          },
          transaction
        }
      );

      // 设置当前地址为默认
      await address.update({ is_default: true }, { transaction });

      await transaction.commit();
      
      console.log(`✅ 默认地址设置成功，用户${userId}，地址${addressId}`);
      
      return true;
    } catch (error) {
      await transaction.rollback();
      console.error('❌ 设置默认地址失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取用户默认地址
   * @param {number} userId - 用户ID
   * @returns {Promise<Object|null>} 默认地址
   */
  async getDefaultAddress(userId) {
    try {
      const address = await Address.findOne({
        where: {
          user_id: userId,
          is_default: true
        }
      });

      return address;
    } catch (error) {
      console.error('❌ 获取默认地址失败:', error.message);
      throw error;
    }
  }
}

module.exports = new AddressService();

