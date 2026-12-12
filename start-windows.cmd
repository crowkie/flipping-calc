@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  py -3.12 -m venv .venv || goto failed
)
if not exist ".venv\installed-v1" (
  ".venv\Scripts\python.exe" -m pip install -r requirements-windows.txt || goto failed
  echo ok>".venv\installed-v1"
)
".venv\Scripts\python.exe" -I app\windows.py || goto failed
exit /b 0
:failed
echo Check Python 3.12 x64 and your internet connection on first launch.
pause
exit /b 1
