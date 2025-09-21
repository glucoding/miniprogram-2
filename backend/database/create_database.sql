-- =====================================================
-- 草莓电商微信小程序 MySQL 数据库创建脚本
-- 版本: 1.0.0
-- 创建时间: 2023-12-01
-- 描述: 创建完整的草莓电商数据库结构
-- =====================================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `strawberry_ecommerce` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci 
COMMENT '草莓电商数据库';

-- 使用数据库
USE `strawberry_ecommerce`;

-- =====================================================
-- 1. 用户表 (users)
-- =====================================================
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  `openid` VARCHAR(50) NOT NULL UNIQUE COMMENT '微信用户唯一标识',
  `nickname` VARCHAR(100) DEFAULT NULL COMMENT '用户昵称',
  `avatar_url` VARCHAR(500) DEFAULT NULL COMMENT '用户头像URL',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号码',
  `gender` TINYINT DEFAULT 0 COMMENT '性别：0-未知，1-男，2-女',
  `session_key` VARCHAR(100) DEFAULT NULL COMMENT '微信会话密钥',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_openid` (`openid`),
  INDEX `idx_phone` (`phone`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- =====================================================
-- 2. 商品分类表 (categories)
-- =====================================================
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  `name` VARCHAR(100) NOT NULL COMMENT '分类名称',
  `description` TEXT DEFAULT NULL COMMENT '分类描述',
  `parent_id` INT DEFAULT 0 COMMENT '父分类ID，0表示一级分类',
  `image` VARCHAR(500) DEFAULT NULL COMMENT '分类图片URL',
  `sort_order` INT DEFAULT 0 COMMENT '排序权重',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_parent_id` (`parent_id`),
  INDEX `idx_sort_order` (`sort_order`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品分类表';

-- =====================================================
-- 3. 商品表 (products)
-- =====================================================
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '商品ID',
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
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT,
  INDEX `idx_category_id` (`category_id`),
  INDEX `idx_price` (`price`),
  INDEX `idx_status` (`status`),
  INDEX `idx_is_hot` (`is_hot`),
  INDEX `idx_is_new` (`is_new`),
  INDEX `idx_sales_count` (`sales_count`),
  INDEX `idx_sort_order` (`sort_order`),
  FULLTEXT INDEX `idx_name_desc` (`name`, `description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品表';

-- =====================================================
-- 4. 购物车表 (carts)
-- =====================================================
CREATE TABLE `carts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '购物车ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `product_id` INT NOT NULL COMMENT '商品ID',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '商品数量',
  `selected` BOOLEAN DEFAULT TRUE COMMENT '是否选中（用于结算）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';

-- =====================================================
-- 5. 订单表 (orders)
-- =====================================================
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '订单ID',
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
  `cancel_reason` VARCHAR(500) DEFAULT NULL COMMENT '取消原因',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_status` (`status`),
  INDEX `idx_pay_time` (`pay_time`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';

-- =====================================================
-- 6. 订单商品项表 (order_items)
-- =====================================================
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '订单商品项ID',
  `order_id` INT NOT NULL COMMENT '订单ID',
  `product_id` INT NOT NULL COMMENT '商品ID',
  `product_name` VARCHAR(200) NOT NULL COMMENT '商品名称（快照）',
  `product_image` VARCHAR(500) DEFAULT NULL COMMENT '商品图片（快照）',
  `price` DECIMAL(10,2) NOT NULL COMMENT '购买时商品单价（快照）',
  `quantity` INT NOT NULL COMMENT '购买数量',
  `total_price` DECIMAL(10,2) NOT NULL COMMENT '小计金额',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT,
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单商品项表';

-- =====================================================
-- 7. 收货地址表 (addresses)
-- =====================================================
CREATE TABLE `addresses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '地址ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `name` VARCHAR(50) NOT NULL COMMENT '收货人姓名',
  `tel` VARCHAR(20) NOT NULL COMMENT '收货人电话',
  `province` VARCHAR(50) NOT NULL COMMENT '省份',
  `city` VARCHAR(50) NOT NULL COMMENT '城市',
  `county` VARCHAR(50) DEFAULT NULL COMMENT '区/县',
  `detail` VARCHAR(255) NOT NULL COMMENT '详细地址',
  `postal_code` VARCHAR(10) DEFAULT NULL COMMENT '邮政编码',
  `is_default` BOOLEAN DEFAULT FALSE COMMENT '是否默认地址',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_is_default` (`is_default`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收货地址表';

-- =====================================================
-- 8. 轮播图表 (banners)
-- =====================================================
CREATE TABLE `banners` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '轮播图ID',
  `title` VARCHAR(100) NOT NULL COMMENT '轮播图标题',
  `image` VARCHAR(500) NOT NULL COMMENT '轮播图URL',
  `link` VARCHAR(500) DEFAULT NULL COMMENT '跳转链接',
  `link_type` TINYINT DEFAULT 1 COMMENT '链接类型：1-小程序页面，2-外部链接',
  `sort_order` INT DEFAULT 0 COMMENT '排序权重',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `start_time` TIMESTAMP NULL DEFAULT NULL COMMENT '开始时间',
  `end_time` TIMESTAMP NULL DEFAULT NULL COMMENT '结束时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_sort_order` (`sort_order`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time_range` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='轮播图表';

-- =====================================================
-- 9. 优惠券表 (coupons)
-- =====================================================
CREATE TABLE `coupons` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '优惠券ID',
  `name` VARCHAR(100) NOT NULL COMMENT '优惠券名称',
  `type` TINYINT NOT NULL COMMENT '优惠券类型：1-满减券，2-折扣券，3-代金券',
  `discount_value` DECIMAL(10,2) NOT NULL COMMENT '优惠值',
  `min_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '最低消费金额',
  `max_discount` DECIMAL(10,2) DEFAULT NULL COMMENT '最大优惠金额（折扣券）',
  `total_count` INT NOT NULL COMMENT '发放总数',
  `used_count` INT DEFAULT 0 COMMENT '已使用数量',
  `start_time` TIMESTAMP NOT NULL COMMENT '开始时间',
  `end_time` TIMESTAMP NOT NULL COMMENT '结束时间',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_type` (`type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time_range` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券表';

-- =====================================================
-- 10. 用户优惠券表 (user_coupons)
-- =====================================================
CREATE TABLE `user_coupons` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户优惠券ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `coupon_id` INT NOT NULL COMMENT '优惠券ID',
  `status` TINYINT DEFAULT 1 COMMENT '状态：1-未使用，2-已使用，3-已过期',
  `used_time` TIMESTAMP NULL DEFAULT NULL COMMENT '使用时间',
  `order_id` INT DEFAULT NULL COMMENT '使用的订单ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`coupon_id`) REFERENCES `coupons`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_coupon_id` (`coupon_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户优惠券表';

-- =====================================================
-- 11. 系统配置表 (system_configs)
-- =====================================================
CREATE TABLE `system_configs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '配置ID',
  `config_key` VARCHAR(100) NOT NULL UNIQUE COMMENT '配置键',
  `config_value` TEXT DEFAULT NULL COMMENT '配置值',
  `config_type` VARCHAR(50) DEFAULT 'string' COMMENT '配置类型',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '配置描述',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置表';

-- =====================================================
-- 12. 操作日志表 (operation_logs)
-- =====================================================
CREATE TABLE `operation_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT '日志ID',
  `user_id` INT DEFAULT NULL COMMENT '用户ID',
  `operation` VARCHAR(100) NOT NULL COMMENT '操作类型',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '操作描述',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` TEXT DEFAULT NULL COMMENT '用户代理',
  `request_data` JSON DEFAULT NULL COMMENT '请求数据',
  `response_data` JSON DEFAULT NULL COMMENT '响应数据',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0-失败，1-成功',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_operation` (`operation`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- =====================================================
-- 插入初始数据
-- =====================================================

-- 插入系统配置
INSERT INTO `system_configs` (`config_key`, `config_value`, `config_type`, `description`) VALUES
('site_name', '莓好时光', 'string', '网站名称'),
('site_description', '新鲜草莓，品质保证', 'string', '网站描述'),
('contact_phone', '400-123-4567', 'string', '客服电话'),
('contact_email', 'service@strawberry.com', 'string', '客服邮箱'),
('min_order_amount', '0', 'number', '最低起订金额'),
('free_shipping_amount', '99', 'number', '免运费金额'),
('return_policy_days', '7', 'number', '退货政策天数'),
('auto_confirm_days', '7', 'number', '自动确认收货天数');

-- 插入默认分类
INSERT INTO `categories` (`name`, `description`, `parent_id`, `image`, `sort_order`, `status`) VALUES
('新鲜草莓', '当季新鲜草莓，口感香甜', 0, 'https://via.placeholder.com/100x100/ff6b6b/ffffff?text=新鲜草莓', 100, 1),
('有机草莓', '无农药无化肥的有机草莓', 0, 'https://via.placeholder.com/100x100/4ecdc4/ffffff?text=有机草莓', 90, 1),
('礼品包装', '精美包装的草莓礼盒', 0, 'https://via.placeholder.com/100x100/45b7d1/ffffff?text=礼品包装', 80, 1),
('当季热卖', '当季热销草莓产品', 0, 'https://via.placeholder.com/100x100/96ceb4/ffffff?text=当季热卖', 70, 1),
('新品上市', '最新上市的草莓品种', 0, 'https://via.placeholder.com/100x100/feca57/ffffff?text=新品上市', 60, 1),
('进口草莓', '进口优质草莓', 0, 'https://via.placeholder.com/100x100/ff9ff3/ffffff?text=进口草莓', 50, 1),
('冷冻草莓', '冷冻保鲜草莓', 0, 'https://via.placeholder.com/100x100/54a0ff/ffffff?text=冷冻草莓', 40, 1),
('草莓制品', '草莓相关制品', 0, 'https://via.placeholder.com/100x100/5f27cd/ffffff?text=草莓制品', 30, 1);

-- 插入默认轮播图
INSERT INTO `banners` (`title`, `image`, `link`, `link_type`, `sort_order`, `status`) VALUES
('新鲜草莓上市', 'https://via.placeholder.com/750x300/ff6b6b/ffffff?text=新鲜草莓上市', '/pages/category/category?categoryId=1', 1, 100, 1),
('限时特惠活动', 'https://via.placeholder.com/750x300/4ecdc4/ffffff?text=限时特惠活动', '/pages/category/category?type=hot', 1, 90, 1),
('品质保证', 'https://via.placeholder.com/750x300/45b7d1/ffffff?text=品质保证', '/pages/profile/profile', 1, 80, 1),
('有机认证', 'https://via.placeholder.com/750x300/96ceb4/ffffff?text=有机认证', '/pages/category/category?categoryId=2', 1, 70, 1),
('新品上市', 'https://via.placeholder.com/750x300/feca57/ffffff?text=新品上市', '/pages/category/category?type=new', 1, 60, 1);

-- =====================================================
-- 创建视图
-- =====================================================

-- 商品统计视图
CREATE VIEW `product_stats` AS
SELECT 
    p.id,
    p.name,
    p.price,
    p.stock,
    p.sales_count,
    p.view_count,
    c.name as category_name,
    CASE 
        WHEN p.stock = 0 THEN '缺货'
        WHEN p.stock < 10 THEN '库存不足'
        ELSE '库存充足'
    END as stock_status
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.status = 1;

-- 订单统计视图
CREATE VIEW `order_stats` AS
SELECT 
    o.id,
    o.order_no,
    o.total_price,
    o.status,
    u.nickname as user_name,
    COUNT(oi.id) as item_count,
    o.created_at
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id;

-- =====================================================
-- 创建存储过程
-- =====================================================

DELIMITER //

-- 更新商品销量的存储过程
CREATE PROCEDURE UpdateProductSales(IN product_id INT, IN quantity INT)
BEGIN
    UPDATE products 
    SET sales_count = sales_count + quantity,
        stock = stock - quantity,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = product_id AND stock >= quantity;
END //

-- 生成订单号的存储过程
CREATE PROCEDURE GenerateOrderNo(OUT order_no VARCHAR(32))
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE new_order_no VARCHAR(32);
    
    REPEAT
        SET new_order_no = CONCAT('ST', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s'), LPAD(FLOOR(RAND() * 1000), 3, '0'));
        
        SELECT COUNT(*) INTO done FROM orders WHERE order_no = new_order_no;
    UNTIL done = 0 END REPEAT;
    
    SET order_no = new_order_no;
END //

DELIMITER ;

-- =====================================================
-- 创建触发器
-- =====================================================

-- 订单状态变更触发器
DELIMITER //
CREATE TRIGGER tr_order_status_update
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF NEW.status != OLD.status THEN
        INSERT INTO operation_logs (user_id, operation, description, status)
        VALUES (NEW.user_id, 'ORDER_STATUS_CHANGE', 
                CONCAT('订单状态从 ', OLD.status, ' 变更为 ', NEW.status), 1);
    END IF;
END //
DELIMITER ;

-- =====================================================
-- 创建索引优化
-- =====================================================

-- 为经常查询的字段创建复合索引
CREATE INDEX idx_products_category_status ON products(category_id, status);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_carts_user_selected ON carts(user_id, selected);
CREATE INDEX idx_addresses_user_default ON addresses(user_id, is_default);

-- =====================================================
-- 完成提示
-- =====================================================

SELECT 'Database creation completed successfully!' as message;
SELECT 'Tables created:' as info;
SELECT TABLE_NAME, TABLE_COMMENT FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce' ORDER BY TABLE_NAME;

