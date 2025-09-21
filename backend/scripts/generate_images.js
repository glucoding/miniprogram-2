/**
 * 生成符合小程序尺寸要求的测试图片
 * 使用Canvas API生成各种尺寸的图片
 */

const fs = require('fs');
const path = require('path');

// 创建图片目录
const imageDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(imageDir)) {
  fs.mkdirSync(imageDir, { recursive: true });
}

// 小程序图片尺寸规范
const imageSizes = {
  // 商品主图
  productMain: { width: 400, height: 400 },
  // 商品轮播图
  productSlide: { width: 400, height: 400 },
  // 商品详情图
  productDetail: { width: 750, height: 750 },
  // 首页轮播图
  banner: { width: 750, height: 300 },
  // 分类图标
  category: { width: 100, height: 100 },
  // 用户头像
  avatar: { width: 100, height: 100 },
  // TabBar图标
  tabbar: { width: 81, height: 81 }
};

// 颜色主题
const colors = {
  primary: '#ff6b6b',
  secondary: '#4ecdc4',
  accent: '#45b7d1',
  success: '#96ceb4',
  warning: '#feca57',
  info: '#54a0ff',
  purple: '#9b59b6',
  orange: '#e67e22',
  green: '#2ecc71',
  dark: '#34495e'
};

/**
 * 生成SVG图片
 * @param {Object} options - 图片选项
 * @returns {string} SVG字符串
 */
function generateSVG(options) {
  const {
    width,
    height,
    backgroundColor,
    textColor = '#ffffff',
    text,
    fontSize = Math.min(width, height) * 0.2,
    borderRadius = 0
  } = options;

  return `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${backgroundColor};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${lightenColor(backgroundColor, 20)};stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#grad)" rx="${borderRadius}"/>
  <text x="50%" y="50%" text-anchor="middle" dy="0.35em" 
        font-family="Arial, sans-serif" font-size="${fontSize}" 
        font-weight="bold" fill="${textColor}">${text}</text>
</svg>`;
}

/**
 * 颜色变亮
 * @param {string} color - 十六进制颜色
 * @param {number} percent - 变亮百分比
 * @returns {string} 变亮后的颜色
 */
function lightenColor(color, percent) {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

/**
 * 生成商品图片
 */
function generateProductImages() {
  const products = [
    { name: '红颜草莓', color: colors.primary },
    { name: '奶油草莓', color: colors.secondary },
    { name: '章姬草莓', color: colors.accent },
    { name: '甜查理', color: colors.success },
    { name: '法兰地', color: colors.warning },
    { name: '红宝石', color: '#ff9ff3' },
    { name: '白草莓', color: '#f8f9fa', textColor: '#333333' },
    { name: '四季草莓', color: colors.info },
    { name: '有机红颜', color: '#2ecc71' },
    { name: '有机奶油', color: '#27ae60' },
    { name: '有机章姬', color: '#16a085' },
    { name: '有机白草莓', color: '#1abc9c' },
    { name: '精品礼盒', color: '#e74c3c' },
    { name: '豪华礼盒', color: '#c0392b' },
    { name: '情侣礼盒', color: '#f39c12' },
    { name: '儿童礼盒', color: '#e67e22' },
    { name: '特价草莓', color: colors.purple },
    { name: '热销红颜', color: '#8e44ad' },
    { name: '爆款奶油', color: '#663399' },
    { name: '人气章姬', color: '#5d4e75' },
    { name: '新品红颜', color: '#3498db' },
    { name: '新品奶油', color: '#2980b9' },
    { name: '新品章姬', color: '#1f618d' },
    { name: '新品白草莓', color: '#154360' },
    { name: '日本进口', color: colors.dark },
    { name: '韩国进口', color: '#2c3e50' },
    { name: '美国进口', color: '#1a252f' },
    { name: '冷冻草莓粒', color: '#95a5a6' },
    { name: '冷冻草莓片', color: '#7f8c8d' },
    { name: '草莓果酱', color: '#6c5ce7' }
  ];

  products.forEach((product, index) => {
    // 主图
    const mainImage = generateSVG({
      width: imageSizes.productMain.width,
      height: imageSizes.productMain.height,
      backgroundColor: product.color,
      textColor: product.textColor || '#ffffff',
      text: product.name,
      borderRadius: 20
    });

    // 轮播图1
    const slideImage1 = generateSVG({
      width: imageSizes.productSlide.width,
      height: imageSizes.productSlide.height,
      backgroundColor: product.color,
      textColor: product.textColor || '#ffffff',
      text: product.name + '1',
      borderRadius: 20
    });

    // 轮播图2
    const slideImage2 = generateSVG({
      width: imageSizes.productSlide.width,
      height: imageSizes.productSlide.height,
      backgroundColor: product.color,
      textColor: product.textColor || '#ffffff',
      text: product.name + '2',
      borderRadius: 20
    });

    // 轮播图3
    const slideImage3 = generateSVG({
      width: imageSizes.productSlide.width,
      height: imageSizes.productSlide.height,
      backgroundColor: product.color,
      textColor: product.textColor || '#ffffff',
      text: product.name + '3',
      borderRadius: 20
    });

    // 详情图
    const detailImage = generateSVG({
      width: imageSizes.productDetail.width,
      height: imageSizes.productDetail.height,
      backgroundColor: product.color,
      textColor: product.textColor || '#ffffff',
      text: product.name + '详情',
      fontSize: 60,
      borderRadius: 30
    });

    // 保存文件
    fs.writeFileSync(path.join(imageDir, `product_${index + 1}_main.svg`), mainImage);
    fs.writeFileSync(path.join(imageDir, `product_${index + 1}_slide1.svg`), slideImage1);
    fs.writeFileSync(path.join(imageDir, `product_${index + 1}_slide2.svg`), slideImage2);
    fs.writeFileSync(path.join(imageDir, `product_${index + 1}_slide3.svg`), slideImage3);
    fs.writeFileSync(path.join(imageDir, `product_${index + 1}_detail.svg`), detailImage);
  });

  console.log('✅ 商品图片生成完成');
}

/**
 * 生成轮播图
 */
function generateBannerImages() {
  const banners = [
    { title: '新鲜草莓上市', color: colors.primary },
    { title: '限时特惠活动', color: colors.secondary },
    { title: '品质保证', color: colors.accent },
    { title: '有机认证', color: colors.success },
    { title: '新品上市', color: colors.warning }
  ];

  banners.forEach((banner, index) => {
    const bannerImage = generateSVG({
      width: imageSizes.banner.width,
      height: imageSizes.banner.height,
      backgroundColor: banner.color,
      text: banner.title,
      fontSize: 48,
      borderRadius: 20
    });

    fs.writeFileSync(path.join(imageDir, `banner_${index + 1}.svg`), bannerImage);
  });

  console.log('✅ 轮播图生成完成');
}

/**
 * 生成分类图标
 */
function generateCategoryImages() {
  const categories = [
    { name: '新鲜草莓', color: colors.primary },
    { name: '有机草莓', color: colors.secondary },
    { name: '礼品包装', color: colors.accent },
    { name: '当季热卖', color: colors.success },
    { name: '新品上市', color: colors.warning },
    { name: '进口草莓', color: colors.info },
    { name: '冷冻草莓', color: '#95a5a6' },
    { name: '草莓制品', color: colors.purple }
  ];

  categories.forEach((category, index) => {
    const categoryImage = generateSVG({
      width: imageSizes.category.width,
      height: imageSizes.category.height,
      backgroundColor: category.color,
      text: category.name,
      fontSize: 20,
      borderRadius: 50
    });

    fs.writeFileSync(path.join(imageDir, `category_${index + 1}.svg`), categoryImage);
  });

  console.log('✅ 分类图标生成完成');
}

/**
 * 生成TabBar图标
 */
function generateTabBarImages() {
  const tabbarItems = [
    { name: '首页', color: colors.primary },
    { name: '分类', color: colors.secondary },
    { name: '购物车', color: colors.accent },
    { name: '我的', color: colors.success }
  ];

  tabbarItems.forEach((item, index) => {
    // 普通状态
    const normalImage = generateSVG({
      width: imageSizes.tabbar.width,
      height: imageSizes.tabbar.height,
      backgroundColor: '#999999',
      text: item.name,
      fontSize: 16,
      borderRadius: 10
    });

    // 激活状态
    const activeImage = generateSVG({
      width: imageSizes.tabbar.width,
      height: imageSizes.tabbar.height,
      backgroundColor: item.color,
      text: item.name,
      fontSize: 16,
      borderRadius: 10
    });

    fs.writeFileSync(path.join(imageDir, `tabbar_${index + 1}_normal.svg`), normalImage);
    fs.writeFileSync(path.join(imageDir, `tabbar_${index + 1}_active.svg`), activeImage);
  });

  console.log('✅ TabBar图标生成完成');
}

/**
 * 生成用户头像
 */
function generateAvatarImages() {
  const avatars = [
    { name: '用户1', color: colors.primary },
    { name: '用户2', color: colors.secondary },
    { name: '用户3', color: colors.accent },
    { name: '用户4', color: colors.success },
    { name: '用户5', color: colors.warning }
  ];

  avatars.forEach((avatar, index) => {
    const avatarImage = generateSVG({
      width: imageSizes.avatar.width,
      height: imageSizes.avatar.height,
      backgroundColor: avatar.color,
      text: avatar.name,
      fontSize: 20,
      borderRadius: 50
    });

    fs.writeFileSync(path.join(imageDir, `avatar_${index + 1}.svg`), avatarImage);
  });

  console.log('✅ 用户头像生成完成');
}

/**
 * 生成所有图片
 */
function generateAllImages() {
  console.log('🎨 开始生成测试图片...');
  
  generateProductImages();
  generateBannerImages();
  generateCategoryImages();
  generateTabBarImages();
  generateAvatarImages();
  
  console.log('🎉 所有图片生成完成！');
  console.log(`📁 图片保存位置: ${imageDir}`);
}

// 运行生成脚本
if (require.main === module) {
  generateAllImages();
}

module.exports = {
  generateAllImages,
  generateProductImages,
  generateBannerImages,
  generateCategoryImages,
  generateTabBarImages,
  generateAvatarImages
};

