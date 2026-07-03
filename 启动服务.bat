@echo off
chcp 65001 >nul
echo ========================================
echo   小红书采集平台 - 启动脚本
echo ========================================
echo.

echo [1/2] 正在启动后端服务...
cd /d "D:\小红书采集\xhs-collector\server"
start /min "XHS-Server" node index.js

echo [2/2] 正在建立公网隧道...
cd /d "C:\Users\ASUS\.workbuddy\binaries\node\workspace"
set NODE_PATH=C:\Users\ASUS\.workbuddy\binaries\node\workspace\node_modules
start /min "XHS-Tunnel" "C:\Users\ASUS\.workbuddy\binaries\node\versions\22.22.2\node.exe" -e "const lt=require('localtunnel');lt({port:3000}).then(t=>{console.log('PUBLIC_URL:'+t.url)}).catch(e=>console.error(e.message))"

echo.
echo ========================================
echo   服务已启动!
echo   本地访问: http://localhost:3000
echo   公网地址: 请查看 XHS-Tunnel 窗口的输出
echo ========================================
echo.
echo 按任意键关闭此窗口（服务会继续运行）
pause >nul
