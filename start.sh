#!/bin/bash

echo "🚀 启动人脸识别相册应用..."
echo "📍 服务器地址: http://localhost:8000"
echo "⚠️  按 Ctrl+C 停止服务器"
echo ""

python3 -m http.server 8000
