# 🍓 草莓电商项目快速设置指南

## 📋 项目概述

这是一个完整的草莓电商微信小程序项目，包含前端小程序和后端API服务。

## 🚀 快速开始

### 1. 环境要求

- **Node.js**: v16+ LTS
- **MySQL**: v5.7+
- **微信开发者工具**: 最新版本
- **微信小程序账号**: 已注册并获取AppID

### 2. 后端设置

#### 2.1 安装依赖

```bash
cd backend
npm install
```

#### 2.2 配置环境变量

复制环境变量模板：

```bash
cp env.example .env
```

编辑 `.env` 文件，填入您的配置：

```bash
# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=strawberry_ecommerce
DB_PORT=3306

# 微信配置
WECHAT_APPID=your_wechat_appid
WECHAT_APPSECRET=your_wechat_appsecret
WECHAT_MCHID=your_wechat_mchid
WECHAT_API_KEY=your_wechat_api_key
WECHAT_NOTIFY_URL=http://yourdomain.com/api/payment/wechat/notify

# JWT配置
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1h
```

#### 2.3 创建数据库

```sql
CREATE DATABASE strawberry_ecommerce CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 2.4 设置测试数据

```bash
# 完整设置（推荐）
npm run setup-test-data

# 或分步执行
npm run setup-db-only      # 仅初始化数据库
npm run setup-images-only  # 仅生成图片
```

#### 2.5 启动后端服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

后端服务将在 `http://localhost:3000` 启动。

### 3. 前端设置

#### 3.1 配置小程序

1. 打开微信开发者工具
2. 导入项目，选择 `miniprogram` 目录
3. 填入您的AppID

#### 3.2 配置API地址

编辑 `miniprogram/utils/config.js`：

```javascript
const config = {
  // 开发环境
  development: {
    apiBaseUrl: 'http://localhost:3000/api',
    // 其他配置...
  },
  
  // 生产环境
  production: {
    apiBaseUrl: 'https://yourdomain.com/api',
    // 其他配置...
  }
};
```

#### 3.3 编译运行

在微信开发者工具中点击"编译"，即可预览小程序。

## 📊 测试数据说明

### 商品数据 (30个)

| 分类 | 商品数量 | 示例商品 |
|------|----------|----------|
| 新鲜草莓 | 8个 | 红颜草莓、奶油草莓、章姬草莓 |
| 有机草莓 | 4个 | 有机红颜、有机奶油、有机章姬 |
| 礼品包装 | 4个 | 精品礼盒、豪华礼盒、情侣礼盒 |
| 当季热卖 | 4个 | 特价草莓、热销红颜、爆款奶油 |
| 新品上市 | 4个 | 新品红颜、新品奶油、新品章姬 |
| 进口草莓 | 3个 | 日本进口、韩国进口、美国进口 |
| 冷冻草莓 | 2个 | 冷冻草莓粒、冷冻草莓片 |
| 草莓制品 | 1个 | 草莓果酱 |

### 用户数据 (5个)

- 测试用户，包含完整的用户信息
- 购物车数据
- 订单数据
- 收货地址

### 轮播图数据 (5个)

- 首页轮播图
- 包含跳转链接
- 符合小程序尺寸要求

## 🖼️ 图片规格

所有图片都符合微信小程序要求：

| 类型 | 尺寸 | 用途 |
|------|------|------|
| 商品主图 | 400x400px | 商品列表展示 |
| 商品轮播图 | 400x400px | 商品详情轮播 |
| 商品详情图 | 750x750px | 商品详情展示 |
| 首页轮播图 | 750x300px | 首页轮播展示 |
| 分类图标 | 100x100px | 分类页面展示 |
| TabBar图标 | 81x81px | 底部导航栏 |
| 用户头像 | 100x100px | 用户信息展示 |

## 🔧 开发工具

### 后端开发

```bash
# 安装依赖
npm install

# 开发模式（自动重启）
npm run dev

# 生成测试图片
npm run generate-images

# 设置测试数据
npm run setup-test-data
```

### 前端开发

1. 使用微信开发者工具
2. 支持实时预览
3. 支持真机调试
4. 支持云开发

## 📱 功能特性

### 用户功能
- ✅ 微信登录
- ✅ 用户信息管理
- ✅ 收货地址管理

### 商品功能
- ✅ 商品列表展示
- ✅ 商品分类筛选
- ✅ 商品搜索
- ✅ 商品详情展示

### 购物功能
- ✅ 购物车管理
- ✅ 订单创建
- ✅ 订单管理
- ✅ 微信支付

### 管理功能
- ✅ 商品管理
- ✅ 订单管理
- ✅ 用户管理
- ✅ 数据统计

## 🚀 部署指南

### 后端部署

1. **服务器配置**
   - 安装Node.js v16+
   - 安装MySQL v5.7+
   - 安装PM2进程管理器

2. **代码部署**
   ```bash
   # 上传代码到服务器
   scp -r backend/ user@server:/path/to/project/
   
   # 安装依赖
   cd backend && npm install --production
   
   # 启动服务
   pm2 start src/app.js --name strawberry-api
   ```

3. **数据库配置**
   - 创建生产数据库
   - 导入表结构
   - 配置数据库连接

4. **Nginx配置**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location /api {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

### 前端部署

1. **微信开发者工具**
   - 点击"上传"
   - 填写版本号和备注
   - 提交审核

2. **小程序后台**
   - 提交审核
   - 发布上线

## 🐛 常见问题

### 后端问题

**Q: 数据库连接失败**
A: 检查数据库配置，确认MySQL服务运行正常

**Q: 微信登录失败**
A: 检查AppID和AppSecret配置是否正确

**Q: 支付功能异常**
A: 检查微信支付配置，确认商户号和API密钥

### 前端问题

**Q: 小程序无法加载**
A: 检查网络连接，确认API地址配置正确

**Q: 图片显示异常**
A: 检查图片URL，确认图片服务器可访问

**Q: 登录功能异常**
A: 检查微信开发者工具配置，确认AppID正确

## 📞 技术支持

如有问题，请检查：

1. **环境配置**: Node.js、MySQL版本是否正确
2. **网络连接**: 确保网络连接正常
3. **权限设置**: 确认文件读写权限
4. **配置信息**: 检查所有配置项是否正确

## 📝 更新日志

### v1.0.0 (2023-12-01)
- ✅ 完成基础功能开发
- ✅ 添加测试数据
- ✅ 完善文档说明
- ✅ 优化用户体验

## 🎯 下一步计划

- [ ] 添加商品评价功能
- [ ] 实现优惠券系统
- [ ] 添加积分系统
- [ ] 优化搜索功能
- [ ] 添加推荐算法
- [ ] 实现数据统计
- [ ] 添加消息推送
- [ ] 优化性能

---

**祝您使用愉快！** 🍓

