# 部署指南

## 🚀 GitHub 部署步骤

### 1. 创建 GitHub 仓库

1. 登录 [GitHub](https://github.com)
2. 点击右上角的 "+" 按钮，选择 "New repository"
3. 填写仓库信息：
   - **Repository name**: `2DTankGame`
   - **Description**: `A 2D Tank Battle Game built with Phaser 3 and TypeScript`
   - **Visibility**: Public (推荐) 或 Private
   - **不要**勾选 "Initialize this repository with a README"
4. 点击 "Create repository"

### 2. 连接本地仓库到 GitHub

在项目根目录执行以下命令：

```bash
# 添加远程仓库 (替换 YOUR_USERNAME 为您的 GitHub 用户名)
git remote add origin https://github.com/YOUR_USERNAME/2DTankGame.git

# 推送代码到 GitHub
git branch -M main
git push -u origin main
```

### 3. 设置 GitHub Pages (可选)

如果您想要在线演示游戏：

1. 在 GitHub 仓库页面，点击 "Settings"
2. 滚动到 "Pages" 部分
3. 在 "Source" 下选择 "Deploy from a branch"
4. 选择 "main" 分支和 "/ (root)" 文件夹
5. 点击 "Save"

**注意**: 由于项目需要构建，您需要先运行 `npm run build` 并提交 `dist` 文件夹，或者设置 GitHub Actions 自动构建。

## 🔧 自动化部署 (GitHub Actions)

创建 `.github/workflows/deploy.yml` 文件来自动化部署：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      if: github.ref == 'refs/heads/main'
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

## 🌐 其他部署选项

### Netlify 部署

1. 登录 [Netlify](https://netlify.com)
2. 点击 "New site from Git"
3. 选择您的 GitHub 仓库
4. 设置构建命令：`npm run build`
5. 设置发布目录：`dist`
6. 点击 "Deploy site"

### Vercel 部署

1. 登录 [Vercel](https://vercel.com)
2. 点击 "New Project"
3. 导入您的 GitHub 仓库
4. Vercel 会自动检测设置
5. 点击 "Deploy"

### 本地构建和部署

```bash
# 构建生产版本
npm run build

# dist 文件夹包含所有需要的文件
# 将 dist 文件夹内容上传到任何静态文件服务器
```

## 📋 部署检查清单

- [ ] 清理了 `node_modules` 和 `dist` 文件夹
- [ ] 更新了 `package.json` 中的仓库信息
- [ ] 创建了 `.gitignore` 文件
- [ ] 编写了详细的 `README.md`
- [ ] 提交了所有更改到 Git
- [ ] 创建了 GitHub 仓库
- [ ] 推送代码到 GitHub
- [ ] (可选) 设置了 GitHub Pages 或其他部署平台

## 🔍 故障排除

### 常见问题

1. **推送失败**: 检查远程仓库 URL 是否正确
2. **构建失败**: 确保所有依赖都在 `package.json` 中
3. **游戏无法加载**: 检查资源文件路径是否正确
4. **GitHub Pages 404**: 确保 `dist` 文件夹已提交并包含 `index.html`

### 有用的命令

```bash
# 检查远程仓库
git remote -v

# 查看提交历史
git log --oneline

# 强制推送 (谨慎使用)
git push -f origin main

# 检查文件状态
git status
```

## 📞 获取帮助

如果遇到问题，可以：

1. 查看 [GitHub 文档](https://docs.github.com)
2. 搜索相关错误信息
3. 在项目 Issues 中提问
4. 联系项目维护者

---

祝您部署顺利！🎉
