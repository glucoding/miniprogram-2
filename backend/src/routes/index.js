/**
 * 路由配置
 * 统一管理所有API路由
 */

const Router = require('koa-router');
const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const cartController = require('../controllers/cartController');
const orderController = require('../controllers/orderController');
const addressController = require('../controllers/addressController');
const paymentController = require('../controllers/paymentController');
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/auth');

const router = new Router();

// 认证相关路由
const authRouter = new Router({ prefix: '/auth' });
authRouter.post('/login', authController.login);
authRouter.get('/user', authMiddleware, authController.getUserInfo);
authRouter.put('/user', authMiddleware, authController.updateUserInfo);
authRouter.post('/refresh', authMiddleware, authController.refreshToken);
authRouter.post('/logout', authMiddleware, authController.logout);
authRouter.get('/verify', authMiddleware, authController.verifyToken);

// 商品相关路由
const productRouter = new Router({ prefix: '/products' });
productRouter.get('/', optionalAuthMiddleware, productController.getProducts);
productRouter.get('/hot', optionalAuthMiddleware, productController.getHotProducts);
productRouter.get('/new', optionalAuthMiddleware, productController.getNewProducts);
productRouter.get('/recommended', optionalAuthMiddleware, productController.getRecommendedProducts);
productRouter.get('/search', optionalAuthMiddleware, productController.searchProducts);
productRouter.get('/:id', optionalAuthMiddleware, productController.getProductById);

// 分类相关路由
const categoryRouter = new Router({ prefix: '/categories' });
categoryRouter.get('/', productController.getCategories);
categoryRouter.get('/tree', productController.getCategoryTree);

// 购物车相关路由
const cartRouter = new Router({ prefix: '/cart' });
cartRouter.get('/', authMiddleware, cartController.getCart);
cartRouter.post('/', authMiddleware, cartController.addToCart);
cartRouter.put('/:id', authMiddleware, cartController.updateCartItem);
cartRouter.delete('/:id', authMiddleware, cartController.removeFromCart);
cartRouter.delete('/batch', authMiddleware, cartController.batchRemoveFromCart);
cartRouter.put('/:id/select', authMiddleware, cartController.toggleCartItemSelection);
cartRouter.put('/select-all', authMiddleware, cartController.toggleAllCartItems);
cartRouter.delete('/clear', authMiddleware, cartController.clearCart);
cartRouter.get('/stats', authMiddleware, cartController.getCartStats);

// 订单相关路由
const orderRouter = new Router({ prefix: '/orders' });
orderRouter.post('/', authMiddleware, orderController.createOrder);
orderRouter.get('/', authMiddleware, orderController.getUserOrders);
orderRouter.get('/stats', authMiddleware, orderController.getOrderStats);
orderRouter.get('/:id', authMiddleware, orderController.getOrderById);
orderRouter.put('/:id/cancel', authMiddleware, orderController.cancelOrder);
orderRouter.put('/:id/confirm', authMiddleware, orderController.confirmReceipt);
orderRouter.put('/:id/shipping', authMiddleware, orderController.updateShippingInfo);

// 地址相关路由
const addressRouter = new Router({ prefix: '/addresses' });
addressRouter.get('/', authMiddleware, addressController.getUserAddresses);
addressRouter.get('/default', authMiddleware, addressController.getDefaultAddress);
addressRouter.get('/:id', authMiddleware, addressController.getAddressById);
addressRouter.post('/', authMiddleware, addressController.createAddress);
addressRouter.put('/:id', authMiddleware, addressController.updateAddress);
addressRouter.delete('/:id', authMiddleware, addressController.deleteAddress);
addressRouter.put('/:id/default', authMiddleware, addressController.setDefaultAddress);

// 支付相关路由
const paymentRouter = new Router({ prefix: '/payment' });
paymentRouter.post('/create', authMiddleware, paymentController.createPayment);
paymentRouter.post('/notify', paymentController.handlePaymentNotify);
paymentRouter.get('/result/:orderNo', authMiddleware, paymentController.queryPaymentResult);
paymentRouter.get('/success', paymentController.paymentSuccess);

// 注册所有路由
router.use('/api', authRouter.routes(), authRouter.allowedMethods());
router.use('/api', productRouter.routes(), productRouter.allowedMethods());
router.use('/api', categoryRouter.routes(), categoryRouter.allowedMethods());
router.use('/api', cartRouter.routes(), cartRouter.allowedMethods());
router.use('/api', orderRouter.routes(), orderRouter.allowedMethods());
router.use('/api', addressRouter.routes(), addressRouter.allowedMethods());
router.use('/api', paymentRouter.routes(), paymentRouter.allowedMethods());

// 健康检查路由
router.get('/health', async (ctx) => {
  ctx.body = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: '草莓电商后端服务运行正常'
  };
});

// API文档路由
router.get('/api', async (ctx) => {
  ctx.body = {
    name: '草莓电商微信小程序后端API',
    version: '1.0.0',
    description: '提供商品、订单、支付等电商功能',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      categories: '/api/categories',
      cart: '/api/cart',
      orders: '/api/orders',
      addresses: '/api/addresses',
      payment: '/api/payment'
    }
  };
});

module.exports = router;

