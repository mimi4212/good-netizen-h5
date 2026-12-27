# 校园好网民互动答题 H5

面向「网创梦工厂」赛道的手机端 H5：竖屏翻页叙事 + 答题闯关 + 结果称号。纯 HTML/CSS/JS，无依赖、无构建。

- 在线访问（国内镜像，推荐提交用）：https://nosy-llama-d1g49y10r5de65be6-1583203142.tcloudbaseapp.com
- 在线访问（GitHub Pages）：https://mimi4212.github.io/good-netizen-h5/
- 仓库地址：https://github.com/mimi4212/good-netizen-h5
- 国内镜像托管：腾讯云 CloudBase 静态网站托管，环境 nosy-llama-d1g49y10r5de65be6

## 目录结构

```
good-netizen-h5/
├── index.html          # 页面结构：封面、序章、结果屏（答题屏由 JS 注入）
├── css/style.css       # 全部样式与动画
├── js/questions.js     # 题库、选项、解析、称号配置
├── js/app.js           # 翻页、答题判定、计分、结果逻辑
└── README.md
```

## 本地预览

- 直接双击 `index.html` 用浏览器打开
- 或在目录内起静态服务：`npx serve .`
- 手机预览：浏览器开发者工具切手机模式；或手机与电脑同一局域网，访问 `http://电脑IP:端口`

## 部署与更新

当前已上线两处，内容相同：

- 国内镜像（提交推荐用）：腾讯云 CloudBase 静态网站托管，环境 `nosy-llama-d1g49y10r5de65be6`。更新：控制台 → 静态网站托管 → 文件管理，上传改动的文件覆盖即可
- GitHub Pages：`git push` 到 `main` 分支后自动重新构建

上线后确认手机微信内能正常打开、能上下滑动翻页。

## 修改内容

只改 `js/questions.js`：

- 题目：`question`、`options`、`answer`（正确选项下标，从 0 开始）、`explain`
- 称号：`H5_TIERS`，按 `min`（答对题数）从高到低排

改题目数量不用动其他文件，进度条和计分自动适配。

## 参赛提交要点

- 赛道：网创梦工厂 → H5 类，交作品网络链接
- 作者 5 人以内，指导教师 1 名；提交后作品名称、作者不可修改
- 作品须已在网络发表；不得以 AI 生成内容为主体，本页文案与图形均为原创、代码绘制，如后续加入 AI 生成素材需按《人工智能生成合成内容标识办法》标注并在提交时填报
- 提交平台：shwlwh.yiban.cn
