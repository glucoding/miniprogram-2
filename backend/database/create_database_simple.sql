-- =====================================================
-- 草莓电商微信小程序 MySQL 数据库创建脚本 (简化版)
-- 版本: 1.0.0
-- 创建时间: 2023-12-01
-- 描述: 创建基础的草莓电商数据库结构
-- =====================================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `strawberry_ecommerce` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci 
COMMENT '草莓电商数据库';

-- 使用数据库
USE `strawberry_ecommerce`;

-- =====================================================
-- 核心表结构
-- =====================================================

-- 1. 用户表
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 2. 商品分类表
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT '分类名称',
  `description` TEXT DEFAULT NULL COMMENT '分类描述',
  `parent_id` INT DEFAULT 0 COMMENT '父分类ID，0表示一级分类',
  `image` VARCHAR(500) DEFAULT NULL COMMENT '分类图片URL',
  `sort_order` INT DEFAULT 0 COMMENT '排序权重',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品分类表';

-- 3. 商品表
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
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT,
  INDEX `idx_category_id` (`category_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_is_hot` (`is_hot`),
  INDEX `idx_is_new` (`is_new`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品表';

-- 4. 购物车表
CREATE TABLE `carts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL COMMENT '用户ID',
  `product_id` INT NOT NULL COMMENT '商品ID',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '商品数量',
  `selected` BOOLEAN DEFAULT TRUE COMMENT '是否选中（用于结算）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';

-- 5. 订单表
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
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';

-- 6. 订单商品项表
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL COMMENT '订单ID',
  `product_id` INT NOT NULL COMMENT '商品ID',
  `product_name` VARCHAR(200) NOT NULL COMMENT '商品名称（快照）',
  `product_image` VARCHAR(500) DEFAULT NULL COMMENT '商品图片（快照）',
  `price` DECIMAL(10,2) NOT NULL COMMENT '购买时商品单价（快照）',
  `quantity` INT NOT NULL COMMENT '购买数量',
  `total_price` DECIMAL(10,2) NOT NULL COMMENT '小计金额',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT,
  INDEX `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单商品项表';

-- 7. 收货地址表
CREATE TABLE `addresses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL COMMENT '用户ID',
  `name` VARCHAR(50) NOT NULL COMMENT '收货人姓名',
  `tel` VARCHAR(20) NOT NULL COMMENT '收货人电话',
  `province` VARCHAR(50) NOT NULL COMMENT '省份',
  `city` VARCHAR(50) NOT NULL COMMENT '城市',
  `county` VARCHAR(50) DEFAULT NULL COMMENT '区/县',
  `detail` VARCHAR(255) NOT NULL COMMENT '详细地址',
  `postal_code` VARCHAR(10) DEFAULT NULL COMMENT '邮政编码',
  `is_default` BOOLEAN DEFAULT FALSE COMMENT '是否默认地址',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收货地址表';

-- 8. 轮播图表
CREATE TABLE `banners` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(100) NOT NULL COMMENT '轮播图标题',
  `image` VARCHAR(500) NOT NULL COMMENT '轮播图URL',
  `link` VARCHAR(500) DEFAULT NULL COMMENT '跳转链接',
  `link_type` TINYINT DEFAULT 1 COMMENT '链接类型：1-小程序页面，2-外部链接',
  `sort_order` INT DEFAULT 0 COMMENT '排序权重',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='轮播图表';

-- =====================================================
-- 插入初始数据
-- =====================================================

-- 插入默认分类
INSERT INTO `categories` (`name`, `description`, `parent_id`, `image`, `sort_order`, `status`) VALUES
('新鲜草莓', '当季新鲜草莓，口感香甜', 0, 'https://via.placeholder.com/100x100/ff6b6b/ffffff?text=新鲜草莓', 100, 1),
('有机草莓', '无农药无化肥的有机草莓', 0, 'https://via.placeholder.com/100x100/4ecdc4/ffffff?text=有机草莓', 90, 1),
('礼品包装', '精美包装的草莓礼盒', 0, 'https://via.placeholder.com/100x100/45b7d1/ffffff?text=礼品包装', 80, 1),
('当季热卖', '当季热销草莓产品', 0, 'https://via.placeholder.com/100x100/96ceb4/ffffff?text=当季热卖', 70, 1),
('新品上市', '最新上市的草莓品种', 0, 'https://via.placeholder.com/100x100/feca57/ffffff?text=新品上市', 60, 1);

-- 插入默认轮播图
INSERT INTO `banners` (`title`, `image`, `link`, `link_type`, `sort_order`, `status`) VALUES
('新鲜草莓上市', 'https://via.placeholder.com/750x300/ff6b6b/ffffff?text=新鲜草莓上市', '/pages/category/category?categoryId=1', 1, 100, 1),
('限时特惠活动', 'https://via.placeholder.com/750x300/4ecdc4/ffffff?text=限时特惠活动', '/pages/category/category?type=hot', 1, 90, 1),
('品质保证', 'https://via.placeholder.com/750x300/45b7d1/ffffff?text=品质保证', '/pages/profile/profile', 1, 80, 1);

-- =====================================================
-- 完成提示
-- =====================================================

SELECT 'Database creation completed successfully!' as message;
SELECT 'Core tables created:' as info;
SELECT TABLE_NAME, TABLE_COMMENT FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce' ORDER BY TABLE_NAME;

