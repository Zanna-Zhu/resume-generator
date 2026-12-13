<div align="center">

# 简历生成器

### 让你的简历脱颖而出

一款功能丰富的在线简历生成工具 · 实时预览 · 多主题切换 · PDF / Word 导出 · 3D宇宙版"成长的痕迹"

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/Zanna-Zhu/resume-generator/pulls)
[![Made with HTML](https://img.shields.io/badge/Made%20with-HTML%2FCSS%2FJS-orange.svg)]()

**[🚀 在线体验](https://zanna-zhu.github.io/resume-generator/)** · **[⭐ 给个Star](https://github.com/Zanna-Zhu/resume-generator)** · **[📝 开始使用](https://zanna-zhu.github.io/resume-generator/简历生成器.html)**

</div>

---

## ✨ 功能特性

### 📝 实时预览
左侧填写表单，右侧同步预览效果。所见即所得，告别来回切换的烦恼。

### 🎨 多主题切换
内置 5+ 精选主题，一键切换整体风格：
- **水仙花** — 清新淡雅，适合文职岗位
- **科技感** — 现代简约，适合互联网行业
- **毛玻璃** — 时尚前卫，适合创意岗位
- **羊皮纸** — 复古文艺，适合人文方向
- **黑白画廊** — 极简专业，适合金融咨询

### 📄 PDF / Word 一键导出
A4 标准尺寸，支持高质量 PDF 和可编辑 Word（.docx）简历。Word 导出保留当前可见内容、板块顺序、主题色、字体、证件照和局部加粗，适合投递后继续修改。

### 🔄 板块排序
教育、实习、实践、校园……自由调整各板块的前后顺序，突出你的核心优势。

### ✨ AI 语句润色
内置语句优化引擎，支持专业精炼、结果导向等多种风格。让你的经历描述更专业、更有说服力。

### 🌌 3D 宇宙版"成长的痕迹"
使用 Three.js 构建沉浸式 3D 星系场景，将人生经历可视化为宇宙星系：
- 不同阶段 = 不同星系（教育星系、实习星系、实践星系……）
- 不同经历 = 不同星球，点击查看详情
- 鼠标拖动旋转视角，滚轮缩放
- 底部导航按钮在星系间穿梭
- 支持导出为独立 HTML 文件分享

### 💼 求职语言库
内置丰富的求职话术参考库，涵盖自我介绍、项目描述、离职原因等常见场景。

### 💾 本地存储
数据自动保存在浏览器本地，无需注册账号，隐私安全。支持历史版本恢复。

---

## 🚀 快速开始

### 在线使用（推荐）
直接访问 **[在线体验地址](https://zanna-zhu.github.io/resume-generator/)**，点击"立即使用"即可开始。

### 本地使用
1. 克隆仓库：
   ```bash
   git clone https://github.com/Zanna-Zhu/resume-generator.git
   ```
2. 在浏览器中打开 `简历生成器.html`

> 无需安装任何依赖，无需 Node.js 环境，打开即用。

---

## 📁 文件结构

```
简历生成器/
├── index.html                  # 营销落地页（站点入口）
├── 简历生成器.html              # 主应用（核心功能）
├── job_language_lib.js         # 求职语言库数据（主应用依赖）
├── resume_templates.js         # 简历主题模板（主应用依赖）
├── word_export.js              # 导出 Word 简历模块（主应用依赖）
├── word_export.js              # Word (.docx) 导出模块
├── README.md
├── LICENSE
├── wrangler.toml               # Cloudflare Pages 部署配置
├── .github/workflows/
│   └── deploy.yml              # GitHub Actions 自动部署
├── 3D宇宙场景/
│   ├── 成长的痕迹_3D宇宙版.html   # 3D 宇宙场景导出模板
│   └── 宇宙场景模块_v3.js        # Three.js 场景模块源码
└── 部署运维/
    ├── 01-发布部署/              # 部署、同步、等待发布完成
    ├── 02-配置初始化/            # 仓库/工作流/域名初始化配置
    ├── 03-检查验证/              # 令牌、工作流、线上内容校验
    └── 04-测试调试/              # Cloudflare API 测试与问题排查
```

> 站点文件必须保留在根目录：`wrangler pages deploy .` 部署的是仓库根目录，且页面之间使用相对路径引用。

### 部署运维脚本

脚本已按用途归类，统一使用 `ROOT_DIR`（脚本往上三级）定位项目根目录，移动目录后无需改路径：

| 目录 | 说明 |
|------|------|
| `01-发布部署/` | `deploy_*.py` 部署发布、`sync_github_*.py` 同步源码到仓库、`wait_*.py` 等待发布完成、`get_deploy_url.py` 获取访问地址 |
| `02-配置初始化/` | `setup_*.py` 仓库与工作流初始化、`enable_github_pages.py` 开启 Pages、`fix_workflow.py` 修复工作流 |
| `03-检查验证/` | `check_*.py` 检查令牌/部署/工作流状态、`verify_*.py` 校验线上内容 |
| `04-测试调试/` | `test_cf_*.py` Cloudflare API 连通性与上传测试、`debug_*.py` 问题排查 |

> ⚠️ 部分脚本内含明文 GitHub Token，仅限本地使用，切勿公开上传或分享。

---

## 🛠 技术栈

- **HTML / CSS / JavaScript** — 原生三件套，零依赖
- **Three.js** — 3D 宇宙场景渲染
- **html2pdf.js** — PDF 导出
- **docx** — 可编辑 Word（.docx）导出
- **localStorage** — 数据本地持久化
- **GitHub Pages** — 在线部署

---

## 📸 功能展示

| 实时预览 | 多主题切换 |
|---------|-----------|
| 左侧填写，右侧实时同步 | 5+主题一键切换 |

| 3D宇宙 | PDF导出 |
|--------|--------|
| 沉浸式星系场景 | A4标准格式导出 |

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

- 发现 Bug？请提交 [Issue](https://github.com/Zanna-Zhu/resume-generator/issues)
- 有新功能想法？欢迎 [PR](https://github.com/Zanna-Zhu/resume-generator/pulls)
- 觉得好用？请点个 **⭐ Star** 支持一下！

---

## 📄 License

[MIT License](LICENSE) - 本项目完全开源，可自由使用。

---

<div align="center">

**如果这个项目帮助到了你，请给个 ⭐ Star！**

[![Star History](https://img.shields.io/github/stars/Zanna-Zhu/resume-generator?style=social)](https://github.com/Zanna-Zhu/resume-generator)

</div>
