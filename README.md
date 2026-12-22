<div align="center">
  <img src="./site/pura.svg" width="64" alt="">
  <h1>Pura · Zotero Agent</h1>
  <p>从查找论文到写下发现，让 Agent 和你在同一座文献库里工作。</p>
  <p>
    <a href="https://pura.sanyue.de/">官网</a> ·
    <a href="https://pura.sanyue.de/#demo">观看实机演示</a> ·
    <a href="https://github.com/MarSeventh/Zotero-Pura/releases/latest">下载最新版</a> ·
    <a href="https://github.com/MarSeventh/Zotero-Pura/issues">反馈</a>
  </p>
  <a href="https://pura.sanyue.de/#demo">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="./site/media/views/discovery.webp">
      <img src="./docs/images/hero.webp" width="900" alt="观看实机演示，跟随 Agent 从筛选三篇论文到保存一份对比笔记">
    </picture>
  </a>
</div>

在 Zotero 侧栏里，用 **Chat** 讨论正在读的论文，或把一项完整的工作交给 **Agent**。它能找到一组相关研究，对照原文梳理异同，再把比较结果写进笔记。每一步都能查看，哪些操作需要先问你，由你决定。

## 为课题整理一份书单

从库里已有的论文出发，让 Agent 沿着参考文献和被引记录寻找相关研究。选好想读的论文，它可以按 DOI 导入条目，查找可用的全文。

面对不断增长的文献库，Agent 能补全题录、排查重复条目，批量整理分类和标签。先看整理方案，再决定是否写入。保存常用规则，下一批论文也能照此整理。

[![Agent 列出整理方案，等待确认三篇论文的分类和标签](./site/media/closeups/agent.webp)](./site/media/views/agent.webp)

## 从结论追溯到原文

先借助大纲理清文章的结构，再围绕正文、公式和图表提问。回答里的引用带你回到原文，值得保留的证据可以直接标在 PDF 上。

当问题牵涉多篇论文，把它们和已有的笔记、批注放在一起。让 Agent 对照各篇的研究方法与结论，遇到分歧，再打开分屏逐一核对。

<p>
  <a href="./site/media/views/reading.webp"><img src="./site/media/closeups/reading.webp" width="49%" alt="在论文图表旁核对带有页码引用的回答"></a>
  <a href="./site/media/views/comparison.webp"><img src="./site/media/closeups/comparison.webp" width="49%" alt="并列比较三篇论文的研究方法和主要发现"></a>
</p>

## 把发现写回文献库

让 Agent 将比较结果写成笔记，和论文保存在同一个分类。也可以在画布上编排摘录与问答，按自己的思路组织论点，再回到 Zotero 笔记里继续写。

按课题把会话收进项目。下次打开另一篇论文，还能接着上次的问题往下读。

[![Agent 写入的研究笔记与三篇论文一起保存在 Zotero 中](./site/media/closeups/note.webp)](./site/media/views/note.webp)

## 按你的习惯使用 Zotero

**模型由你选择。** 通过 API 接入云端或本地模型，或在 Zotero 内登录 ChatGPT、Gemini、DeepSeek，带着同一组资料继续讨论。

**权限随会话保存。** 默认每次调用工具前都询问。选择「自动批准」，Agent 可以直接读取和导航，修改文献前再确认。选择「完全访问」，大多数操作可以直接执行，合并重复文献等敏感操作仍需确认。

<p>
  <a href="./site/media/views/web.webp"><img src="./site/media/closeups/web.webp" width="49%" alt="在同一会话中选择网页或 API 模型"></a>
  <a href="./site/media/views/access.webp"><img src="./site/media/closeups/access.webp" width="49%" alt="为当前会话选择 Agent 权限"></a>
</p>

让 Agent 调整 Zotero 的外观和阅读器布局，再为 Pura 选一抹主题色，配上喜欢的照片或插画。

[![山湖、跑车、星月插画、小兔和人像五种主题搭配](./docs/images/personalization.webp)](https://pura.sanyue.de/#personalization)

## 获取 Pura

从[最新发布页](https://github.com/MarSeventh/Zotero-Pura/releases/latest)下载 `.xpi` 安装包。在 Zotero 中打开「工具 → 插件」，点击齿轮，选择「从文件安装插件」，再选中下载的文件。

普通 API 对话和单篇 PDF 问答可以免费使用。Agent、网页对话、多篇 PDF 分析和图片壁纸等功能需要 Pura Pro。[了解功能与模型要求](https://pura.sanyue.de/#faq)

<p align="center"><em>Make Zotero Great Again!</em> · <a href="https://github.com/MarSeventh">MarSeventh</a></p>
