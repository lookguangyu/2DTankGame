#!/bin/bash

# 2DTank游戏上传到GitHub脚本
# 使用方法: ./upload_to_github.sh

echo "🚀 开始准备2DTank游戏上传到GitHub..."

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误: 请在2DTank项目根目录运行此脚本"
    exit 1
fi

# 1. 清理项目
echo "🧹 清理项目文件..."
rm -rf node_modules dist

# 2. 更新package.json
echo "📝 更新package.json..."
cat > package.json << 'EOF'
{
    "name": "2dtank-battle-game",
    "description": "A classic 2D Tank Battle Game built with Phaser 3 and TypeScript",
    "version": "1.0.0",
    "repository": {
        "type": "git",
        "url": "git+https://github.com/lookguangyu/2DTankGame.git"
    },
    "author": "lookguangyu",
    "license": "MIT",
    "licenseUrl": "http://www.opensource.org/licenses/mit-license.php",
    "bugs": {
        "url": "https://github.com/lookguangyu/2DTankGame/issues"
    },
    "homepage": "https://github.com/lookguangyu/2DTankGame#readme",
    "scripts": {
        "dev": "vite --config vite/config.dev.mjs",
        "build": "vite build --config vite/config.prod.optimized.mjs",
        "dev-nolog": "vite --config vite/config.dev.mjs",
        "build-nolog": "vite build --config vite/config.prod.mjs"
    },
    "devDependencies": {
        "typescript": "~5.7.2",
        "vite": "^6.3.1"
    },
    "dependencies": {
        "phaser": "^3.90.0",
        "terser": "^5.39.0"
    }
}
EOF

# 3. 创建.gitignore
echo "📄 创建.gitignore..."
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Build outputs
dist/
build/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE files
.vscode/
.idea/
*.swp
*.swo
*~

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock
EOF

# 4. 创建README.md
echo "📖 创建README.md..."
cat > README.md << 'EOF'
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
EOF

# 5. 初始化Git仓库
echo "🔧 初始化Git仓库..."
if [ ! -d ".git" ]; then
    git init
fi

# 6. 添加所有文件
echo "📦 添加文件到Git..."
git add .

# 7. 创建提交
echo "💾 创建Git提交..."
git commit -m "🎮 Initial commit: 2D Tank Battle Game

✨ Features:
- Complete tank battle game with Phaser 3 + TypeScript
- Player vs enemy tank combat system
- 15 challenging levels with various terrains
- Full sound effects and background music
- Mobile touch controls support
- Responsive design for all devices

🛠️ Tech Stack:
- Phaser 3.90.0
- TypeScript 5.7.2
- Vite 6.3.1

🎯 Game Elements:
- Multiple tank types
- Destructible terrain (brick walls)
- Indestructible obstacles (iron walls)
- Water and grass terrain
- Power-ups and bonuses
- Score and life system"

echo ""
echo "✅ 项目准备完成！"
echo ""
echo "🚀 现在请执行以下命令完成上传："
echo ""
echo "1️⃣  在GitHub创建新仓库 '2DTankGame'"
echo "2️⃣  然后运行以下命令："
echo ""
echo "   git remote add origin https://github.com/lookguangyu/2DTankGame.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "🎉 完成后您的游戏就会出现在 https://github.com/lookguangyu/2DTankGame"
EOF

chmod +x upload_to_github.sh
