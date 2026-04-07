@echo off
title The Breathing Space — Setup & Run
color 0A
echo.
echo  ╔══════════════════════════════════════════╗
echo  ║     THE BREATHING SPACE — Flask App      ║
echo  ╚══════════════════════════════════════════╝
echo.

REM ── Step 1: Copy Images ─────────────────────────────────
echo [1/3] Setting up images...
if not exist "static\images" mkdir "static\images"

set BRAIN=C:\Users\rohan\.gemini\antigravity\brain\251d302f-8fad-4126-9c7b-10b0980954ae

if exist "%BRAIN%\breathing_space_hero_1775569231917.png" (
    copy /Y "%BRAIN%\breathing_space_hero_1775569231917.png"  "static\images\hero.png"     >nul
    copy /Y "%BRAIN%\pottery_workshop_1775569164922.png"      "static\images\pottery.png"  >nul
    copy /Y "%BRAIN%\bookstore_nook_1775569184026.png"        "static\images\bookstore.png">nul
    copy /Y "%BRAIN%\garden_space_1775569203376.png"          "static\images\garden.png"   >nul
    echo     Images ready!
) else (
    echo     NOTE: AI-generated images not found. Site will use gradient fallbacks.
)

REM ── Step 2: Install Flask ────────────────────────────────
echo.
echo [2/3] Installing Flask...
pip install flask --quiet
echo     Flask ready!

REM ── Step 3: Run Server ───────────────────────────────────
echo.
echo [3/3] Starting server...
echo.
echo  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo    Website  →  http://localhost:5000
echo    Admin    →  http://localhost:5000/admin
echo  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo  Press Ctrl+C to stop the server.
echo.
python app.py
pause
