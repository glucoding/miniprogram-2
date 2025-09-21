-- 草莓电商数据库初始化脚本
-- 创建数据库和基础数据

-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS strawberry_ecommerce CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE strawberry_ecommerce;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
    openid VARCHAR(100) NOT NULL UNIQUE COMMENT '微信用户唯一标识',
    nickname VARCHAR(50) COMMENT '用户昵称',
    avatar_url VARCHAR(500) COMMENT '用户头像URL',
    session_key VARCHAR(100) COMMENT '微信会话密钥',
    phone VARCHAR(20) COMMENT '手机号码',
    gender TINYINT DEFAULT 0 COMMENT '性别：0-未知，1-男，2-女',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '用户状态：0-禁用，1-正常',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_openid (openid),
    INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 商品分类表
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
    name VARCHAR(50) NOT NULL COMMENT '分类名称',
    parent_id INT DEFAULT 0 COMMENT '父分类ID，0表示顶级分类',
    image VARCHAR(500) COMMENT '分类图片URL',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '排序权重，数字越大排序越靠前',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '分类状态：0-禁用，1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_parent_id (parent_id),
    INDEX idx_status_sort (status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品分类表';

-- 商品表
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '商品ID',
    name VARCHAR(200) NOT NULL COMMENT '商品名称',
    description TEXT COMMENT '商品简介',
    category_id INT NOT NULL COMMENT '商品分类ID',
    price DECIMAL(10,2) NOT NULL COMMENT '商品价格',
    original_price DECIMAL(10,2) COMMENT '商品原价',
    stock INT NOT NULL DEFAULT 0 COMMENT '库存数量',
    main_image VARCHAR(500) COMMENT '商品主图URL',
    slideshow_images JSON COMMENT '商品轮播图URL数组',
    detail TEXT COMMENT '商品详情描述（富文本）',
    sales_count INT NOT NULL DEFAULT 0 COMMENT '销售数量',
    view_count INT NOT NULL DEFAULT 0 COMMENT '浏览次数',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '商品状态：0-下架，1-上架',
    is_hot BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否热门商品',
    is_new BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否新品',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '排序权重',
    weight DECIMAL(8,2) COMMENT '商品重量（克）',
    origin VARCHAR(100) COMMENT '商品产地',
    shelf_life INT COMMENT '保质期（天）',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_category_id (category_id),
    INDEX idx_status_sort (status, sort_order),
    INDEX idx_is_hot (is_hot),
    INDEX idx_is_new (is_new),
    INDEX idx_sales_count (sales_count),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品表';

-- 购物车表
CREATE TABLE IF NOT EXISTS carts (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '购物车项ID',
    user_id INT NOT NULL COMMENT '用户ID',
    product_id INT NOT NULL COMMENT '商品ID',
    quantity INT NOT NULL DEFAULT 1 COMMENT '商品数量',
    selected BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否选中',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_product_id (product_id),
    UNIQUE KEY uk_user_product (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '订单ID',
    order_no VARCHAR(50) NOT NULL UNIQUE COMMENT '订单号',
    user_id INT NOT NULL COMMENT '用户ID',
    total_price DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '订单状态：1-待付款，2-待发货，3-待收货，4-已完成，5-已取消，6-退款中，7-已退款',
    address JSON NOT NULL COMMENT '收货地址信息（快照）',
    message VARCHAR(500) COMMENT '买家留言',
    transaction_id VARCHAR(100) COMMENT '微信支付交易号',
    paid_at TIMESTAMP NULL COMMENT '支付时间',
    shipped_at TIMESTAMP NULL COMMENT '发货时间',
    received_at TIMESTAMP NULL COMMENT '收货时间',
    express_company VARCHAR(50) COMMENT '快递公司',
    express_no VARCHAR(100) COMMENT '快递单号',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_order_no (order_no),
    INDEX idx_status (status),
    INDEX idx_transaction_id (transaction_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';

-- 订单商品表
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '订单商品项ID',
    order_id INT NOT NULL COMMENT '订单ID',
    product_id INT NOT NULL COMMENT '商品ID',
    product_name VARCHAR(200) NOT NULL COMMENT '商品名称（快照）',
    product_image VARCHAR(500) COMMENT '商品图片（快照）',
    price DECIMAL(10,2) NOT NULL COMMENT '商品单价（快照）',
    quantity INT NOT NULL COMMENT '商品数量',
    total_price DECIMAL(10,2) NOT NULL COMMENT '商品总价',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_order_id (order_id),
    INDEX idx_product_id (product_id),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单商品表';

-- 收货地址表
CREATE TABLE IF NOT EXISTS addresses (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '地址ID',
    user_id INT NOT NULL COMMENT '用户ID',
    name VARCHAR(50) NOT NULL COMMENT '收货人姓名',
    tel VARCHAR(20) NOT NULL COMMENT '收货人电话',
    province VARCHAR(50) NOT NULL COMMENT '省份',
    city VARCHAR(50) NOT NULL COMMENT '城市',
    county VARCHAR(50) NOT NULL COMMENT '区县',
    detail VARCHAR(200) NOT NULL COMMENT '详细地址',
    is_default BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否默认地址',
    postal_code VARCHAR(10) COMMENT '邮政编码',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_is_default (is_default),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收货地址表';

-- 插入初始分类数据
INSERT INTO categories (name, parent_id, image, sort_order, status) VALUES
('新鲜草莓', 0, 'https://via.placeholder.com/100x100/ff6b6b/ffffff?text=新鲜草莓', 100, 1),
('有机草莓', 0, 'https://via.placeholder.com/100x100/4ecdc4/ffffff?text=有机草莓', 90, 1),
('礼品包装', 0, 'https://via.placeholder.com/100x100/45b7d1/ffffff?text=礼品包装', 80, 1),
('当季热卖', 0, 'https://via.placeholder.com/100x100/96ceb4/ffffff?text=当季热卖', 70, 1),
('新品上市', 0, 'https://via.placeholder.com/100x100/feca57/ffffff?text=新品上市', 60, 1);

-- 插入示例商品数据
INSERT INTO products (name, description, category_id, price, original_price, stock, main_image, slideshow_images, detail, sales_count, view_count, status, is_hot, is_new, sort_order, weight, origin, shelf_life) VALUES
('新鲜红颜草莓', '来自山东的优质红颜草莓，果形饱满，口感香甜', 1, 29.90, 35.90, 100, 'https://via.placeholder.com/400x400/ff6b6b/ffffff?text=红颜草莓', '["https://via.placeholder.com/400x400/ff6b6b/ffffff?text=草莓1", "https://via.placeholder.com/400x400/ff6b6b/ffffff?text=草莓2"]', '新鲜采摘的红颜草莓，果肉饱满，甜度高，是您健康生活的最佳选择。', 156, 1200, 1, TRUE, FALSE, 100, 250.00, '山东', 7),
('有机奶油草莓', '无农药无化肥的有机奶油草莓，天然健康', 2, 39.90, 45.90, 80, 'https://via.placeholder.com/400x400/4ecdc4/ffffff?text=奶油草莓', '["https://via.placeholder.com/400x400/4ecdc4/ffffff?text=有机1", "https://via.placeholder.com/400x400/4ecdc4/ffffff?text=有机2"]', '经过有机认证的奶油草莓，口感细腻，营养丰富，适合追求健康生活的您。', 89, 800, 1, FALSE, TRUE, 90, 300.00, '江苏', 5),
('精品礼盒装', '精美包装的草莓礼盒，适合送礼', 3, 59.90, 69.90, 50, 'https://via.placeholder.com/400x400/45b7d1/ffffff?text=礼盒装', '["https://via.placeholder.com/400x400/45b7d1/ffffff?text=礼盒1", "https://via.placeholder.com/400x400/45b7d1/ffffff?text=礼盒2"]', '精选优质草莓，精美包装，是您走亲访友的最佳选择。', 45, 600, 1, TRUE, FALSE, 80, 500.00, '山东', 7),
('当季特价草莓', '当季新鲜草莓，限时特价', 4, 19.90, 25.90, 200, 'https://via.placeholder.com/400x400/96ceb4/ffffff?text=特价草莓', '["https://via.placeholder.com/400x400/96ceb4/ffffff?text=特价1", "https://via.placeholder.com/400x400/96ceb4/ffffff?text=特价2"]', '当季新鲜草莓，价格优惠，品质保证，数量有限，先到先得。', 234, 1500, 1, TRUE, FALSE, 70, 200.00, '山东', 5),
('新品白草莓', '稀有白草莓品种，口感独特', 5, 49.90, 59.90, 30, 'https://via.placeholder.com/400x400/feca57/ffffff?text=白草莓', '["https://via.placeholder.com/400x400/feca57/ffffff?text=白草莓1", "https://via.placeholder.com/400x400/feca57/ffffff?text=白草莓2"]', '稀有的白草莓品种，口感清甜，外观独特，是草莓爱好者的新选择。', 12, 300, 1, FALSE, TRUE, 60, 280.00, '江苏', 6);

-- 创建视图：商品详情视图
CREATE VIEW product_detail_view AS
SELECT 
    p.id,
    p.name,
    p.description,
    p.price,
    p.original_price,
    p.stock,
    p.main_image,
    p.slideshow_images,
    p.detail,
    p.sales_count,
    p.view_count,
    p.status,
    p.is_hot,
    p.is_new,
    p.sort_order,
    p.weight,
    p.origin,
    p.shelf_life,
    p.created_at,
    p.updated_at,
    c.name as category_name,
    c.image as category_image
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.status = 1;

-- 创建视图：订单详情视图
CREATE VIEW order_detail_view AS
SELECT 
    o.id,
    o.order_no,
    o.user_id,
    o.total_price,
    o.status,
    o.address,
    o.message,
    o.transaction_id,
    o.paid_at,
    o.shipped_at,
    o.received_at,
    o.express_company,
    o.express_no,
    o.created_at,
    o.updated_at,
    u.nickname as user_nickname,
    u.phone as user_phone
FROM orders o
LEFT JOIN users u ON o.user_id = u.id;

-- 创建存储过程：更新商品销量
DELIMITER //
CREATE PROCEDURE UpdateProductSales(IN product_id INT, IN quantity INT)
BEGIN
    UPDATE products 
    SET sales_count = sales_count + quantity 
    WHERE id = product_id;
END //
DELIMITER ;

-- 创建存储过程：更新商品库存
DELIMITER //
CREATE PROCEDURE UpdateProductStock(IN product_id INT, IN quantity INT)
BEGIN
    DECLARE current_stock INT;
    SELECT stock INTO current_stock FROM products WHERE id = product_id;
    
    IF current_stock >= quantity THEN
        UPDATE products 
        SET stock = stock - quantity 
        WHERE id = product_id;
        SELECT 1 as result, '库存更新成功' as message;
    ELSE
        SELECT 0 as result, '库存不足' as message;
    END IF;
END //
DELIMITER ;

-- 创建触发器：订单创建时自动生成订单号
DELIMITER //
CREATE TRIGGER generate_order_no 
BEFORE INSERT ON orders
FOR EACH ROW
BEGIN
    IF NEW.order_no IS NULL OR NEW.order_no = '' THEN
        SET NEW.order_no = CONCAT('ST', UNIX_TIMESTAMP(), LPAD(FLOOR(RAND() * 10000), 4, '0'));
    END IF;
END //
DELIMITER ;

-- 创建触发器：订单商品创建时自动计算总价
DELIMITER //
CREATE TRIGGER calculate_order_item_total 
BEFORE INSERT ON order_items
FOR EACH ROW
BEGIN
    SET NEW.total_price = NEW.price * NEW.quantity;
END //
DELIMITER ;

-- 创建触发器：订单商品更新时自动计算总价
DELIMITER //
CREATE TRIGGER calculate_order_item_total_update 
BEFORE UPDATE ON order_items
FOR EACH ROW
BEGIN
    SET NEW.total_price = NEW.price * NEW.quantity;
END //
DELIMITER ;

-- 创建事件：定期清理过期的购物车数据（7天前）
DELIMITER //
CREATE EVENT clean_expired_carts
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_TIMESTAMP
DO
BEGIN
    DELETE FROM carts 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL 7 DAY);
END //
DELIMITER ;

-- 启用事件调度器
SET GLOBAL event_scheduler = ON;

-- 创建索引优化查询性能
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_carts_created_at ON carts(created_at);

-- 插入系统配置数据（可选）
CREATE TABLE IF NOT EXISTS system_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value TEXT,
    description VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置表';

INSERT INTO system_config (config_key, config_value, description) VALUES
('site_name', '莓好时光', '网站名称'),
('site_description', '新鲜草莓，品质保证', '网站描述'),
('contact_phone', '400-123-4567', '客服电话'),
('contact_email', 'service@strawberry.com', '客服邮箱'),
('min_order_amount', '50.00', '最低起送金额'),
('free_shipping_amount', '100.00', '免运费金额'),
('shipping_fee', '10.00', '运费'),
('return_days', '7', '退货天数');

-- 完成数据库初始化
SELECT 'Database initialization completed successfully!' as message;

