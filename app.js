// 相册图片数据
const images = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2832&auto=format&fit=crop",
    title: "Mountain Vista",
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2600&auto=format&fit=crop",
    title: "City Lights",
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2000&auto=format&fit=crop",
    title: "Tech Circuit",
  },
  {
    id: 4,
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2600&auto=format&fit=crop",
    title: "Forest Path",
  },
  {
    id: 5,
    url: "https://images.unsplash.com/photo-1486325212027-8081e485255e?q=80&w=2000&auto=format&fit=crop",
    title: "Urban Building",
  },
  {
    id: 6,
    url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=2000&auto=format&fit=crop",
    title: "Abstract Waves",
  },
];

// DOM 元素
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const directionEl = document.getElementById("direction");
const galleryImage = document.getElementById("gallery-image");
const imageTitle = document.getElementById("image-title");
const currentIndexEl = document.getElementById("current-index");
const totalImagesEl = document.getElementById("total-images");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

// 状态变量
let currentIndex = 0;
let model = null;
let isProcessing = false;
let lastHeadPosition = "center";
let consecutiveLeftCount = 0;
let consecutiveRightCount = 0;
let lastActionTime = 0;
const ACTION_COOLDOWN = 1000; // 1秒冷却时间
const CONSECUTIVE_THRESHOLD = 3; // 需要连续3次相同方向才触发 (降低阈值)

// 初始化
async function init() {
  console.log("🚀 开始初始化应用...");
  try {
    // 设置总图片数
    totalImagesEl.textContent = images.length;

    // 显示第一张图片
    updateGallery();
    console.log("✅ 相册初始化完成");

    // 启动摄像头
    console.log("📷 正在启动摄像头...");
    await setupCamera();
    console.log("✅ 摄像头启动成功");

    // 加载人脸检测模型
    statusEl.textContent = "加载模型中...";
    console.log("🤖 正在加载人脸检测模型...");
    await loadFaceDetectionModel();
    console.log("✅ 模型加载成功");

    statusEl.textContent = "准备就绪 ✓";
    statusEl.classList.add("ready");

    // 开始检测
    console.log("👀 开始人脸检测循环...");
    detectFace();
  } catch (error) {
    console.error("❌ 初始化失败:", error);
    statusEl.textContent = "初始化失败: " + error.message;
    statusEl.classList.add("error");
  }
}

// 设置摄像头
async function setupCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: "user",
      },
      audio: false,
    });

    video.srcObject = stream;

    return new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.play();
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        console.log(`📐 视频尺寸: ${video.videoWidth}x${video.videoHeight}`);
        resolve();
      };
    });
  } catch (error) {
    throw new Error("无法访问摄像头: " + error.message);
  }
}

// 加载人脸检测模型
async function loadFaceDetectionModel() {
  try {
    console.log("⏳ 正在下载 TensorFlow.js 模型...");
    // 使用 MediaPipe FaceMesh 模型
    model = await faceLandmarksDetection.createDetector(
      faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
      {
        runtime: "tfjs",
        refineLandmarks: false, // 降低复杂度，提高检测速度
        maxFaces: 1,
      },
    );
    console.log("✅ TensorFlow.js 模型加载完成");
  } catch (error) {
    console.error("❌ 模型加载错误:", error);
    throw new Error("模型加载失败: " + error.message);
  }
}

// 人脸检测主循环
let frameCount = 0;
async function detectFace() {
  if (!model || !video.videoWidth) {
    requestAnimationFrame(detectFace);
    return;
  }

  if (!isProcessing) {
    isProcessing = true;
    frameCount++;

    try {
      const startTime = performance.now();
      const faces = await model.estimateFaces(video, {
        flipHorizontal: false,
      });
      const detectTime = performance.now() - startTime;

      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 每30帧输出一次日志
      if (frameCount % 30 === 0) {
        console.log(
          `🔍 第 ${frameCount} 帧 - 检测到 ${faces.length} 个人脸 - 用时 ${detectTime.toFixed(1)}ms`,
        );
      }

      if (faces.length > 0) {
        const face = faces[0];

        // 绘制人脸（红色框）
        drawFaceLandmarks(face);

        // 检测头部方向
        const direction = detectHeadDirection(face);

        // 处理头部转动
        handleHeadMovement(direction);
      } else {
        // 没有检测到人脸时显示明显的提示
        ctx.fillStyle = "rgba(255, 0, 0, 0.8)";
        ctx.fillRect(10, 10, canvas.width - 20, 80);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px Arial";
        ctx.fillText("❌ 未检测到人脸", 20, 40);
        ctx.font = "16px Arial";
        ctx.fillText("请确保面部完整出现在画面中", 20, 65);

        // 第一次没检测到就输出日志
        if (frameCount <= 30 || frameCount % 60 === 0) {
          console.log("⚠️ 未检测到人脸 - 请调整位置和光线");
        }
      }
    } catch (error) {
      console.error("❌ 检测错误:", error);
    }

    isProcessing = false;
  }

  requestAnimationFrame(detectFace);
}

// 绘制人脸关键点
function drawFaceLandmarks(face) {
  const keypoints = face.keypoints;

  // 绘制红色边界框 - 醒目突出
  const box = face.box;

  // 绘制红色实心背景（半透明）
  ctx.fillStyle = "rgba(255, 0, 0, 0.1)";
  ctx.fillRect(box.xMin, box.yMin, box.width, box.height);

  // 绘制红色边框
  ctx.strokeStyle = "#ff0000";
  ctx.lineWidth = 5;
  ctx.strokeRect(box.xMin, box.yMin, box.width, box.height);

  // 绘制四个角的标记
  const cornerSize = 20;
  ctx.strokeStyle = "#ffff00";
  ctx.lineWidth = 3;

  // 左上角
  ctx.beginPath();
  ctx.moveTo(box.xMin, box.yMin + cornerSize);
  ctx.lineTo(box.xMin, box.yMin);
  ctx.lineTo(box.xMin + cornerSize, box.yMin);
  ctx.stroke();

  // 右上角
  ctx.beginPath();
  ctx.moveTo(box.xMin + box.width - cornerSize, box.yMin);
  ctx.lineTo(box.xMin + box.width, box.yMin);
  ctx.lineTo(box.xMin + box.width, box.yMin + cornerSize);
  ctx.stroke();

  // 左下角
  ctx.beginPath();
  ctx.moveTo(box.xMin, box.yMin + box.height - cornerSize);
  ctx.lineTo(box.xMin, box.yMin + box.height);
  ctx.lineTo(box.xMin + cornerSize, box.yMin + box.height);
  ctx.stroke();

  // 右下角
  ctx.beginPath();
  ctx.moveTo(box.xMin + box.width - cornerSize, box.yMin + box.height);
  ctx.lineTo(box.xMin + box.width, box.yMin + box.height);
  ctx.lineTo(box.xMin + box.width, box.yMin + box.height - cornerSize);
  ctx.stroke();

  // 在框的上方添加标签
  ctx.fillStyle = "#ff0000";
  ctx.fillRect(box.xMin, box.yMin - 30, 100, 30);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px Arial";
  ctx.fillText("FACE", box.xMin + 10, box.yMin - 8);

  // 绘制关键点（鼻尖、眼睛）
  const noseTip = keypoints[1];
  const leftEye = keypoints[33];
  const rightEye = keypoints[263];

  // 鼻尖 - 黄色
  ctx.beginPath();
  ctx.arc(noseTip.x, noseTip.y, 5, 0, 2 * Math.PI);
  ctx.fillStyle = "#ffff00";
  ctx.fill();

  // 眼睛 - 青色
  ctx.beginPath();
  ctx.arc(leftEye.x, leftEye.y, 5, 0, 2 * Math.PI);
  ctx.fillStyle = "#00ffff";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(rightEye.x, rightEye.y, 5, 0, 2 * Math.PI);
  ctx.fillStyle = "#00ffff";
  ctx.fill();

  // 绘制连线
  ctx.strokeStyle = "#00ff00";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftEye.x, leftEye.y);
  ctx.lineTo(rightEye.x, rightEye.y);
  ctx.stroke();

  // 鼻尖到眼睛中点的连线
  const eyeCenterX = (leftEye.x + rightEye.x) / 2;
  const eyeCenterY = (leftEye.y + rightEye.y) / 2;
  ctx.strokeStyle = "#ff00ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(eyeCenterX, eyeCenterY);
  ctx.lineTo(noseTip.x, noseTip.y);
  ctx.stroke();
}

// 检测头部方向
function detectHeadDirection(face) {
  const keypoints = face.keypoints;

  // 获取关键点
  const noseTip = keypoints[1];
  const leftEye = keypoints[33];
  const rightEye = keypoints[263];

  // 计算眼睛中点
  const eyeCenterX = (leftEye.x + rightEye.x) / 2;

  // 计算鼻尖相对于眼睛中点的偏移
  const offset = noseTip.x - eyeCenterX;
  const faceWidth = Math.abs(rightEye.x - leftEye.x);

  // 阈值：脸宽的20% (降低阈值，更容易触发)
  const threshold = faceWidth * 0.2;

  // 判断方向
  let direction;
  if (offset > threshold) {
    direction = "left";
  } else if (offset < -threshold) {
    direction = "right";
  } else {
    direction = "center";
  }

  // 在画布上绘制调试信息
  const debugY = canvas.height - 120;

  // 背景
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(5, debugY - 5, 250, 115);

  // 调试信息
  ctx.fillStyle = "#00ff00";
  ctx.font = "14px monospace";
  ctx.fillText(`眼睛中心: ${eyeCenterX.toFixed(1)}`, 10, debugY + 10);
  ctx.fillText(`鼻尖位置: ${noseTip.x.toFixed(1)}`, 10, debugY + 30);
  ctx.fillText(`偏移量: ${offset.toFixed(1)}`, 10, debugY + 50);
  ctx.fillText(`阈值: ±${threshold.toFixed(1)}`, 10, debugY + 70);

  // 方向显示
  ctx.fillStyle = direction === "center" ? "#ffff00" : "#ff00ff";
  ctx.font = "bold 16px monospace";
  ctx.fillText(`方向: ${direction.toUpperCase()}`, 10, debugY + 95);

  return direction;
}

// 处理头部移动
function handleHeadMovement(direction) {
  const now = Date.now();

  // 更新连续计数
  if (direction === "left") {
    consecutiveLeftCount++;
    consecutiveRightCount = 0;
  } else if (direction === "right") {
    consecutiveRightCount++;
    consecutiveLeftCount = 0;
  } else {
    consecutiveLeftCount = 0;
    consecutiveRightCount = 0;
  }

  // 显示方向指示
  if (direction !== "center") {
    directionEl.textContent = direction === "left" ? "👈 LEFT" : "👉 RIGHT";
    directionEl.classList.add("show");
  } else {
    directionEl.classList.remove("show");
  }

  // 在画布上显示计数和冷却状态
  const statusY = 30;
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(canvas.width - 210, statusY - 20, 200, 80);

  ctx.fillStyle = "#00ff00";
  ctx.font = "14px monospace";
  ctx.fillText(
    `左转计数: ${consecutiveLeftCount}`,
    canvas.width - 200,
    statusY,
  );
  ctx.fillText(
    `右转计数: ${consecutiveRightCount}`,
    canvas.width - 200,
    statusY + 20,
  );
  ctx.fillText(
    `需要: ${CONSECUTIVE_THRESHOLD} 次 (更灵敏)`,
    canvas.width - 200,
    statusY + 40,
  );

  // 检查冷却时间
  const timeSinceLastAction = now - lastActionTime;
  if (timeSinceLastAction < ACTION_COOLDOWN) {
    const cooldownRemaining = (
      (ACTION_COOLDOWN - timeSinceLastAction) /
      1000
    ).toFixed(1);
    ctx.fillStyle = "#ff0000";
    ctx.fillText(
      `冷却: ${cooldownRemaining}s`,
      canvas.width - 200,
      statusY + 60,
    );
    return;
  } else {
    ctx.fillStyle = "#00ff00";
    ctx.fillText("就绪 ✓", canvas.width - 200, statusY + 60);
  }

  // 检查是否达到阈值
  if (
    consecutiveLeftCount >= CONSECUTIVE_THRESHOLD &&
    lastHeadPosition !== "left"
  ) {
    console.log(`🎯 触发：向左转头 ${consecutiveLeftCount} 次，切换到上一张`);
    prevImage();
    lastActionTime = now;
    lastHeadPosition = "left";
    consecutiveLeftCount = 0;
  } else if (
    consecutiveRightCount >= CONSECUTIVE_THRESHOLD &&
    lastHeadPosition !== "right"
  ) {
    console.log(`🎯 触发：向右转头 ${consecutiveRightCount} 次，切换到下一张`);
    nextImage();
    lastActionTime = now;
    lastHeadPosition = "right";
    consecutiveRightCount = 0;
  } else if (direction === "center") {
    lastHeadPosition = "center";
  }
}

// 更新相册显示
function updateGallery() {
  const image = images[currentIndex];
  galleryImage.src = image.url;
  imageTitle.textContent = image.title;
  currentIndexEl.textContent = currentIndex + 1;

  console.log(`📷 切换到图片 ${currentIndex + 1}: ${image.title}`);

  // 更新按钮状态
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === images.length - 1;
}

// 上一张图片
function prevImage() {
  if (currentIndex > 0) {
    currentIndex--;
    updateGallery();
    showFeedback("left");
  } else {
    console.log("⚠️ 已经是第一张图片了");
  }
}

// 下一张图片
function nextImage() {
  if (currentIndex < images.length - 1) {
    currentIndex++;
    updateGallery();
    showFeedback("right");
  } else {
    console.log("⚠️ 已经是最后一张图片了");
  }
}

// 显示切换反馈
function showFeedback(direction) {
  directionEl.textContent = direction === "left" ? "◀ 上一张" : "▶ 下一张";
  directionEl.style.fontSize = "40px";
  directionEl.classList.add("show");

  setTimeout(() => {
    directionEl.classList.remove("show");
    directionEl.style.fontSize = "";
  }, 800);
}

// 按钮事件监听
prevBtn.addEventListener("click", () => {
  console.log("🖱️ 点击上一张按钮");
  prevImage();
});

nextBtn.addEventListener("click", () => {
  console.log("🖱️ 点击下一张按钮");
  nextImage();
});

// 键盘控制
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    console.log("⌨️ 按下左箭头");
    prevImage();
  } else if (e.key === "ArrowRight") {
    console.log("⌨️ 按下右箭头");
    nextImage();
  }
});

// 启动应用
console.log("=".repeat(50));
console.log("🎨 人脸识别相册应用");
console.log("=".repeat(50));
init();
