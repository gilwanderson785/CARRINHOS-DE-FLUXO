@echo off
chcp 65001 >nul
title Painel de Aditivos - SESA/CE
cd /d "%~dp0"

echo ==================================================
echo   Painel de Aditivos - SESA/CE
echo   Iniciando o sistema...
echo ==================================================
echo.

where python >nul 2>nul
if errorlevel 1 (
    echo [ERRO] Python nao encontrado neste computador.
    echo Instale o Python 3 e tente novamente.
    pause
    exit /b 1
)

python servidor.py --open
pause
