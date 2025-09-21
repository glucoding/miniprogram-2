# 🗄️ 草莓电商数据库设计文档

## 📋 概述

本文档描述了草莓电商微信小程序项目的MySQL数据库设计，包含完整的表结构、索引、约束和初始数据。

## 📁 文件说明

- **`create_database.sql`** - 完整版数据库创建脚本（包含所有功能）
- **`create_database_simple.sql`** - 简化版数据库创建脚本（核心功能）
- **`test_data_with_images.sql`** - 原始测试数据脚本（30个商品 + 相关数据）
- **`test_data_updated.sql`** - 更新版测试数据脚本（与数据库结构完全一致）
- **`verify_data_consistency.sql`** - 数据一致性验证脚本
- **`README.md`** - 数据库设计文档

## 🏗️ 数据库结构

### 核心表 (8个)

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `users` | 用户表 | id, openid, nickname, avatar_url, phone |
| `categories` | 商品分类表 | id, name, parent_id, image, sort_order |
| `products` | 商品表 | id, name, price, stock, main_image, sales_count |
| `carts` | 购物车表 | id, user_id, product_id, quantity, selected |
| `orders` | 订单表 | id, order_no, user_id, total_price, status |
| `order_items` | 订单商品项表 | id, order_id, product_id, quantity, price |
| `addresses` | 收货地址表 | id, user_id, name, tel, province, city, detail |
| `banners` | 轮播图表 | id, title, image, link, sort_order, status |

### 扩展表 (4个)

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `coupons` | 优惠券表 | id, name, type, discount_value, total_count |
| `user_coupons` | 用户优惠券表 | id, user_id, coupon_id, status, used_time |
| `system_configs` | 系统配置表 | id, config_key, config_value, config_type |
| `operation_logs` | 操作日志表 | id, user_id, operation, description, ip_address |

## 🚀 快速开始

### 1. 创建数据库（推荐使用简化版）

```bash
# 登录MySQL
mysql -u root -p

# 执行脚本
source backend/database/create_database_simple.sql
```

### 2. 插入测试数据

```bash
# 执行更新版测试数据脚本（推荐）
source backend/database/test_data_updated.sql

# 或者执行原始测试数据脚本
source backend/database/test_data_with_images.sql
```

### 3. 验证创建结果

```sql
-- 查看所有表
SHOW TABLES;

-- 查看表结构
DESCRIBE products;

-- 查看数据
SELECT COUNT(*) FROM products;
SELECT COUNT(*) FROM categories;

-- 验证数据一致性（推荐）
source backend/database/verify_data_consistency.sql;
```

## 📊 表结构详解

### 用户表 (users)

```sql
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `openid` VARCHAR(50) NOT NULL UNIQUE COMMENT '微信用户唯一标识',
  `nickname` VARCHAR(100) DEFAULT NULL COMMENT '用户昵称',
  `avatar_url` VARCHAR(500) DEFAULT NULL COMMENT '用户头像URL',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号码',
  `gender` TINYINT DEFAULT 0 COMMENT '性别：0-未知，1-男，2-女',
  `session_key` VARCHAR(100) DEFAULT NULL COMMENT '微信会话密钥',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**特点：**
- 使用 `openid` 作为微信用户的唯一标识
- 支持用户基本信息存储
- 包含微信会话密钥用于API调用

### 商品表 (products)

```sql
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(200) NOT NULL COMMENT '商品名称',
  `description` TEXT DEFAULT NULL COMMENT '商品描述',
  `category_id` INT NOT NULL COMMENT '分类ID',
  `price` DECIMAL(10,2) NOT NULL COMMENT '商品价格',
  `original_price` DECIMAL(10,2) DEFAULT NULL COMMENT '商品原价',
  `stock` INT DEFAULT 0 COMMENT '库存数量',
  `main_image` VARCHAR(500) DEFAULT NULL COMMENT '商品主图URL',
  `slideshow_images` JSON DEFAULT NULL COMMENT '商品轮播图URL列表',
  `detail` LONGTEXT DEFAULT NULL COMMENT '商品详情（富文本）',
  `sales_count` INT DEFAULT 0 COMMENT '销量',
  `view_count` INT DEFAULT 0 COMMENT '浏览量',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-下架，1-上架',
  `is_hot` BOOLEAN DEFAULT FALSE COMMENT '是否热门商品',
  `is_new` BOOLEAN DEFAULT FALSE COMMENT '是否新品',
  `sort_order` INT DEFAULT 0 COMMENT '排序权重',
  `weight` DECIMAL(8,2) DEFAULT NULL COMMENT '商品重量（克）',
  `origin` VARCHAR(100) DEFAULT NULL COMMENT '产地',
  `shelf_life` INT DEFAULT NULL COMMENT '保质期（天）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**特点：**
- 支持多图片存储（JSON格式）
- 包含商品属性（重量、产地、保质期）
- 支持热门商品和新品标记
- 包含销量和浏览量统计

### 订单表 (orders)

```sql
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_no` VARCHAR(32) NOT NULL UNIQUE COMMENT '订单号',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `total_price` DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
  `status` TINYINT DEFAULT 1 COMMENT '订单状态：1-待付款，2-待发货，3-待收货，4-已完成，5-已取消',
  `address_snapshot` JSON NOT NULL COMMENT '收货地址快照',
  `message` VARCHAR(500) DEFAULT NULL COMMENT '买家留言',
  `transaction_id` VARCHAR(32) DEFAULT NULL COMMENT '微信支付交易号',
  `pay_time` TIMESTAMP NULL DEFAULT NULL COMMENT '支付时间',
  `delivery_time` TIMESTAMP NULL DEFAULT NULL COMMENT '发货时间',
  `receive_time` TIMESTAMP NULL DEFAULT NULL COMMENT '收货时间',
  `cancel_time` TIMESTAMP NULL DEFAULT NULL COMMENT '取消时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**特点：**
- 订单状态流转管理
- 地址快照保存（防止地址变更影响历史订单）
- 支付时间记录
- 支持订单取消

## 🔗 表关系

### 外键关系

```sql
-- 商品表 -> 分类表
products.category_id -> categories.id

-- 购物车表 -> 用户表、商品表
carts.user_id -> users.id
carts.product_id -> products.id

-- 订单表 -> 用户表
orders.user_id -> users.id

-- 订单商品项表 -> 订单表、商品表
order_items.order_id -> orders.id
order_items.product_id -> products.id

-- 收货地址表 -> 用户表
addresses.user_id -> users.id
```

### 业务关系

1. **用户** → 多个**购物车项** → 多个**商品**
2. **用户** → 多个**订单** → 多个**订单商品项** → 多个**商品**
3. **用户** → 多个**收货地址**
4. **商品** → 属于**分类**
5. **轮播图** → 可跳转到**分类页面**或**商品页面**

## 📈 索引设计

### 主要索引

```sql
-- 用户表索引
INDEX `idx_openid` (`openid`)
INDEX `idx_phone` (`phone`)
INDEX `idx_status` (`status`)

-- 商品表索引
INDEX `idx_category_id` (`category_id`)
INDEX `idx_status` (`status`)
INDEX `idx_is_hot` (`is_hot`)
INDEX `idx_is_new` (`is_new`)
INDEX `idx_sales_count` (`sales_count`)

-- 订单表索引
INDEX `idx_user_id` (`user_id`)
INDEX `idx_order_no` (`order_no`)
INDEX `idx_status` (`status`)
INDEX `idx_pay_time` (`pay_time`)

-- 购物车表索引
UNIQUE KEY `uk_user_product` (`user_id`, `product_id`)
```

### 复合索引

```sql
-- 商品分类状态复合索引
INDEX `idx_products_category_status` ON products(category_id, status)

-- 订单用户状态复合索引
INDEX `idx_orders_user_status` ON orders(user_id, status)

-- 购物车用户选中复合索引
INDEX `idx_carts_user_selected` ON carts(user_id, selected)
```

## 🎯 性能优化

### 1. 查询优化

- 使用合适的索引
- 避免全表扫描
- 使用分页查询
- 合理使用缓存

### 2. 数据优化

- 定期清理过期数据
- 优化图片存储（使用CDN）
- 合理设置字段长度
- 使用合适的数据类型

### 3. 监控指标

- 查询响应时间
- 数据库连接数
- 慢查询日志
- 表空间使用率

## 🔧 维护操作

### 1. 数据备份

```bash
# 备份整个数据库
mysqldump -u root -p strawberry_ecommerce > backup_$(date +%Y%m%d).sql

# 备份特定表
mysqldump -u root -p strawberry_ecommerce products categories > products_backup.sql
```

### 2. 数据恢复

```bash
# 恢复数据库
mysql -u root -p strawberry_ecommerce < backup_20231201.sql
```

### 3. 性能监控

```sql
-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query_log';

-- 查看表状态
SHOW TABLE STATUS LIKE 'products';

-- 分析表
ANALYZE TABLE products;
```

## 📝 注意事项

### 1. 数据安全

- 定期备份数据
- 使用强密码
- 限制数据库访问权限
- 启用SSL连接

### 2. 性能考虑

- 合理设计索引
- 避免过度规范化
- 考虑分表分库
- 使用连接池

### 3. 扩展性

- 预留字段扩展
- 考虑水平扩展
- 设计合理的分片策略
- 预留接口扩展

## 🚀 部署建议

### 开发环境

```bash
# 使用简化版脚本
mysql -u root -p < backend/database/create_database_simple.sql
mysql -u root -p < backend/database/test_data_with_images.sql
```

### 生产环境

```bash
# 使用完整版脚本
mysql -u root -p < backend/database/create_database.sql

# 配置主从复制
# 设置定期备份
# 监控数据库性能
```

## 📋 测试数据脚本说明

### 1. 测试数据脚本对比

| 脚本文件 | 说明 | 推荐使用 |
|----------|------|----------|
| `test_data_updated.sql` | 与数据库结构完全一致的更新版脚本 | ✅ 推荐 |
| `test_data_with_images.sql` | 原始测试数据脚本，可能存在字段不匹配 | ⚠️ 需核对 |

### 2. 测试数据内容

#### 商品数据 (30条)
- **新鲜草莓类** (8条): 红颜、奶油、章姬、甜查理、法兰地、红宝石、白草莓、四季草莓
- **有机草莓类** (4条): 有机红颜、有机奶油、有机章姬、有机白草莓
- **礼品包装类** (4条): 精品礼盒、豪华礼盒、情侣礼盒、儿童礼盒
- **当季热卖类** (4条): 特价草莓、热销红颜、爆款奶油、人气章姬
- **新品上市类** (4条): 新品红颜、新品奶油、新品章姬、新品白草莓
- **进口草莓类** (3条): 日本进口、韩国进口、美国进口
- **冷冻草莓类** (2条): 冷冻草莓粒、冷冻草莓片
- **草莓制品类** (1条): 草莓果酱

#### 其他数据
- **分类数据**: 8个商品分类
- **用户数据**: 5个测试用户
- **购物车数据**: 9条购物车记录
- **订单数据**: 3个测试订单
- **地址数据**: 6个收货地址
- **轮播图数据**: 5张轮播图

### 3. 数据特点

#### 图片URL
- 使用 `https://via.placeholder.com/` 生成占位符图片
- 符合小程序尺寸要求 (400x400, 750x300, 100x100)
- 不同颜色区分不同商品类型

#### 业务数据
- 包含完整的商品属性（重量、产地、保质期）
- 订单状态流转（待付款→待发货→待收货→已完成）
- 地址快照保存（JSON格式）
- 销量统计自动计算

### 4. 数据验证

使用 `verify_data_consistency.sql` 脚本可以验证：
- 表结构完整性
- 外键约束正确性
- 数据关联性
- JSON字段格式
- 业务逻辑正确性

---

**数据库设计完成！** 🎉 现在您可以开始使用这个完整的草莓电商数据库了。
