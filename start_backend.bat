@echo off
echo ========================================
echo    学习记录助手 - 后端服务启动脚本
echo ========================================
echo.

cd /d "%~dp0backend"

echo 正在检查 Python 环境...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误: 未找到 Python，请先安装 Python 3.7+
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo ✅ Python 环境检查通过
echo.

echo 正在安装依赖包...
pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ 依赖包安装失败，请检查网络连接
    pause
    exit /b 1
)

echo ✅ 依赖包安装完成
echo.

echo 🚀 启动后端服务...
echo 📍 服务地址: http://localhost:5000
echo 💡 按 Ctrl+C 停止服务
echo.

python start_server.py

echo.
echo 👋 服务已停止
pause
