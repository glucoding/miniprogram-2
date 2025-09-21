-- =====================================================
-- 草莓电商数据库一致性验证脚本
-- 版本: 1.0.0
-- 创建时间: 2023-12-01
-- 描述: 验证测试数据与数据库结构的一致性
-- =====================================================

USE strawberry_ecommerce;

-- =====================================================
-- 1. 验证表结构
-- =====================================================
SELECT '=== 表结构验证 ===' as section;

-- 检查所有表是否存在
SELECT TABLE_NAME, TABLE_COMMENT 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce' 
ORDER BY TABLE_NAME;

-- =====================================================
-- 2. 验证字段结构
-- =====================================================
SELECT '=== 字段结构验证 ===' as section;

-- 检查用户表字段
SELECT 'users表字段:' as table_name;
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce' AND TABLE_NAME = 'users'
ORDER BY ORDINAL_POSITION;

-- 检查商品表字段
SELECT 'products表字段:' as table_name;
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce' AND TABLE_NAME = 'products'
ORDER BY ORDINAL_POSITION;

-- 检查订单表字段
SELECT 'orders表字段:' as table_name;
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce' AND TABLE_NAME = 'orders'
ORDER BY ORDINAL_POSITION;

-- =====================================================
-- 3. 验证外键约束
-- =====================================================
SELECT '=== 外键约束验证 ===' as section;

SELECT 
    CONSTRAINT_NAME,
    TABLE_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce' 
AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

-- =====================================================
-- 4. 验证索引
-- =====================================================
SELECT '=== 索引验证 ===' as section;

SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    NON_UNIQUE
FROM INFORMATION_SCHEMA.STATISTICS 
WHERE TABLE_SCHEMA = 'strawberry_ecommerce'
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- =====================================================
-- 5. 验证数据完整性
-- =====================================================
SELECT '=== 数据完整性验证 ===' as section;

-- 检查分类数据
SELECT 'categories表数据:' as table_name;
SELECT id, name, parent_id, sort_order, status FROM categories ORDER BY sort_order DESC;

-- 检查商品数据
SELECT 'products表数据统计:' as table_name;
SELECT 
    COUNT(*) as total_products,
    COUNT(CASE WHEN status = 1 THEN 1 END) as active_products,
    COUNT(CASE WHEN is_hot = TRUE THEN 1 END) as hot_products,
    COUNT(CASE WHEN is_new = TRUE THEN 1 END) as new_products,
    SUM(stock) as total_stock,
    SUM(sales_count) as total_sales
FROM products;

-- 检查用户数据
SELECT 'users表数据统计:' as table_name;
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN status = 1 THEN 1 END) as active_users,
    COUNT(CASE WHEN gender = 1 THEN 1 END) as male_users,
    COUNT(CASE WHEN gender = 2 THEN 1 END) as female_users
FROM users;

-- 检查订单数据
SELECT 'orders表数据统计:' as table_name;
SELECT 
    COUNT(*) as total_orders,
    COUNT(CASE WHEN status = 1 THEN 1 END) as pending_orders,
    COUNT(CASE WHEN status = 2 THEN 1 END) as paid_orders,
    COUNT(CASE WHEN status = 3 THEN 1 END) as shipped_orders,
    COUNT(CASE WHEN status = 4 THEN 1 END) as completed_orders,
    SUM(total_price) as total_amount
FROM orders;

-- =====================================================
-- 6. 验证数据关联性
-- =====================================================
SELECT '=== 数据关联性验证 ===' as section;

-- 检查商品分类关联
SELECT '商品分类关联验证:' as check_name;
SELECT 
    p.id as product_id,
    p.name as product_name,
    c.id as category_id,
    c.name as category_name
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE c.id IS NULL;

-- 检查订单用户关联
SELECT '订单用户关联验证:' as check_name;
SELECT 
    o.id as order_id,
    o.order_no,
    u.id as user_id,
    u.nickname
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
WHERE u.id IS NULL;

-- 检查订单商品关联
SELECT '订单商品关联验证:' as check_name;
SELECT 
    oi.id as order_item_id,
    oi.order_id,
    oi.product_id,
    p.name as product_name
FROM order_items oi
LEFT JOIN products p ON oi.product_id = p.id
WHERE p.id IS NULL;

-- 检查购物车关联
SELECT '购物车关联验证:' as check_name;
SELECT 
    c.id as cart_id,
    c.user_id,
    c.product_id,
    u.nickname as user_name,
    p.name as product_name
FROM carts c
LEFT JOIN users u ON c.user_id = u.id
LEFT JOIN products p ON c.product_id = p.id
WHERE u.id IS NULL OR p.id IS NULL;

-- =====================================================
-- 7. 验证数据格式
-- =====================================================
SELECT '=== 数据格式验证 ===' as section;

-- 检查JSON字段格式
SELECT 'JSON字段格式验证:' as check_name;
SELECT 
    id,
    order_no,
    JSON_VALID(address_snapshot) as address_json_valid,
    address_snapshot
FROM orders
WHERE JSON_VALID(address_snapshot) = 0;

-- 检查商品轮播图JSON格式
SELECT '商品轮播图JSON格式验证:' as check_name;
SELECT 
    id,
    name,
    JSON_VALID(slideshow_images) as slideshow_json_valid,
    slideshow_images
FROM products
WHERE slideshow_images IS NOT NULL AND JSON_VALID(slideshow_images) = 0;

-- =====================================================
-- 8. 验证业务逻辑
-- =====================================================
SELECT '=== 业务逻辑验证 ===' as section;

-- 检查库存不为负数
SELECT '库存检查:' as check_name;
SELECT id, name, stock FROM products WHERE stock < 0;

-- 检查价格不为负数
SELECT '价格检查:' as check_name;
SELECT id, name, price, original_price FROM products WHERE price < 0 OR original_price < 0;

-- 检查订单金额计算
SELECT '订单金额计算验证:' as check_name;
SELECT 
    o.id,
    o.order_no,
    o.total_price as order_total,
    SUM(oi.total_price) as calculated_total,
    ABS(o.total_price - SUM(oi.total_price)) as difference
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.order_no, o.total_price
HAVING ABS(o.total_price - SUM(oi.total_price)) > 0.01;

-- =====================================================
-- 9. 验证数据统计
-- =====================================================
SELECT '=== 数据统计验证 ===' as section;

-- 各分类商品数量
SELECT '各分类商品数量:' as check_name;
SELECT 
    c.name as category_name,
    COUNT(p.id) as product_count,
    SUM(p.stock) as total_stock,
    SUM(p.sales_count) as total_sales
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
GROUP BY c.id, c.name
ORDER BY product_count DESC;

-- 用户订单统计
SELECT '用户订单统计:' as check_name;
SELECT 
    u.nickname,
    COUNT(o.id) as order_count,
    SUM(o.total_price) as total_amount,
    MAX(o.created_at) as last_order_time
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.nickname
ORDER BY order_count DESC;

-- =====================================================
-- 10. 验证完成
-- =====================================================
SELECT '=== 验证完成 ===' as section;
SELECT '数据库一致性验证完成！' as message;
SELECT '如果以上查询没有返回错误数据，说明数据库结构一致。' as note;

