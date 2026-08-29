@echo off
chcp 65001 >nul

set "APP_DIR=d:\Prog\files-clean"
set "SCRIPT_PATH=%APP_DIR%\main.mjs"

if not exist "%SCRIPT_PATH%" (
    echo File not found: "%SCRIPT_PATH%"
    pause
    exit /b 1
)

cd /d "%APP_DIR%"
if errorlevel 1 (
    echo Cannot change directory to "%APP_DIR%"
    pause
    exit /b 1
)

node "%SCRIPT_PATH%"
if errorlevel 1 (
    echo Script failed.
)
