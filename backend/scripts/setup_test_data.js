/**
 * 设置测试数据脚本
 * 包括数据库初始化和图片生成
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// 配置信息
const config = {
  // 数据库配置
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'strawberry_ecommerce',
    port: process.env.DB_PORT || 3306
  },
  
  // 脚本路径
  scripts: {
    sqlFile: path.join(__dirname, '../database/test_data_with_images.sql'),
    imageScript: path.join(__dirname, 'generate_images.js')
  }
};

/**
 * 执行SQL文件
 */
function executeSQLFile() {
  console.log('📊 开始执行数据库初始化...');
  
  try {
    const mysqlCommand = `mysql -h${config.db.host} -P${config.db.port} -u${config.db.user} -p${config.db.password} ${config.db.database} < "${config.scripts.sqlFile}"`;
    
    console.log('执行命令:', mysqlCommand.replace(/-p.*?\s/, '-p*** '));
    
    execSync(mysqlCommand, { 
      stdio: 'inherit',
      cwd: path.join(__dirname, '..')
    });
    
    console.log('✅ 数据库初始化完成');
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    throw error;
  }
}

/**
 * 生成测试图片
 */
function generateTestImages() {
  console.log('🎨 开始生成测试图片...');
  
  try {
    // 运行图片生成脚本
    require('./generate_images.js');
    console.log('✅ 测试图片生成完成');
  } catch (error) {
    console.error('❌ 测试图片生成失败:', error.message);
    throw error;
  }
}

/**
 * 检查环境
 */
function checkEnvironment() {
  console.log('🔍 检查环境配置...');
  
  // 检查MySQL是否可用
  try {
    execSync('mysql --version', { stdio: 'pipe' });
    console.log('✅ MySQL 已安装');
  } catch (error) {
    console.error('❌ MySQL 未安装或不可用');
    throw new Error('MySQL 未安装或不可用');
  }
  
  // 检查数据库是否存在
  try {
    const checkDbCommand = `mysql -h${config.db.host} -P${config.db.port} -u${config.db.user} -p${config.db.password} -e "USE ${config.db.database};"`;
    execSync(checkDbCommand, { stdio: 'pipe' });
    console.log('✅ 数据库连接正常');
  } catch (error) {
    console.error('❌ 数据库连接失败，请检查配置');
    throw new Error('数据库连接失败');
  }
  
  // 检查SQL文件是否存在
  if (!fs.existsSync(config.scripts.sqlFile)) {
    console.error('❌ SQL文件不存在:', config.scripts.sqlFile);
    throw new Error('SQL文件不存在');
  }
  
  console.log('✅ 环境检查通过');
}

/**
 * 显示使用说明
 */
function showUsage() {
  console.log(`
🍓 草莓电商测试数据设置脚本

使用方法:
  node setup_test_data.js [选项]

选项:
  --db-only     仅初始化数据库
  --images-only 仅生成图片
  --help        显示帮助信息

环境变量:
  DB_HOST        数据库主机 (默认: localhost)
  DB_USER        数据库用户 (默认: root)
  DB_PASSWORD    数据库密码 (默认: 空)
  DB_NAME        数据库名称 (默认: strawberry_ecommerce)
  DB_PORT        数据库端口 (默认: 3306)

示例:
  # 完整设置
  node setup_test_data.js
  
  # 仅初始化数据库
  node setup_test_data.js --db-only
  
  # 仅生成图片
  node setup_test_data.js --images-only
  `);
}

/**
 * 主函数
 */
async function main() {
  const args = process.argv.slice(2);
  
  // 显示帮助
  if (args.includes('--help')) {
    showUsage();
    return;
  }
  
  try {
    console.log('🚀 开始设置测试数据...\n');
    
    // 检查环境
    checkEnvironment();
    console.log('');
    
    // 根据参数执行相应操作
    if (args.includes('--db-only')) {
      executeSQLFile();
    } else if (args.includes('--images-only')) {
      generateTestImages();
    } else {
      // 完整设置
      executeSQLFile();
      console.log('');
      generateTestImages();
    }
    
    console.log('\n🎉 测试数据设置完成！');
    console.log('\n📋 设置内容:');
    console.log('  - 30个商品数据');
    console.log('  - 8个商品分类');
    console.log('  - 5个测试用户');
    console.log('  - 3个测试订单');
    console.log('  - 5个轮播图');
    console.log('  - 符合小程序尺寸的测试图片');
    
    console.log('\n🔗 图片访问地址:');
    console.log('  - 商品图片: https://via.placeholder.com/400x400/...');
    console.log('  - 轮播图: https://via.placeholder.com/750x300/...');
    console.log('  - 分类图标: https://via.placeholder.com/100x100/...');
    
  } catch (error) {
    console.error('\n❌ 设置失败:', error.message);
    process.exit(1);
  }
}

// 运行主函数
if (require.main === module) {
  main();
}

module.exports = {
  executeSQLFile,
  generateTestImages,
  checkEnvironment
};

