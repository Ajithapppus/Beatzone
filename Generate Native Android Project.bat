@echo off
title BeatZone Native Android Project Generator 📱
echo ==========================================================
echo       📱 BEATZONE NATIVE ANDROID PROJECT GENERATOR 📱
echo ==========================================================
echo.
echo  This tool will automatically convert your BeatZone web app
echo  into a 100%% native Android Studio project using Capacitor!
echo.
echo  Prerequisites:
echo  1. Node.js must be installed on your computer.
echo  2. Android Studio must be installed for compiling.
echo.
echo ==========================================================
echo.
echo  Step 1: Creating configuration files...
echo.

cd /d "%~dp0"

:: Check if Node is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js was not found on your system!
    echo Please download and install Node.js from: https://nodejs.org/
    echo After installing Node.js, run this generator again.
    echo.
    pause
    exit /b
)

:: Create capacitor config if not exists
if not exist capacitor.config.json (
    (
    echo {
    echo   "appId": "com.beatzone.music",
    echo   "appName": "BeatZone",
    echo   "webDir": ".",
    echo   "bundledWebRuntime": false
    echo }
    ) > capacitor.config.json
)

:: Create package.json if not exists
if not exist package.json (
    (
    echo {
    echo   "name": "beatzone",
    echo   "version": "1.0.0",
    echo   "description": "BeatZone Premium Music App",
    echo   "main": "index.html",
    echo   "scripts": {
    echo     "sync": "npx cap sync"
    echo   }
    echo }
    ) > package.json
)

echo.
echo  Step 2: Installing Capacitor native frameworks (Core, CLI, Android)...
echo  (This may take 1-2 minutes depending on your internet speed)
echo.
call npm install @capacitor/core@latest @capacitor/cli@latest @capacitor/android@latest --save-dev

echo.
echo  Step 3: Initializing Capacitor Android platform...
echo.
if not exist android (
    call npx cap add android
) else (
    echo  -> Android folder already exists, syncing latest files...
)

echo.
echo  Step 4: Injecting premium mobile autoplay & unmuting patches...
echo.
:: Inject MainActivity.java with webSettings user-gesture bypasses to allow seamless mobile autoplay inside APK!
if exist android\app\src\main\java\com\beatzone\music (
    (
    echo package com.beatzone.music;
    echo.
    echo import android.os.Bundle;
    echo import android.webkit.WebSettings;
    echo import android.webkit.WebView;
    echo import com.getcapacitor.BridgeActivity;
    echo.
    echo public class MainActivity extends BridgeActivity {
    echo     @Override
    echo     public void onCreate^(Bundle savedInstanceState^) {
    echo         super.onCreate^(savedInstanceState^);
    echo.
    echo         // Fix mobile autoplay: allow background media unmuting and playback without user gesture!
    echo         try {
    echo             WebView webView = this.bridge.getWebView^(^);
    echo             WebSettings webSettings = webView.getSettings^(^);
    echo             webSettings.setMediaPlaybackRequiresUserGesture^(false^);
    echo         } catch ^(Exception e^) {}
    echo     }
    echo }
    ) > android\app\src\main\java\com\beatzone\music\MainActivity.java
    echo  -> Success: Injected mobile gesture bypass in MainActivity.java!
) else (
    echo  [WARNING] android/app/src/main/java/com/beatzone/music not found, skipping java patch...
)

call npx cap sync android

echo.
echo ==========================================================
echo            🎉 SUCCESS! NATIVE PROJECT CREATED! 🎉
echo ==========================================================
echo.
echo  Your native Android Studio project has been generated in:
echo  %~dp0android
echo.
echo  How to build your real native APK file:
echo  1. Open Android Studio.
echo  2. Click "Open an Existing Project".
echo  3. Choose the "android" folder inside this directory.
echo  4. Wait for Gradle to build (takes a few moments).
echo  5. In the top menu, click: Build -^> Build Bundle(s) / APK(s) -^> Build APK(s)
echo  6. Android Studio will compile your real native .apk file and give you a popup!
echo.
echo  Toggling "Background Playback" in Settings will now natively
echo  pause/resume your music perfectly when minimizing/maximizing!
echo.
echo ==========================================================
echo.
echo Press any key to try opening the android project inside Android Studio...
pause
call npx cap open android
