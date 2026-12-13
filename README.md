# 蒋沪昇 · Pxander

[个人网站](https://0811-git.github.io/jhs-website/) · [Jexa](https://0811-git.github.io/jhs-website/#jexa) · [DeepSeek 余额小组件](https://0811-git.github.io/jhs-website/#deepseek) · [机械制图练习](https://0811-git.github.io/jhs-website/#cad)

首页直接展示三个交互作品和个人介绍，也提供简历打印。旧的作品页地址会自动定位到首页对应的作品。Jexa 展示开发中的聊天界面，DeepSeek 展示示例用量，机械制图页支持拖动或按方向键旋转三维模型。

## 预览与发布

直接打开 `index.html` 可以离线浏览。所有页面使用相对路径，支持 GitHub Pages 的项目子目录。

在仓库根目录执行 `npm ci` 和 `npm run build`。构建脚本检查 HTML 中的本地链接，只把清单中的文件复制到 `dist/`。推送到 `main` 后，GitHub Actions 自动发布该目录。

## 修改交互组件

`shape-grid/` 包含 React Bits 的 [ShapeGrid](https://reactbits.dev/)、首页标题动画和 Jexa 手机演示。修改 JSX 或组件样式后，在该目录运行 `npm install` 和 `npm run build`，将更新后的 `shape-grid.js` 与 `shape-grid.css` 一起提交。网站使用预先打包的文件，访客无需安装依赖或提供密钥。

[React 许可](shape-grid/LICENSE-React.txt) · [React Bits 许可](shape-grid/LICENSE-ReactBits.md)
