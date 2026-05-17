# AI 工具集 - 前端

基于 Vue 3 + Vite + Element Plus 的 AI 工具前端项目，提供 TTS、OCR 和录音功能。

## 功能特性

1. **文字转语音 (TTS)** - 输入文字，转换为语音音频，支持播放和下载
2. **图片文字识别 (OCR)** - 上传图片，识别图片中的文字
3. **录音** - 使用浏览器麦克风录音，支持预览和下载（纯前端实现）

## 技术栈

- Vue 3
- Vite
- Vue Router
- Axios
- Element Plus

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

 前端将在 http://localhost:5173 运行

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
ai-web/
├── src/
│   ├── components/
│   │   ├── TextToSpeech.vue    # 文字转语音组件
│   │   ├── ImageOCR.vue        # 图片文字识别组件
│   │   └── Recorder.vue        # 录音组件
│   ├── views/
│   │   └── Home.vue            # 主页面（Tab 切换）
│   ├── layouts/
│   │   └── MainLayout.vue      # 主布局组件（侧边栏菜单）
│   ├── router/
│   │   └── index.js            # 路由配置
│   ├── services/
│   │   └── api.js              # API 调用封装
│   ├── App.vue                 # 根组件
│   ├── main.js                 # 入口文件
│   └── style.css               # 全局样式
├── index.html
├── vite.config.js              # Vite 配置（含 API 代理）
└── package.json
```

## API 代理说明

 前端通过 Vite 代理将 `/api` 请求转发到后端服务 `http://localhost:3000`

## 后端 API 要求

### 1. 文字转语音
```
POST /api/tts/synthesize
Body: { text: string, voice?: string, lang?: string, rate?: string, volume?: string, pitch?: string }
Response: audio/mpeg 流

GET /api/tts/voices
Query: locale?
Response: { voices: [], count: number }

GET /api/tts/voices/zh
Response: { voices: [], count: number }
```

### 2. 图片文字识别
```
POST /api/ocr/recognize
Body: multipart/form-data (file 文件字段, language?)
Response: { code: 200, message: "success", data: { text: string, language: string, confidence: number } }
```
