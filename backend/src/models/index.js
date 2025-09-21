/**
 * 模型关联配置文件
 * 定义所有模型之间的关联关系
 */

const { sequelize } = require('../config/database');

// 导入所有模型
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');
const Cart = require('./Cart');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Address = require('./Address');

// 定义模型关联关系

// 用户与购物车：一对多
User.hasMany(Cart, {
  foreignKey: 'user_id',
  as: 'carts'
});
Cart.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 用户与订单：一对多
User.hasMany(Order, {
  foreignKey: 'user_id',
  as: 'orders'
});
Order.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 用户与地址：一对多
User.hasMany(Address, {
  foreignKey: 'user_id',
  as: 'addresses'
});
Address.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 分类与商品：一对多
Category.hasMany(Product, {
  foreignKey: 'category_id',
  as: 'products'
});
Product.belongsTo(Category, {
  foreignKey: 'category_id',
  as: 'category'
});

// 商品与购物车：一对多
Product.hasMany(Cart, {
  foreignKey: 'product_id',
  as: 'carts'
});
Cart.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product'
});

// 订单与订单商品：一对多
Order.hasMany(OrderItem, {
  foreignKey: 'order_id',
  as: 'items'
});
OrderItem.belongsTo(Order, {
  foreignKey: 'order_id',
  as: 'order'
});

// 商品与订单商品：一对多
Product.hasMany(OrderItem, {
  foreignKey: 'product_id',
  as: 'orderItems'
});
OrderItem.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product'
});

// 导出所有模型和数据库连接
module.exports = {
  sequelize,
  User,
  Category,
  Product,
  Cart,
  Order,
  OrderItem,
  Address
};

