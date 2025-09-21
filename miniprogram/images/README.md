# 图片资源说明

## 📁 目录结构

```
images/
├── home.png              # 首页图标 (81x81px)
├── home-active.png       # 首页激活图标 (81x81px)
├── category.png          # 分类图标 (81x81px)
├── category-active.png   # 分类激活图标 (81x81px)
├── cart.png              # 购物车图标 (81x81px)
├── cart-active.png       # 购物车激活图标 (81x81px)
├── profile.png           # 个人中心图标 (81x81px)
├── profile-active.png    # 个人中心激活图标 (81x81px)
└── README.md            # 说明文件
```

## ⚠️ 重要提示

**当前所有图标文件都是占位符文本文件，不是真正的PNG图片！**

您需要将这些文件替换为真实的PNG图标文件，尺寸要求：**81x81像素**

## 🎨 图标要求

### TabBar图标规范
- **尺寸**: 81x81像素
- **格式**: PNG
- **背景**: 透明
- **颜色**: 
  - 普通状态: #999999 (灰色)
  - 激活状态: #ff6b6b (红色)

### 图标设计建议
- 使用简洁的线条图标
- 保持视觉一致性
- 确保在小尺寸下清晰可见
- 符合微信小程序设计规范

## 🔧 解决方案

### 方案1: 使用在线图标生成器
1. 访问 [iconfont.cn](https://www.iconfont.cn/) 或 [iconpark.cn](https://iconpark.cn/)
2. 搜索相关图标（首页、分类、购物车、个人中心）
3. 下载PNG格式，尺寸调整为81x81px
4. 替换对应的占位符文件

### 方案2: 使用设计工具
1. 使用Figma、Sketch、Photoshop等设计工具
2. 创建81x81px的画布
3. 设计符合要求的图标
4. 导出为PNG格式
5. 替换对应的占位符文件

### 方案3: 使用临时解决方案
在 `app.json` 中暂时移除图标配置：

```json
{
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#ff6b6b",
    "backgroundColor": "#ffffff",
    "borderStyle": "black",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "首页"
        // 暂时移除 iconPath 和 selectedIconPath
      }
      // ... 其他配置
    ]
  }
}
```

## 📱 测试方法

1. 在微信开发者工具中编译项目
2. 查看底部TabBar是否显示图标
3. 检查控制台是否有图片加载错误
4. 在真机上测试图标显示效果

## 🎯 推荐图标

### 首页图标
- 🏠 房子图标
- 🏡 小房子图标
- 📱 手机图标

### 分类图标
- 📂 文件夹图标
- 🗂️ 分类图标
- 📋 列表图标

### 购物车图标
- 🛒 购物车图标
- 🛍️ 购物袋图标
- 🛒 手推车图标

### 个人中心图标
- 👤 用户图标
- 👥 用户组图标
- ⚙️ 设置图标

## 🔗 相关资源

- [微信小程序设计指南](https://developers.weixin.qq.com/miniprogram/design/)
- [TabBar配置文档](https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html#tabbar)
- [图标设计规范](https://developers.weixin.qq.com/miniprogram/design/#%E5%9B%BE%E6%A0%87)

