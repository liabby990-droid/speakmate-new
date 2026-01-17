# 🎤 英语口语对练 | SpeakMate

一个基于 AI 的智能英语口语学习助手，支持语音识别、发音评估和实时对话纠正。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)
![HTML5](https://img.shields.io/badge/HTML5-Ready-orange.svg)

## ✨ 特性

- 🤖 **AI 对话伙伴** - 使用智谱 AI GLM 模型，自然流畅的英语对话
- 🎙️ **语音识别** - 基于 Web Speech API，实时语音转文字
- 📊 **发音评估** - 智能评分系统，帮助改进发音
- 📝 **语法纠正** - AI 自动检测并纠正语法错误
- 📈 **学习统计** - 追踪练习进度和连续学习天数
- 💾 **本地存储** - 所有数据保存在浏览器本地
- 📱 **响应式设计** - 支持电脑和手机浏览器

## 🚀 快速开始

### 1. 克隆或下载项目

```bash
git clone <repository-url>
cd english-speaking-practice
```

### 2. 打开应用

直接用浏览器打开 `index.html` 文件即可使用。

### 3. 配置 API Key

1. 访问 [智谱 AI 开放平台](https://open.bigmodel.cn/)
2. 注册账号并创建 API Key
3. 在应用中点击右上角设置按钮 ⚙️
4. 输入 API Key 并保存

## 📖 使用说明

### 对话练习

1. **语音输入**：按住麦克风按钮说话，松开后自动识别
2. **文字输入**：在输入框中输入文字，点击发送
3. **查看反馈**：AI 会纠正语法错误并提供改进建议
4. **发音评分**：语音输入后会显示发音清晰度评分（0-100）

### 学习统计

- **对话次数**：累计进行的对话轮数
- **练习时长**：累计练习时间（分钟）
- **连续天数**：连续学习的天数（Streak）
- **平均评分**：发音评分的平均值

### 设置选项

- 保存/修改 API Key
- 清除对话历史
- 导出学习数据（JSON 格式）

## 🛠️ 技术栈

| 技术 | 说明 |
|------|------|
| HTML5 | 页面结构 |
| CSS3 | 样式和响应式布局 |
| JavaScript (ES6+) | 核心逻辑 |
| Web Speech API | 语音识别 |
| 智谱 AI GLM API | AI 对话引擎 |
| localStorage | 数据持久化 |

## 📁 项目结构

```
english-speaking-practice/
├── index.html          # 主页面
├── css/
│   └── style.css      # 样式文件
├── js/
│   ├── app.js         # 主应用控制器
│   ├── ui.js          # UI 交互逻辑
│   ├── speech.js      # 语音识别模块
│   ├── glm-api.js     # 智谱 AI API 集成
│   └── storage.js     # 数据存储模块
└── README.md          # 项目说明
```

## 🌐 浏览器兼容性

| 功能 | Chrome | Safari | Edge | Firefox |
|------|--------|--------|------|---------|
| 语音识别 | ✅ | ⚠️ 部分 | ✅ | ❌ |
| 基础功能 | ✅ | ✅ | ✅ | ✅ |

**推荐**：使用 Chrome 或 Edge 浏览器获得最佳体验。

## 🔧 配置说明

### 智谱 AI API

- **端点**：`https://open.bigmodel.cn/api/paas/v4/chat/completions`
- **模型**：`glm-4-flash`（免费）
- **新用户福利**：25 元免费额度

### 系统提示词

应用默认使用以下系统提示词，可以在 `js/glm-api.js` 中修改：

```
你是一位专业的英语口语教练，名叫 "SpeakMate"。
你的职责是：
1. 对话引导
2. 即时反馈
3. 纠正建议
4. 鼓励为主
5. 难度调整
```

## 📊 发音评分标准

| 分数 | 等级 | 说明 |
|------|------|------|
| 90-100 | 优秀 | 发音非常清晰 |
| 75-89 | 良好 | 发音清晰，稍有不足 |
| 60-74 | 一般 | 需要改进 |
| 0-59 | 差 | 需要多练习 |

## 🚀 部署

### Vercel 部署（推荐）

1. 将代码推送到 GitHub
2. 在 [Vercel](https://vercel.com/) 导入项目
3. 设置环境变量（可选）
4. 自动部署完成

### GitHub Pages 部署

1. 将代码推送到 GitHub
2. 进入仓库 Settings → Pages
3. 选择分支和目录
4. 访问 `https://username.github.io/repo-name`

### 本地服务器

使用 Python 启动本地服务器：

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

然后访问 `http://localhost:8000`

## 🔒 隐私说明

- 所有对话数据存储在浏览器本地（localStorage）
- 不会上传到任何服务器（除了 AI API 调用）
- AI API 调用遵循智谱 AI 的隐私政策
- 可以随时清除本地数据

## 📝 开发计划

- [ ] 支持更多场景化对话
- [ ] 添加词汇收藏功能
- [ ] 集成语音合成（TTS）
- [ ] 支持多语言界面
- [ ] 添加用户账户系统
- [ ] 支持导入/导出学习进度

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- [智谱 AI](https://open.bigmodel.cn/) - 提供 AI 能力
- [Speak](https://www.speak.com/) - 产品灵感来源
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) - 语音识别

---

**Made with ❤️ for English Learners**

如果你觉得这个项目有帮助，请给一个 ⭐ Star！
