# 2D Tank Battle Game

一个基于 Phaser 3 和 TypeScript 开发的经典2D坦克大战游戏。

![Game Screenshot](public/assets/tank/logo.jpg)

## 🎮 游戏特色

- **经典坦克大战玩法** - 重现经典坦克大战的核心体验
- **多种坦克类型** - 玩家坦克和敌方坦克，各具特色
- **丰富的地图元素** - 砖墙、铁墙、草地、水域等多种地形
- **完整的游戏系统** - 包含生命值、得分、关卡系统
- **现代化技术栈** - 使用 Phaser 3 + TypeScript + Vite 构建

## 🚀 快速开始

### 环境要求

- Node.js (推荐 16.0 或更高版本)
- npm 或 yarn

### 安装和运行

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

## 🎯 游戏玩法

### 控制方式

- **方向键** - 控制坦克移动
- **空格键** - 发射子弹
- **移动端** - 支持触屏控制

### 游戏目标

- 消灭所有敌方坦克
- 保护己方基地不被摧毁
- 收集道具获得额外能力

## 🏗️ 项目结构

```
2DTankGame/
├── public/                 # 静态资源
│   └── assets/
│       ├── tank/          # 坦克游戏资源
│       │   ├── levels/    # 关卡配置
│       │   ├── sound/     # 音效文件
│       │   └── *.png      # 游戏精灵图
│       └── audio/         # 背景音乐
├── src/                   # 源代码
│   ├── game/
│   │   ├── scenes/        # 游戏场景
│   │   │   ├── TankBattle.ts  # 主要坦克战斗场景
│   │   │   ├── MainMenu.ts    # 主菜单
│   │   │   └── ...
│   │   ├── sprites/       # 游戏精灵类
│   │   │   ├── PlayerTank.ts  # 玩家坦克
│   │   │   ├── EnemyTank.ts   # 敌方坦克
│   │   │   ├── TankBullet.ts  # 坦克子弹
│   │   │   └── ...
│   │   ├── managers/      # 游戏管理器
│   │   └── utils/         # 工具类
│   └── main.ts           # 应用入口
├── vite/                 # Vite 配置
└── docs/                 # 文档
```

## 🎨 技术特性

### 核心技术

- **Phaser 3.90.0** - 现代化的HTML5游戏框架
- **TypeScript 5.7.2** - 类型安全的JavaScript超集
- **Vite 6.3.1** - 快速的构建工具

### 游戏系统

- **精灵动画系统** - 流畅的坦克移动和爆炸动画
- **碰撞检测** - 精确的物理碰撞系统
- **音效管理** - 完整的背景音乐和音效系统
- **关卡系统** - 支持多个预设关卡
- **移动端适配** - 响应式设计，支持触屏操作

## 🎵 资源文件

### 音效系统
- 背景音乐 (BGM)
- 坦克移动音效
- 射击音效
- 爆炸音效
- UI交互音效

### 视觉资源
- 坦克精灵图 (玩家/敌方)
- 地形瓦片 (砖墙/铁墙/草地/水域)
- 特效动画 (爆炸/护盾)
- UI元素 (生命值/得分显示)

## 📱 移动端支持

游戏完全支持移动设备：
- 触屏虚拟摇杆控制移动
- 触屏按钮控制射击
- 响应式UI适配不同屏幕尺寸
- 全屏模式支持

## 🛠️ 开发指南

### 可用命令

| 命令 | 描述 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run dev-nolog` | 启动开发服务器(无日志) |
| `npm run build-nolog` | 构建生产版本(无日志) |

### 添加新关卡

1. 在 `public/assets/tank/levels/` 目录下创建新的JSON文件
2. 按照现有关卡格式定义地图布局
3. 在游戏代码中注册新关卡

### 自定义坦克

1. 在 `src/game/sprites/` 目录下创建新的坦克类
2. 继承基础 `Tank` 类
3. 实现自定义的移动和射击逻辑

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🎯 未来计划

- [ ] 多人对战模式
- [ ] 更多坦克类型和武器
- [ ] 关卡编辑器
- [ ] 成就系统
- [ ] 排行榜功能
- [ ] 更多特效和动画

## 📞 联系方式

- GitHub: [@lookguangyu](https://github.com/lookguangyu)
- 项目链接: [https://github.com/lookguangyu/2DTankGame](https://github.com/lookguangyu/2DTankGame)

---

⭐ 如果这个项目对您有帮助，请给它一个星标！
