# 🔄 微信支付迁移指南：从 tenpay 到 wechatpay-node-v3

## 📋 迁移概述

本项目已成功从 `tenpay` 迁移到腾讯官方推荐的 `wechatpay-node-v3` SDK，使用微信支付API v3，提供更安全、更稳定的支付服务。

## 🚀 主要变更

### 1. 依赖包更新

**之前 (tenpay):**
```json
{
  "dependencies": {
    "tenpay": "^4.0.0"
  }
}
```

**现在 (wechatpay-node-v3):**
```json
{
  "dependencies": {
    "wechatpay-node-v3": "^1.2.0"
  }
}
```

### 2. 环境变量配置

**之前:**
```bash
WECHAT_MCHID=your_merchant_id
WECHAT_KEY=your_merchant_key
WECHAT_NOTIFY_URL=https://yourdomain.com/api/payment/notify
```

**现在:**
```bash
WECHAT_MCHID=your_merchant_id
WECHAT_PRIVATE_KEY_PATH=./cert/apiclient_key.pem
WECHAT_CERT_SERIAL_NO=your_cert_serial_no
WECHAT_NOTIFY_URL=https://yourdomain.com/api/payment/notify
```

### 3. 支付服务重构

#### 初始化方式

**之前 (tenpay):**
```javascript
const Tenpay = require('tenpay');
const api = new Tenpay({
  appid: process.env.WECHAT_APPID,
  mchid: process.env.WECHAT_MCHID,
  partnerKey: process.env.WECHAT_API_KEY,
  notify_url: process.env.WECHAT_NOTIFY_URL
});
```

**现在 (wechatpay-node-v3):**
```javascript
const WechatPay = require('wechatpay-node-v3');
const fs = require('fs');

const api = new WechatPay({
  appid: process.env.WECHAT_APPID,
  mchid: process.env.WECHAT_MCHID,
  privateKey: fs.readFileSync(process.env.WECHAT_PRIVATE_KEY_PATH),
  serial_no: process.env.WECHAT_CERT_SERIAL_NO,
  notify_url: process.env.WECHAT_NOTIFY_URL
});
```

#### 统一下单

**之前 (tenpay):**
```javascript
const result = await api.unifiedorder({
  openid: openid,
  body: '商品描述',
  out_trade_no: orderNo,
  total_fee: totalFee,
  trade_type: 'JSAPI'
});
```

**现在 (wechatpay-node-v3):**
```javascript
const result = await api.transactions_jsapi({
  appid: this.config.appid,
  mchid: this.config.mchid,
  description: '商品描述',
  out_trade_no: orderNo,
  notify_url: this.config.notify_url,
  amount: {
    total: totalFee,
    currency: 'CNY'
  },
  payer: {
    openid: openid
  }
});
```

#### 支付回调处理

**之前 (tenpay):**
```javascript
// XML格式回调
const isValidSign = api.checkSign(notifyData);
const xmlResponse = '<xml><return_code><![CDATA[SUCCESS]]></return_code></xml>';
```

**现在 (wechatpay-node-v3):**
```javascript
// JSON格式回调
const isValid = api.verifySignature(
  headers['wechatpay-signature'],
  headers['wechatpay-timestamp'],
  headers['wechatpay-nonce'],
  JSON.stringify(body),
  headers['wechatpay-serial']
);
const decryptedData = api.decryptResource(body.resource);
const jsonResponse = { code: 'SUCCESS', message: 'OK' };
```

## 🔧 配置要求

### 1. 证书文件

需要从微信支付商户平台下载API证书：

1. 登录 [微信支付商户平台](https://pay.weixin.qq.com/)
2. 进入 "账户中心" → "API安全" → "API证书"
3. 下载证书文件：
   - `apiclient_key.pem` (私钥文件)
   - `apiclient_cert.pem` (证书文件)
4. 将证书文件放置在 `backend/cert/` 目录下

### 2. 证书序列号

在商户平台的API证书页面可以找到证书序列号，需要配置到环境变量中。

### 3. 目录结构

```
backend/
├── cert/
│   ├── apiclient_key.pem    # 商户API证书私钥
│   └── apiclient_cert.pem   # 商户API证书
├── src/
│   ├── services/
│   │   └── paymentService.js # 支付服务
│   └── controllers/
│       └── paymentController.js # 支付控制器
└── .env                     # 环境变量配置
```

## 📱 API接口变更

### 1. 支付回调接口

**之前:**
```
POST /api/payment/notify
Content-Type: application/xml
```

**现在:**
```
POST /api/payment/notify
Content-Type: application/json
```

### 2. 新增退款接口

```javascript
POST /api/payment/refund
{
  "orderNo": "订单号",
  "refundAmount": 100.00,
  "reason": "退款原因"
}
```

## 🔒 安全性提升

### 1. 签名算法

- **之前**: MD5签名
- **现在**: SHA256-RSA签名，更安全

### 2. 数据格式

- **之前**: XML格式
- **现在**: JSON格式，更易处理

### 3. 证书验证

- **之前**: 使用API密钥
- **现在**: 使用API证书，安全性更高

## 🚀 新功能特性

### 1. 退款功能

```javascript
// 申请退款
const result = await paymentService.refund(
  orderNo,           // 订单号
  refundAmount,      // 退款金额（分）
  '用户申请退款'      // 退款原因
);
```

### 2. 更好的错误处理

```javascript
try {
  const result = await api.transactions_jsapi(params);
} catch (error) {
  console.error('支付失败:', error.message);
  // 更详细的错误信息
}
```

### 3. 自动签名验证

SDK自动处理签名生成和验证，减少手动处理错误。

## 📋 迁移检查清单

- [ ] 更新 `package.json` 依赖
- [ ] 配置环境变量
- [ ] 下载并配置API证书
- [ ] 更新支付服务代码
- [ ] 更新支付控制器代码
- [ ] 测试支付功能
- [ ] 测试支付回调
- [ ] 测试退款功能
- [ ] 更新文档

## 🧪 测试建议

### 1. 开发环境测试

```bash
# 安装依赖
npm install

# 启动服务
npm run dev

# 测试支付接口
curl -X POST http://localhost:3000/api/payment/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"orderId": 1}'
```

### 2. 生产环境部署

1. 确保证书文件正确配置
2. 验证环境变量设置
3. 测试支付回调URL可访问
4. 监控支付日志

## ⚠️ 注意事项

1. **证书安全**: 证书文件包含敏感信息，不要提交到版本控制系统
2. **环境隔离**: 开发、测试、生产环境使用不同的证书
3. **备份**: 定期备份证书文件
4. **监控**: 设置支付异常监控和告警

## 📞 技术支持

如遇到问题，请参考：

- [微信支付API v3文档](https://pay.weixin.qq.com/wiki/doc/apiv3/index.shtml)
- [wechatpay-node-v3 GitHub](https://github.com/wechatpay-apiv3/wechatpay-node)
- [微信支付商户平台](https://pay.weixin.qq.com/)

---

**迁移完成！** 🎉 现在您可以使用更安全、更稳定的微信支付API v3服务了。

