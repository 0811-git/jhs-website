# Pxander · Cyber Pixel Portfolio

蒋沪昇的个人网站，机械数控 × AI × 摄影。黑底荧光绿与紫色、像素字体和动态城市主视觉。

## 本地开发

```sh
npm ci
npm run dev
npm run build
npm run preview
```

GitHub Pages 基础路径：`/jhs-website/`，推送 main 后通过现有 Actions 工作流部署。
正式网址：https://0811-git.github.io/jhs-website/

## React Bits 特效

官方组件源码及许可证保存在 `src/components/reactbits/`：

1. DecryptedText — 标题文字解码。
2. GlitchText — PXANDER 鼠标悬停故障效果。
3. AcidSquares — 城市背后的 WebGL 动态方格。
4. ClickSpark — 首屏点击火花。
5. AnimatedContent — 滚动进入时的内容动画。
6. PixelCard — 工具与能力模块的像素交互。

另有原创 SVG 像素城市、无人机、窗灯和信号流动动画。
导航右侧 FX 可关闭动效，偏好保存到本地；初次访问遵循系统的减少动态效果设置。关闭动效后不挂载 Canvas/WebGL 特效，项目和摄影交互仍然可用。

## 内容与交互

- 真实个人资料、两个详细项目、jexa 官网入口、九张照片来自 `src/data/profile.js`。
- 项目卡片打开详情；照片打开原图灯箱，可用左右箭头切换、Esc 退出。
- 固定导航、手机菜单、邮件链接、邮箱复制、GitHub 链接。
- `public/photos/` 保存照片；`public/fonts/` 保存 Silkscreen 像素字体及 OFL 许可证。

## 浏览器验证

启动预览后运行 `npm run test:portfolio`。支持 `QA_URL` 指定生产地址。测试覆盖手机导航、项目弹窗、键盘摄影切换、动效偏好持久化及 320/390/768/1440px 布局。Windows 使用系统 Edge；其他平台需安装 Playwright Chromium。
