# 人脸识别相册 Web 应用

这是一个基于 Web 的相册应用，通过摄像头和人脸识别技术，用户可以通过摇头来切换图片。

## 功能特性

- 📷 **自动开启摄像头**：打开页面自动启动摄像头
- 👤 **实时人脸检测**：使用 TensorFlow.js 和 MediaPipe FaceMesh 模型进行人脸检测
- 🎯 **头部方向识别**：检测用户头部左右转动
- 🖼️ **智能相册切换**：
  - 向左转头 → 切换到上一张图片
  - 向右转头 → 切换到下一张图片
- 🎮 **多种控制方式**：
  - 头部转动控制
  - 鼠标点击按钮
  - 键盘左右箭头键

## 技术栈

- **前端**：原生 HTML/CSS/JavaScript
- **机器学习**：
  - TensorFlow.js 4.11.0
  - MediaPipe Face Landmarks Detection 1.0.2
- **图片来源**：Unsplash 高质量图片

## 使用方法

### 1. 直接在浏览器中打开

由于使用了 CDN 加载的库，可以直接在浏览器中打开 `index.html` 文件。

**注意**：某些浏览器可能需要通过 HTTP(S) 协议访问才能使用摄像头。

### 2. 使用本地服务器（推荐）

#### Python 3:
```bash
cd detect
python -m http.server 8000
```

#### Python 2:
```bash
cd detect
python -m SimpleHTTPServer 8000
```

#### Node.js:
```bash
cd detect
npx http-server -p 8000
```

然后在浏览器中访问：`http://localhost:8000`

### 3. 使用 VS Code Live Server

1. 安装 "Live Server" 扩展
2. 右键点击 `index.html`
3. 选择 "Open with Live Server"

## 操作说明

1. **允许摄像头权限**：首次打开页面时，浏览器会请求摄像头权限，请点击"允许"
2. **等待模型加载**：页面会显示"加载模型中..."，等待几秒钟
3. **开始使用**：
   - 看向摄像头，保持面部在画面中
   - 向左转头切换到上一张图片
   - 向右转头切换到下一张图片
   - 或使用下方的按钮手动切换

## 相册图片列表

1. **Mountain Vista** - 山景
2. **City Lights** - 城市夜景
3. **Tech Circuit** - 科技电路
4. **Forest Path** - 森林小径
5. **Urban Building** - 城市建筑
6. **Abstract Waves** - 抽象波浪

## 浏览器兼容性

- ✅ Chrome 90+
- ✅ Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Opera 76+

**注意**：需要浏览器支持以下特性：
- WebRTC (getUserMedia)
- WebGL
- ES6+

## 项目结构

```
detect/
├── index.html      # 主页面
├── styles.css      # 样式文件
├── app.js          # JavaScript 逻辑
└── README.md       # 说明文档
```

## 工作原理

1. **摄像头捕获**：使用 `navigator.mediaDevices.getUserMedia()` API 获取摄像头视频流
2. **人脸检测**：使用 MediaPipe FaceMesh 模型实时检测人脸的 468 个关键点
3. **方向识别**：
   - 计算鼻尖和眼睛中点的相对位置
   - 根据偏移量判断头部转向
   - 使用历史记录确保方向稳定
4. **图片切换**：
   - 检测到稳定的左/右方向后触发切换
   - 添加冷却时间防止连续触发

## 性能优化

- 使用 `requestAnimationFrame` 进行流畅的检测循环
- 只绘制部分关键点以提高渲染性能
- 添加处理标志避免重复检测
- 1秒冷却时间防止误操作

## 常见问题

### Q: 摄像头无法打开？
A: 请检查：
- 浏览器是否有摄像头权限
- 是否通过 HTTPS 或 localhost 访问
- 摄像头是否被其他应用占用

### Q: 模型加载失败？
A: 请检查：
- 网络连接是否正常
- 是否能访问 CDN（cdn.jsdelivr.net）
- 浏览器控制台是否有错误信息

### Q: 头部转动无法切换图片？
A: 请尝试：
- 将头部转动幅度加大
- 确保面部完整在画面中
- 检查是否在冷却时间内（1秒）

### Q: 检测延迟较高？
A: 这是正常现象，因为：
- 人脸检测需要计算资源
- 模型推理需要时间
- 可以尝试关闭其他占用资源的应用

## 自定义图片

要更换相册图片，编辑 `app.js` 文件中的 `images` 数组：

```javascript
const images = [
    {
        id: 1,
        url: "你的图片URL",
        title: "图片标题",
    },
    // 添加更多图片...
];
```

## 许可证

本项目仅供学习和演示使用。

## 作者

由 AI 助手创建

## 更新日志

### v1.0.0 (2024)
- ✨ 初始版本发布
- 📷 摄像头自动启动
- 👤 人脸检测和方向识别
- 🖼️ 相册浏览功能
- 🎨 响应式设计