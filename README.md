# 2D Tank Battle Game 🎮

一个基于 Phaser 3 和 TypeScript 开发的经典2D坦克大战游戏。

![Game Logo](public/assets/tank/logo.jpg)

## ✨ 游戏特色

- 🎯 **经典坦克大战玩法** - 重现经典坦克大战的核心体验
- 🚗 **多种坦克类型** - 玩家坦克和敌方坦克，各具特色
- 🗺️ **丰富的地图元素** - 砖墙、铁墙、草地、水域等多种地形
- 🎵 **完整的音效系统** - 背景音乐和各种游戏音效
- 📱 **移动端支持** - 支持触屏控制，适配各种设备
- 🎮 **15个关卡** - 从简单到复杂的渐进式关卡设计

## 🚀 快速开始

### 环境要求
- Node.js 16.0+ 
- npm 或 yarn

### 安装运行
```bash
# 克隆项目
git clone https://github.com/lookguangyu/2DTankGame.git
cd 2DTankGame

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

游戏将在 `http://localhost:8080` 运行。

## 🎮 游戏控制

### 桌面端
- **方向键** - 控制坦克移动
- **空格键** - 发射子弹

### 移动端
- **虚拟摇杆** - 控制移动
- **射击按钮** - 发射子弹

## 🏗️ 技术栈

- **Phaser 3.90.0** - HTML5游戏框架
- **TypeScript 5.7.2** - 类型安全的JavaScript
- **Vite 6.3.1** - 现代化构建工具
- **响应式设计** - 支持各种屏幕尺寸

## 📁 项目结构

```
2DTankGame/
├── public/assets/tank/     # 游戏资源文件
│   ├── levels/            # 关卡配置
│   ├── sound/             # 音效文件
│   └── *.png              # 游戏精灵图
├── src/game/
│   ├── scenes/            # 游戏场景
│   │   └── TankBattle.ts  # 主要坦克战斗场景
│   ├── sprites/           # 游戏精灵类
│   │   ├── PlayerTank.ts  # 玩家坦克
│   │   ├── EnemyTank.ts   # 敌方坦克
│   │   └── TankBullet.ts  # 坦克子弹
│   └── managers/          # 游戏管理器
└── vite/                  # 构建配置
```

## 🎯 游戏特性

- ✅ 完整的坦克战斗系统
- ✅ 多种地形和障碍物
- ✅ 音效和背景音乐
- ✅ 移动端触屏支持
- ✅ 响应式UI设计
- ✅ 15个预设关卡
- ✅ 得分和生命值系统

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🔗 相关链接

- [在线演示](https://lookguangyu.github.io/2DTankGame/) (待部署)
- [问题反馈](https://github.com/lookguangyu/2DTankGame/issues)
- [作者主页](https://github.com/lookguangyu)

---

⭐ 如果这个项目对您有帮助，请给它一个星标！
