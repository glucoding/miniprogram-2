# 测试数据设置脚本

这个目录包含了用于设置草莓电商项目测试数据的脚本。

## 📁 文件说明

- `setup_test_data.js` - 主设置脚本，用于执行数据库初始化和图片生成
- `generate_images.js` - 图片生成脚本，生成符合小程序尺寸要求的测试图片
- `test_data.sql` - 基础测试数据SQL文件
- `test_data_with_images.sql` - 包含图片URL的测试数据SQL文件

## 🚀 快速开始

### 1. 环境准备

确保已安装以下软件：
- Node.js (v16+)
- MySQL (v5.7+)
- 已创建数据库 `strawberry_ecommerce`

### 2. 配置环境变量

创建 `.env` 文件（如果还没有）：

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

### 3. 运行设置脚本

```bash
# 进入脚本目录
cd backend/scripts

# 完整设置（推荐）
node setup_test_data.js

# 仅初始化数据库
node setup_test_data.js --db-only

# 仅生成图片
node setup_test_data.js --images-only

# 显示帮助
node setup_test_data.js --help
```

## 📊 测试数据内容

### 商品数据 (30个)
- **新鲜草莓类** (8个): 红颜草莓、奶油草莓、章姬草莓等
- **有机草莓类** (4个): 有机红颜、有机奶油、有机章姬等
- **礼品包装类** (4个): 精品礼盒、豪华礼盒、情侣礼盒等
- **当季热卖类** (4个): 特价草莓、热销红颜、爆款奶油等
- **新品上市类** (4个): 新品红颜、新品奶油、新品章姬等
- **进口草莓类** (3个): 日本进口、韩国进口、美国进口
- **冷冻草莓类** (2个): 冷冻草莓粒、冷冻草莓片
- **草莓制品类** (1个): 草莓果酱

### 分类数据 (8个)
- 新鲜草莓、有机草莓、礼品包装、当季热卖
- 新品上市、进口草莓、冷冻草莓、草莓制品

### 用户数据 (5个)
- 测试用户，包含完整的用户信息

### 订单数据 (3个)
- 不同状态的测试订单，包含订单商品

### 轮播图数据 (5个)
- 首页轮播图，包含跳转链接

## 🖼️ 图片规格

所有图片都符合微信小程序的要求：

### 商品图片
- **主图**: 400x400px
- **轮播图**: 400x400px (每个商品3张)
- **详情图**: 750x750px

### 轮播图
- **尺寸**: 750x300px
- **用途**: 首页轮播展示

### 分类图标
- **尺寸**: 100x100px
- **用途**: 分类页面展示

### TabBar图标
- **尺寸**: 81x81px
- **用途**: 底部导航栏

### 用户头像
- **尺寸**: 100x100px
- **用途**: 用户信息展示

## 🎨 图片生成说明

图片生成脚本使用SVG格式，具有以下特点：

1. **矢量图形**: 支持任意缩放，清晰度无损
2. **渐变效果**: 使用线性渐变，视觉效果更佳
3. **圆角设计**: 符合现代UI设计趋势
4. **颜色主题**: 使用项目统一的颜色方案
5. **文字标签**: 每个图片都包含相应的文字标识

## 🔧 自定义配置

### 修改图片尺寸

编辑 `generate_images.js` 文件中的 `imageSizes` 对象：

```javascript
const imageSizes = {
  productMain: { width: 400, height: 400 },  // 商品主图
  productSlide: { width: 400, height: 400 }, // 商品轮播图
  banner: { width: 750, height: 300 },       // 轮播图
  // ... 其他尺寸
};
```

### 修改颜色主题

编辑 `generate_images.js` 文件中的 `colors` 对象：

```javascript
const colors = {
  primary: '#ff6b6b',    // 主色调
  secondary: '#4ecdc4',  // 辅助色
  // ... 其他颜色
};
```

### 添加新商品

编辑 `test_data_with_images.sql` 文件，在 `INSERT INTO products` 语句中添加新商品：

```sql
INSERT INTO products (name, description, category_id, price, ...) VALUES
-- 现有商品...
('新商品名称', '商品描述', 1, 29.90, ...);
```

## 🐛 故障排除

### 数据库连接失败
1. 检查MySQL服务是否运行
2. 验证数据库配置信息
3. 确认数据库用户权限

### 图片生成失败
1. 检查Node.js版本 (需要v16+)
2. 确认文件写入权限
3. 检查磁盘空间

### SQL执行失败
1. 检查数据库是否存在
2. 验证表结构是否正确
3. 确认数据是否已存在

## 📝 注意事项

1. **数据清理**: 脚本会清空现有数据，请谨慎使用
2. **图片存储**: 生成的图片存储在 `backend/public/images/` 目录
3. **URL格式**: 使用placeholder.com生成占位符图片
4. **生产环境**: 请勿在生产环境使用测试数据

## 🔄 更新数据

如需更新测试数据：

1. 修改SQL文件
2. 重新运行设置脚本
3. 或使用 `--db-only` 选项仅更新数据库

## 📞 技术支持

如有问题，请检查：
1. 环境配置是否正确
2. 数据库连接是否正常
3. 文件权限是否足够
4. 网络连接是否稳定

