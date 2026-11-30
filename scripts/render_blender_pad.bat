@echo off
setlocal
set "PROJECT_ROOT=%~dp0.."
set "BLENDER_EXE=%PROJECT_ROOT%\.tools\blender-4.5.17-windows-x64\blender.exe"

if defined COMFY_BLENDER_EXE set "BLENDER_EXE=%COMFY_BLENDER_EXE%"
if not exist "%BLENDER_EXE%" (
  echo Blender was not found at:
  echo   %BLENDER_EXE%
  echo Download the official Blender 4.5 LTS portable ZIP, extract it under .tools, or set COMFY_BLENDER_EXE.
  exit /b 1
)

"%BLENDER_EXE%" --background --python "%~dp0render_blender_pad.py" -- --output-dir "%PROJECT_ROOT%\public\frames" --resolution 1080 --samples 32 --quality 84
if errorlevel 1 exit /b %errorlevel%
echo Render complete: %PROJECT_ROOT%\public\frames
endlocal
