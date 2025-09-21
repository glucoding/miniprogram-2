-- =====================================================
-- 草莓电商测试数据脚本（与数据库结构完全一致）
-- 版本: 2.0.0
-- 创建时间: 2023-12-01
-- 描述: 包含30条商品数据和完整的测试数据
-- =====================================================

USE strawberry_ecommerce;

-- 清空现有数据（可选，谨慎使用）
-- DELETE FROM order_items;
-- DELETE FROM orders;
-- DELETE FROM carts;
-- DELETE FROM products;
-- DELETE FROM categories;
-- DELETE FROM users;
-- DELETE FROM addresses;
-- DELETE FROM banners;

-- =====================================================
-- 1. 插入测试分类数据
-- =====================================================
INSERT INTO categories (name, description, parent_id, image, sort_order, status) VALUES
('新鲜草莓', '当季新鲜草莓，口感香甜', 0, 'https://via.placeholder.com/100x100/ff6b6b/ffffff?text=新鲜草莓', 100, 1),
('有机草莓', '无农药无化肥的有机草莓', 0, 'https://via.placeholder.com/100x100/4ecdc4/ffffff?text=有机草莓', 90, 1),
('礼品包装', '精美包装的草莓礼盒', 0, 'https://via.placeholder.com/100x100/45b7d1/ffffff?text=礼品包装', 80, 1),
('当季热卖', '当季热销草莓产品', 0, 'https://via.placeholder.com/100x100/96ceb4/ffffff?text=当季热卖', 70, 1),
('新品上市', '最新上市的草莓品种', 0, 'https://via.placeholder.com/100x100/feca57/ffffff?text=新品上市', 60, 1),
('进口草莓', '进口优质草莓', 0, 'https://via.placeholder.com/100x100/ff9ff3/ffffff?text=进口草莓', 50, 1),
('冷冻草莓', '冷冻保鲜草莓', 0, 'https://via.placeholder.com/100x100/54a0ff/ffffff?text=冷冻草莓', 40, 1),
('草莓制品', '草莓相关制品', 0, 'https://via.placeholder.com/100x100/5f27cd/ffffff?text=草莓制品', 30, 1);

-- =====================================================
-- 2. 插入30条测试商品数据
-- =====================================================
INSERT INTO products (name, description, category_id, price, original_price, stock, main_image, slideshow_images, detail, sales_count, view_count, status, is_hot, is_new, sort_order, weight, origin, shelf_life) VALUES

-- 新鲜草莓类 (1-8)
('新鲜红颜草莓', '来自山东的优质红颜草莓，果形饱满，口感香甜，营养丰富', 1, 29.90, 35.90, 100, 'https://via.placeholder.com/400x400/ff6b6b/ffffff?text=红颜草莓', '["https://via.placeholder.com/400x400/ff6b6b/ffffff?text=红颜1", "https://via.placeholder.com/400x400/ff6b6b/ffffff?text=红颜2", "https://via.placeholder.com/400x400/ff6b6b/ffffff?text=红颜3"]', '新鲜采摘的红颜草莓，果肉饱满，甜度高，是您健康生活的最佳选择。每颗草莓都经过精心挑选，确保品质。', 156, 1200, 1, TRUE, FALSE, 100, 250.00, '山东', 7),

('奶油草莓', '口感细腻的奶油草莓，香甜可口，适合直接食用', 1, 32.90, 38.90, 80, 'https://via.placeholder.com/400x400/4ecdc4/ffffff?text=奶油草莓', '["https://via.placeholder.com/400x400/4ecdc4/ffffff?text=奶油1", "https://via.placeholder.com/400x400/4ecdc4/ffffff?text=奶油2", "https://via.placeholder.com/400x400/4ecdc4/ffffff?text=奶油3"]', '精选奶油草莓，果肉细腻，甜度适中，是家庭聚餐的完美选择。', 89, 800, 1, FALSE, TRUE, 95, 300.00, '江苏', 5),

('章姬草莓', '日本引进的章姬草莓，果形美观，口感极佳', 1, 39.90, 45.90, 60, 'https://via.placeholder.com/400x400/45b7d1/ffffff?text=章姬草莓', '["https://via.placeholder.com/400x400/45b7d1/ffffff?text=章姬1", "https://via.placeholder.com/400x400/45b7d1/ffffff?text=章姬2", "https://via.placeholder.com/400x400/45b7d1/ffffff?text=章姬3"]', '日本章姬草莓，果形美观，口感极佳，是高端草莓的代表品种。', 45, 600, 1, TRUE, FALSE, 90, 280.00, '山东', 6),

('甜查理草莓', '美国品种甜查理，果肉紧实，甜度高', 1, 26.90, 32.90, 120, 'https://via.placeholder.com/400x400/96ceb4/ffffff?text=甜查理', '["https://via.placeholder.com/400x400/96ceb4/ffffff?text=甜查理1", "https://via.placeholder.com/400x400/96ceb4/ffffff?text=甜查理2", "https://via.placeholder.com/400x400/96ceb4/ffffff?text=甜查理3"]', '美国甜查理草莓，果肉紧实，甜度极高，是制作甜点的理想选择。', 234, 1500, 1, TRUE, FALSE, 85, 220.00, '山东', 7),

('法兰地草莓', '早熟品种法兰地，果形整齐，口感香甜', 1, 24.90, 29.90, 150, 'https://via.placeholder.com/400x400/feca57/ffffff?text=法兰地', '["https://via.placeholder.com/400x400/feca57/ffffff?text=法兰地1", "https://via.placeholder.com/400x400/feca57/ffffff?text=法兰地2", "https://via.placeholder.com/400x400/feca57/ffffff?text=法兰地3"]', '早熟品种法兰地草莓，果形整齐，口感香甜，是春季的首选。', 189, 1100, 1, FALSE, TRUE, 80, 200.00, '江苏', 6),

('红宝石草莓', '色泽鲜艳的红宝石草莓，果肉饱满', 1, 34.90, 39.90, 90, 'https://via.placeholder.com/400x400/ff9ff3/ffffff?text=红宝石', '["https://via.placeholder.com/400x400/ff9ff3/ffffff?text=红宝石1", "https://via.placeholder.com/400x400/ff9ff3/ffffff?text=红宝石2", "https://via.placeholder.com/400x400/ff9ff3/ffffff?text=红宝石3"]', '色泽鲜艳的红宝石草莓，果肉饱满，是视觉和味觉的双重享受。', 78, 900, 1, TRUE, FALSE, 75, 260.00, '山东', 7),

('白草莓', '稀有白草莓品种，口感清甜独特', 1, 49.90, 59.90, 30, 'https://via.placeholder.com/400x400/f8f9fa/333333?text=白草莓', '["https://via.placeholder.com/400x400/f8f9fa/333333?text=白草莓1", "https://via.placeholder.com/400x400/f8f9fa/333333?text=白草莓2", "https://via.placeholder.com/400x400/f8f9fa/333333?text=白草莓3"]', '稀有的白草莓品种，口感清甜独特，是草莓爱好者的新选择。', 12, 300, 1, FALSE, TRUE, 70, 280.00, '江苏', 6),

('四季草莓', '四季可产的草莓品种，品质稳定', 1, 22.90, 27.90, 200, 'https://via.placeholder.com/400x400/54a0ff/ffffff?text=四季草莓', '["https://via.placeholder.com/400x400/54a0ff/ffffff?text=四季1", "https://via.placeholder.com/400x400/54a0ff/ffffff?text=四季2", "https://via.placeholder.com/400x400/54a0ff/ffffff?text=四季3"]', '四季可产的草莓品种，品质稳定，全年供应，是日常食用的好选择。', 345, 2000, 1, TRUE, FALSE, 65, 180.00, '山东', 8),

-- 有机草莓类 (9-12)
('有机红颜草莓', '无农药无化肥的有机红颜草莓，天然健康', 2, 45.90, 52.90, 50, 'https://via.placeholder.com/400x400/2ecc71/ffffff?text=有机红颜', '["https://via.placeholder.com/400x400/2ecc71/ffffff?text=有机红颜1", "https://via.placeholder.com/400x400/2ecc71/ffffff?text=有机红颜2", "https://via.placeholder.com/400x400/2ecc71/ffffff?text=有机红颜3"]', '经过有机认证的红颜草莓，无农药无化肥，天然健康，适合追求健康生活的您。', 67, 500, 1, TRUE, FALSE, 60, 300.00, '江苏', 5),

('有机奶油草莓', '有机种植的奶油草莓，口感纯正', 2, 48.90, 55.90, 40, 'https://via.placeholder.com/400x400/27ae60/ffffff?text=有机奶油', '["https://via.placeholder.com/400x400/27ae60/ffffff?text=有机奶油1", "https://via.placeholder.com/400x400/27ae60/ffffff?text=有机奶油2", "https://via.placeholder.com/400x400/27ae60/ffffff?text=有机奶油3"]', '有机种植的奶油草莓，口感纯正，营养丰富，是健康生活的最佳选择。', 45, 400, 1, FALSE, TRUE, 55, 320.00, '江苏', 5),

('有机章姬草莓', '有机认证的章姬草莓，品质保证', 2, 55.90, 62.90, 35, 'https://via.placeholder.com/400x400/16a085/ffffff?text=有机章姬', '["https://via.placeholder.com/400x400/16a085/ffffff?text=有机章姬1", "https://via.placeholder.com/400x400/16a085/ffffff?text=有机章姬2", "https://via.placeholder.com/400x400/16a085/ffffff?text=有机章姬3"]', '有机认证的章姬草莓，品质保证，是高端有机水果的代表。', 23, 250, 1, TRUE, FALSE, 50, 300.00, '山东', 6),

('有机白草莓', '稀有有机白草莓，天然无污染', 2, 68.90, 75.90, 20, 'https://via.placeholder.com/400x400/1abc9c/ffffff?text=有机白草莓', '["https://via.placeholder.com/400x400/1abc9c/ffffff?text=有机白草莓1", "https://via.placeholder.com/400x400/1abc9c/ffffff?text=有机白草莓2", "https://via.placeholder.com/400x400/1abc9c/ffffff?text=有机白草莓3"]', '稀有的有机白草莓，天然无污染，是追求极致品质的选择。', 8, 150, 1, FALSE, TRUE, 45, 350.00, '江苏', 5),

-- 礼品包装类 (13-16)
('精品草莓礼盒', '精美包装的草莓礼盒，适合送礼', 3, 89.90, 99.90, 25, 'https://via.placeholder.com/400x400/e74c3c/ffffff?text=精品礼盒', '["https://via.placeholder.com/400x400/e74c3c/ffffff?text=礼盒1", "https://via.placeholder.com/400x400/e74c3c/ffffff?text=礼盒2", "https://via.placeholder.com/400x400/e74c3c/ffffff?text=礼盒3"]', '精美包装的草莓礼盒，精选优质草莓，是走亲访友的最佳选择。', 34, 300, 1, TRUE, FALSE, 40, 500.00, '山东', 7),

('豪华草莓礼盒', '豪华包装的草莓礼盒，高端大气', 3, 128.90, 148.90, 15, 'https://via.placeholder.com/400x400/c0392b/ffffff?text=豪华礼盒', '["https://via.placeholder.com/400x400/c0392b/ffffff?text=豪华礼盒1", "https://via.placeholder.com/400x400/c0392b/ffffff?text=豪华礼盒2", "https://via.placeholder.com/400x400/c0392b/ffffff?text=豪华礼盒3"]', '豪华包装的草莓礼盒，高端大气，是商务送礼的完美选择。', 18, 200, 1, FALSE, TRUE, 35, 800.00, '山东', 7),

('情侣草莓礼盒', '浪漫的情侣草莓礼盒，表达爱意', 3, 99.90, 119.90, 20, 'https://via.placeholder.com/400x400/f39c12/ffffff?text=情侣礼盒', '["https://via.placeholder.com/400x400/f39c12/ffffff?text=情侣礼盒1", "https://via.placeholder.com/400x400/f39c12/ffffff?text=情侣礼盒2", "https://via.placeholder.com/400x400/f39c12/ffffff?text=情侣礼盒3"]', '浪漫的情侣草莓礼盒，精选心形草莓，是表达爱意的完美选择。', 25, 180, 1, TRUE, FALSE, 30, 600.00, '江苏', 6),

('儿童草莓礼盒', '可爱的儿童草莓礼盒，适合小朋友', 3, 69.90, 79.90, 30, 'https://via.placeholder.com/400x400/e67e22/ffffff?text=儿童礼盒', '["https://via.placeholder.com/400x400/e67e22/ffffff?text=儿童礼盒1", "https://via.placeholder.com/400x400/e67e22/ffffff?text=儿童礼盒2", "https://via.placeholder.com/400x400/e67e22/ffffff?text=儿童礼盒3"]', '可爱的儿童草莓礼盒，精选小颗草莓，是小朋友的最爱。', 42, 250, 1, FALSE, TRUE, 25, 400.00, '山东', 7),

-- 当季热卖类 (17-20)
('当季特价草莓', '当季新鲜草莓，限时特价', 4, 19.90, 25.90, 200, 'https://via.placeholder.com/400x400/9b59b6/ffffff?text=特价草莓', '["https://via.placeholder.com/400x400/9b59b6/ffffff?text=特价1", "https://via.placeholder.com/400x400/9b59b6/ffffff?text=特价2", "https://via.placeholder.com/400x400/9b59b6/ffffff?text=特价3"]', '当季新鲜草莓，价格优惠，品质保证，数量有限，先到先得。', 456, 2500, 1, TRUE, FALSE, 20, 200.00, '山东', 5),

('热销红颜草莓', '热销款红颜草莓，销量冠军', 4, 28.90, 34.90, 150, 'https://via.placeholder.com/400x400/8e44ad/ffffff?text=热销红颜', '["https://via.placeholder.com/400x400/8e44ad/ffffff?text=热销红颜1", "https://via.placeholder.com/400x400/8e44ad/ffffff?text=热销红颜2", "https://via.placeholder.com/400x400/8e44ad/ffffff?text=热销红颜3"]', '热销款红颜草莓，销量冠军，品质稳定，是消费者的首选。', 567, 3000, 1, TRUE, FALSE, 15, 250.00, '山东', 6),

('爆款奶油草莓', '爆款奶油草莓，口感极佳', 4, 31.90, 37.90, 120, 'https://via.placeholder.com/400x400/663399/ffffff?text=爆款奶油', '["https://via.placeholder.com/400x400/663399/ffffff?text=爆款奶油1", "https://via.placeholder.com/400x400/663399/ffffff?text=爆款奶油2", "https://via.placeholder.com/400x400/663399/ffffff?text=爆款奶油3"]', '爆款奶油草莓，口感极佳，是网红草莓的代表。', 234, 1800, 1, TRUE, FALSE, 10, 280.00, '江苏', 6),

('人气章姬草莓', '人气章姬草莓，颜值担当', 4, 36.90, 42.90, 80, 'https://via.placeholder.com/400x400/5d4e75/ffffff?text=人气章姬', '["https://via.placeholder.com/400x400/5d4e75/ffffff?text=人气章姬1", "https://via.placeholder.com/400x400/5d4e75/ffffff?text=人气章姬2", "https://via.placeholder.com/400x400/5d4e75/ffffff?text=人气章姬3"]', '人气章姬草莓，颜值担当，是拍照打卡的完美选择。', 189, 1200, 1, FALSE, TRUE, 5, 300.00, '山东', 7),

-- 新品上市类 (21-24)
('新品红颜草莓', '全新品种红颜草莓，口感升级', 5, 42.90, 48.90, 60, 'https://via.placeholder.com/400x400/3498db/ffffff?text=新品红颜', '["https://via.placeholder.com/400x400/3498db/ffffff?text=新品红颜1", "https://via.placeholder.com/400x400/3498db/ffffff?text=新品红颜2", "https://via.placeholder.com/400x400/3498db/ffffff?text=新品红颜3"]', '全新品种红颜草莓，口感升级，是草莓爱好者的新选择。', 45, 400, 1, FALSE, TRUE, 4, 320.00, '山东', 6),

('新品奶油草莓', '新品奶油草莓，甜度更高', 5, 45.90, 51.90, 50, 'https://via.placeholder.com/400x400/2980b9/ffffff?text=新品奶油', '["https://via.placeholder.com/400x400/2980b9/ffffff?text=新品奶油1", "https://via.placeholder.com/400x400/2980b9/ffffff?text=新品奶油2", "https://via.placeholder.com/400x400/2980b9/ffffff?text=新品奶油3"]', '新品奶油草莓，甜度更高，是甜品制作的最佳选择。', 38, 350, 1, FALSE, TRUE, 3, 340.00, '江苏', 6),

('新品章姬草莓', '新品章姬草莓，果形更美', 5, 48.90, 54.90, 40, 'https://via.placeholder.com/400x400/1f618d/ffffff?text=新品章姬', '["https://via.placeholder.com/400x400/1f618d/ffffff?text=新品章姬1", "https://via.placeholder.com/400x400/1f618d/ffffff?text=新品章姬2", "https://via.placeholder.com/400x400/1f618d/ffffff?text=新品章姬3"]', '新品章姬草莓，果形更美，是高端草莓的新代表。', 28, 280, 1, FALSE, TRUE, 2, 360.00, '山东', 7),

('新品白草莓', '新品白草莓，口感独特', 5, 58.90, 64.90, 25, 'https://via.placeholder.com/400x400/154360/ffffff?text=新品白草莓', '["https://via.placeholder.com/400x400/154360/ffffff?text=新品白草莓1", "https://via.placeholder.com/400x400/154360/ffffff?text=新品白草莓2", "https://via.placeholder.com/400x400/154360/ffffff?text=新品白草莓3"]', '新品白草莓，口感独特，是追求新鲜体验的选择。', 15, 200, 1, FALSE, TRUE, 1, 380.00, '江苏', 6),

-- 进口草莓类 (25-27)
('日本进口草莓', '日本进口优质草莓，品质保证', 6, 89.90, 99.90, 20, 'https://via.placeholder.com/400x400/34495e/ffffff?text=日本进口', '["https://via.placeholder.com/400x400/34495e/ffffff?text=日本进口1", "https://via.placeholder.com/400x400/34495e/ffffff?text=日本进口2", "https://via.placeholder.com/400x400/34495e/ffffff?text=日本进口3"]', '日本进口优质草莓，品质保证，是高端消费者的首选。', 12, 150, 1, TRUE, FALSE, 0, 400.00, '日本', 8),

('韩国进口草莓', '韩国进口新鲜草莓，口感极佳', 6, 79.90, 89.90, 25, 'https://via.placeholder.com/400x400/2c3e50/ffffff?text=韩国进口', '["https://via.placeholder.com/400x400/2c3e50/ffffff?text=韩国进口1", "https://via.placeholder.com/400x400/2c3e50/ffffff?text=韩国进口2", "https://via.placeholder.com/400x400/2c3e50/ffffff?text=韩国进口3"]', '韩国进口新鲜草莓，口感极佳，是韩流爱好者的选择。', 18, 200, 1, FALSE, TRUE, 0, 380.00, '韩国', 7),

('美国进口草莓', '美国进口大颗草莓，果肉饱满', 6, 69.90, 79.90, 30, 'https://via.placeholder.com/400x400/1a252f/ffffff?text=美国进口', '["https://via.placeholder.com/400x400/1a252f/ffffff?text=美国进口1", "https://via.placeholder.com/400x400/1a252f/ffffff?text=美国进口2", "https://via.placeholder.com/400x400/1a252f/ffffff?text=美国进口3"]', '美国进口大颗草莓，果肉饱满，是美式口味的代表。', 25, 250, 1, TRUE, FALSE, 0, 350.00, '美国', 8),

-- 冷冻草莓类 (28-29)
('冷冻草莓粒', '新鲜冷冻草莓粒，方便使用', 7, 35.90, 42.90, 100, 'https://via.placeholder.com/400x400/95a5a6/ffffff?text=冷冻草莓粒', '["https://via.placeholder.com/400x400/95a5a6/ffffff?text=冷冻草莓粒1", "https://via.placeholder.com/400x400/95a5a6/ffffff?text=冷冻草莓粒2", "https://via.placeholder.com/400x400/95a5a6/ffffff?text=冷冻草莓粒3"]', '新鲜冷冻草莓粒，方便使用，是制作饮品和甜点的好选择。', 67, 500, 1, FALSE, TRUE, 0, 500.00, '山东', 365),

('冷冻草莓片', '冷冻草莓片，适合烘焙', 7, 32.90, 38.90, 80, 'https://via.placeholder.com/400x400/7f8c8d/ffffff?text=冷冻草莓片', '["https://via.placeholder.com/400x400/7f8c8d/ffffff?text=冷冻草莓片1", "https://via.placeholder.com/400x400/7f8c8d/ffffff?text=冷冻草莓片2", "https://via.placeholder.com/400x400/7f8c8d/ffffff?text=冷冻草莓片3"]', '冷冻草莓片，适合烘焙，是烘焙爱好者的必备原料。', 45, 400, 1, TRUE, FALSE, 0, 450.00, '江苏', 365),

-- 草莓制品类 (30)
('草莓果酱', '手工制作草莓果酱，无添加', 8, 28.90, 34.90, 60, 'https://via.placeholder.com/400x400/6c5ce7/ffffff?text=草莓果酱', '["https://via.placeholder.com/400x400/6c5ce7/ffffff?text=草莓果酱1", "https://via.placeholder.com/400x400/6c5ce7/ffffff?text=草莓果酱2", "https://via.placeholder.com/400x400/6c5ce7/ffffff?text=草莓果酱3"]', '手工制作草莓果酱，无添加，是早餐的完美搭配。', 89, 600, 1, TRUE, FALSE, 0, 300.00, '山东', 180);

-- =====================================================
-- 3. 插入测试用户数据
-- =====================================================
INSERT INTO users (openid, nickname, avatar_url, phone, gender, session_key, status) VALUES
('test_openid_001', '草莓爱好者', 'https://via.placeholder.com/100x100/ff6b6b/ffffff?text=用户1', '13800138001', 1, 'test_session_key_001', 1),
('test_openid_002', '新鲜草莓', 'https://via.placeholder.com/100x100/4ecdc4/ffffff?text=用户2', '13800138002', 2, 'test_session_key_002', 1),
('test_openid_003', '莓好时光', 'https://via.placeholder.com/100x100/45b7d1/ffffff?text=用户3', '13800138003', 1, 'test_session_key_003', 1),
('test_openid_004', '草莓达人', 'https://via.placeholder.com/100x100/96ceb4/ffffff?text=用户4', '13800138004', 2, 'test_session_key_004', 1),
('test_openid_005', '甜蜜草莓', 'https://via.placeholder.com/100x100/feca57/ffffff?text=用户5', '13800138005', 1, 'test_session_key_005', 1);

-- =====================================================
-- 4. 插入测试购物车数据
-- =====================================================
INSERT INTO carts (user_id, product_id, quantity, selected) VALUES
(1, 1, 2, TRUE),
(1, 3, 1, TRUE),
(1, 5, 3, FALSE),
(2, 2, 1, TRUE),
(2, 4, 2, TRUE),
(3, 1, 1, TRUE),
(3, 6, 2, TRUE),
(4, 7, 1, TRUE),
(5, 8, 2, TRUE);

-- =====================================================
-- 5. 插入测试订单数据
-- =====================================================
INSERT INTO orders (order_no, user_id, total_price, status, address_snapshot, message, transaction_id, pay_time, delivery_time, receive_time) VALUES
('ST1703123456789', 1, 89.70, 4, '{"name":"张三","tel":"13800138001","province":"北京市","city":"北京市","county":"朝阳区","detail":"三里屯街道1号","postal_code":"100027"}', '请尽快发货', 'wx_transaction_001', '2023-12-01 10:30:00', '2023-12-02 09:00:00', '2023-12-03 15:30:00'),
('ST1703123456790', 2, 65.80, 3, '{"name":"李四","tel":"13800138002","province":"上海市","city":"上海市","county":"浦东新区","detail":"陆家嘴街道2号","postal_code":"200120"}', '包装精美一些', 'wx_transaction_002', '2023-12-02 14:20:00', '2023-12-03 10:00:00', NULL),
('ST1703123456791', 3, 128.90, 2, '{"name":"王五","tel":"13800138003","province":"广东省","city":"深圳市","county":"南山区","detail":"科技园街道3号","postal_code":"518000"}', '周末配送', 'wx_transaction_003', '2023-12-03 09:15:00', '2023-12-04 08:00:00', NULL);

-- =====================================================
-- 6. 插入测试订单商品数据
-- =====================================================
INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity, total_price) VALUES
(1, 1, '新鲜红颜草莓', 'https://via.placeholder.com/400x400/ff6b6b/ffffff?text=红颜草莓', 29.90, 2, 59.80),
(1, 3, '章姬草莓', 'https://via.placeholder.com/400x400/45b7d1/ffffff?text=章姬草莓', 39.90, 1, 39.90),
(2, 2, '奶油草莓', 'https://via.placeholder.com/400x400/4ecdc4/ffffff?text=奶油草莓', 32.90, 1, 32.90),
(2, 4, '甜查理草莓', 'https://via.placeholder.com/400x400/96ceb4/ffffff?text=甜查理', 26.90, 2, 53.80),
(3, 7, '白草莓', 'https://via.placeholder.com/400x400/f8f9fa/333333?text=白草莓', 49.90, 1, 49.90),
(3, 8, '四季草莓', 'https://via.placeholder.com/400x400/54a0ff/ffffff?text=四季草莓', 22.90, 2, 45.80);

-- =====================================================
-- 7. 插入测试地址数据
-- =====================================================
INSERT INTO addresses (user_id, name, tel, province, city, county, detail, postal_code, is_default) VALUES
(1, '张三', '13800138001', '北京市', '北京市', '朝阳区', '三里屯街道1号', '100027', TRUE),
(1, '张三', '13800138001', '北京市', '北京市', '海淀区', '中关村街道2号', '100080', FALSE),
(2, '李四', '13800138002', '上海市', '上海市', '浦东新区', '陆家嘴街道2号', '200120', TRUE),
(3, '王五', '13800138003', '广东省', '深圳市', '南山区', '科技园街道3号', '518000', TRUE),
(4, '赵六', '13800138004', '江苏省', '南京市', '鼓楼区', '新街口街道4号', '210000', TRUE),
(5, '孙七', '13800138005', '浙江省', '杭州市', '西湖区', '湖滨街道5号', '310000', TRUE);

-- =====================================================
-- 8. 插入轮播图数据
-- =====================================================
INSERT INTO banners (title, image, link, link_type, sort_order, status) VALUES
('新鲜草莓上市', 'https://via.placeholder.com/750x300/ff6b6b/ffffff?text=新鲜草莓上市', '/pages/category/category?categoryId=1', 1, 100, 1),
('限时特惠活动', 'https://via.placeholder.com/750x300/4ecdc4/ffffff?text=限时特惠活动', '/pages/category/category?type=hot', 1, 90, 1),
('品质保证', 'https://via.placeholder.com/750x300/45b7d1/ffffff?text=品质保证', '/pages/profile/profile', 1, 80, 1),
('有机认证', 'https://via.placeholder.com/750x300/96ceb4/ffffff?text=有机认证', '/pages/category/category?categoryId=2', 1, 70, 1),
('新品上市', 'https://via.placeholder.com/750x300/feca57/ffffff?text=新品上市', '/pages/category/category?type=new', 1, 60, 1);

-- =====================================================
-- 9. 更新商品销量统计
-- =====================================================
UPDATE products SET sales_count = (
    SELECT COALESCE(SUM(oi.quantity), 0)
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE oi.product_id = products.id AND o.status >= 2
);

-- =====================================================
-- 10. 完成提示
-- =====================================================
SELECT 'Test data insertion completed successfully!' as message;
SELECT COUNT(*) as total_products FROM products;
SELECT COUNT(*) as total_categories FROM categories;
SELECT COUNT(*) as total_users FROM users;
SELECT COUNT(*) as total_orders FROM orders;
SELECT COUNT(*) as total_banners FROM banners;
SELECT COUNT(*) as total_addresses FROM addresses;
SELECT COUNT(*) as total_carts FROM carts;

