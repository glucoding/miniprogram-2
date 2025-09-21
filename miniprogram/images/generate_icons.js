/**
 * 生成TabBar图标的临时解决方案
 * 使用Base64编码的简单图标
 */

const fs = require('fs');
const path = require('path');

// 简单的SVG图标模板
const iconTemplates = {
  home: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <path d="M40.5 10L70 35V70H50V50H30V70H10V35L40.5 10Z" fill="#999999" stroke="#999999" stroke-width="2"/>
</svg>`,
  
  homeActive: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <path d="M40.5 10L70 35V70H50V50H30V70H10V35L40.5 10Z" fill="#ff6b6b" stroke="#ff6b6b" stroke-width="2"/>
</svg>`,
  
  category: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <rect x="15" y="15" width="20" height="20" fill="#999999"/>
  <rect x="40" y="15" width="20" height="20" fill="#999999"/>
  <rect x="15" y="40" width="20" height="20" fill="#999999"/>
  <rect x="40" y="40" width="20" height="20" fill="#999999"/>
</svg>`,
  
  categoryActive: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <rect x="15" y="15" width="20" height="20" fill="#ff6b6b"/>
  <rect x="40" y="15" width="20" height="20" fill="#ff6b6b"/>
  <rect x="15" y="40" width="20" height="20" fill="#ff6b6b"/>
  <rect x="40" y="40" width="20" height="20" fill="#ff6b6b"/>
</svg>`,
  
  cart: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <path d="M25 25H55L50 45H30L25 25Z" fill="none" stroke="#999999" stroke-width="3"/>
  <circle cx="35" cy="60" r="5" fill="#999999"/>
  <circle cx="50" cy="60" r="5" fill="#999999"/>
</svg>`,
  
  cartActive: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <path d="M25 25H55L50 45H30L25 25Z" fill="none" stroke="#ff6b6b" stroke-width="3"/>
  <circle cx="35" cy="60" r="5" fill="#ff6b6b"/>
  <circle cx="50" cy="60" r="5" fill="#ff6b6b"/>
</svg>`,
  
  profile: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <circle cx="40.5" cy="30" r="12" fill="#999999"/>
  <path d="M20 65C20 55 30 45 40.5 45C51 45 61 55 61 65" fill="#999999"/>
</svg>`,
  
  profileActive: `
<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="transparent"/>
  <circle cx="40.5" cy="30" r="12" fill="#ff6b6b"/>
  <path d="M20 65C20 55 30 45 40.5 45C51 45 61 55 61 65" fill="#ff6b6b"/>
</svg>`
};

/**
 * 生成图标文件
 */
function generateIcons() {
  const iconDir = path.join(__dirname);
  
  // 生成所有图标
  Object.entries(iconTemplates).forEach(([name, svg]) => {
    const fileName = name.replace(/([A-Z])/g, '-$1').toLowerCase() + '.svg';
    const filePath = path.join(iconDir, fileName);
    
    fs.writeFileSync(filePath, svg);
    console.log(`✅ 生成图标: ${fileName}`);
  });
  
  console.log('\n🎉 所有图标生成完成！');
  console.log('\n📋 生成的文件:');
  console.log('  - home.svg (首页图标)');
  console.log('  - home-active.svg (首页激活图标)');
  console.log('  - category.svg (分类图标)');
  console.log('  - category-active.svg (分类激活图标)');
  console.log('  - cart.svg (购物车图标)');
  console.log('  - cart-active.svg (购物车激活图标)');
  console.log('  - profile.svg (个人中心图标)');
  console.log('  - profile-active.svg (个人中心激活图标)');
  
  console.log('\n⚠️  注意: 这些是SVG格式的临时图标');
  console.log('   建议替换为81x81像素的PNG图标以获得最佳效果');
}

// 运行生成脚本
if (require.main === module) {
  generateIcons();
}

module.exports = { generateIcons };

