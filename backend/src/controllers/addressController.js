/**
 * 地址控制器
 * 处理收货地址相关的HTTP请求
 */

const addressService = require('../services/addressService');

class AddressController {
  /**
   * 获取用户地址列表
   * GET /api/addresses
   */
  async getUserAddresses(ctx) {
    try {
      const userId = ctx.state.user.id;
      
      const addresses = await addressService.getUserAddresses(userId);
      
      ctx.success(addresses, '获取地址列表成功');
    } catch (error) {
      console.error('❌ 获取地址列表失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 获取地址详情
   * GET /api/addresses/:id
   */
  async getAddressById(ctx) {
    try {
      const userId = ctx.state.user.id;
      const addressId = parseInt(ctx.params.id);

      if (isNaN(addressId)) {
        return ctx.error('地址ID格式错误', 400);
      }

      const address = await addressService.getAddressById(addressId, userId);
      
      ctx.success(address, '获取地址详情成功');
    } catch (error) {
      console.error('❌ 获取地址详情失败:', error.message);
      
      if (error.message === '地址不存在') {
        ctx.error(error.message, 404);
      } else {
        ctx.error(error.message, 500);
      }
    }
  }

  /**
   * 创建新地址
   * POST /api/addresses
   */
  async createAddress(ctx) {
    try {
      const userId = ctx.state.user.id;
      const {
        name,
        tel,
        province,
        city,
        county,
        detail,
        postalCode,
        isDefault
      } = ctx.request.body;

      const addressData = {
        name,
        tel,
        province,
        city,
        county,
        detail,
        postalCode,
        isDefault
      };

      const address = await addressService.createAddress(userId, addressData);
      
      ctx.success(address, '地址创建成功');
    } catch (error) {
      console.error('❌ 创建地址失败:', error.message);
      ctx.error(error.message, 500);
    }
  }

  /**
   * 更新地址
   * PUT /api/addresses/:id
   */
  async updateAddress(ctx) {
    try {
      const userId = ctx.state.user.id;
      const addressId = parseInt(ctx.params.id);
      const updateData = ctx.request.body;

      if (isNaN(addressId)) {
        return ctx.error('地址ID格式错误', 400);
      }

      const address = await addressService.updateAddress(addressId, userId, updateData);
      
      ctx.success(address, '地址更新成功');
    } catch (error) {
      console.error('❌ 更新地址失败:', error.message);
      
      if (error.message === '地址不存在') {
        ctx.error(error.message, 404);
      } else {
        ctx.error(error.message, 500);
      }
    }
  }

  /**
   * 删除地址
   * DELETE /api/addresses/:id
   */
  async deleteAddress(ctx) {
    try {
      const userId = ctx.state.user.id;
      const addressId = parseInt(ctx.params.id);

      if (isNaN(addressId)) {
        return ctx.error('地址ID格式错误', 400);
      }

      await addressService.deleteAddress(addressId, userId);
      
      ctx.success(null, '地址删除成功');
    } catch (error) {
      console.error('❌ 删除地址失败:', error.message);
      
      if (error.message === '地址不存在') {
        ctx.error(error.message, 404);
      } else {
        ctx.error(error.message, 500);
      }
    }
  }

  /**
   * 设置默认地址
   * PUT /api/addresses/:id/default
   */
  async setDefaultAddress(ctx) {
    try {
      const userId = ctx.state.user.id;
      const addressId = parseInt(ctx.params.id);

      if (isNaN(addressId)) {
        return ctx.error('地址ID格式错误', 400);
      }

      await addressService.setDefaultAddress(addressId, userId);
      
      ctx.success(null, '默认地址设置成功');
    } catch (error) {
      console.error('❌ 设置默认地址失败:', error.message);
      
      if (error.message === '地址不存在') {
        ctx.error(error.message, 404);
      } else {
        ctx.error(error.message, 500);
      }
    }
  }

  /**
   * 获取默认地址
   * GET /api/addresses/default
   */
  async getDefaultAddress(ctx) {
    try {
      const userId = ctx.state.user.id;
      
      const address = await addressService.getDefaultAddress(userId);
      
      ctx.success(address, '获取默认地址成功');
    } catch (error) {
      console.error('❌ 获取默认地址失败:', error.message);
      ctx.error(error.message, 500);
    }
  }
}

module.exports = new AddressController();

