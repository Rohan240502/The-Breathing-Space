@echo off
echo Setting up images for The Breathing Space...

mkdir images 2>nul

set BRAIN=C:\Users\rohan\.gemini\antigravity\brain\251d302f-8fad-4126-9c7b-10b0980954ae

copy "%BRAIN%\breathing_space_hero_1775569231917.png"  "images\hero.png"
copy "%BRAIN%\pottery_workshop_1775569164922.png"       "images\pottery.png"
copy "%BRAIN%\bookstore_nook_1775569184026.png"         "images\bookstore.png"
copy "%BRAIN%\garden_space_1775569203376.png"           "images\garden.png"

echo.
echo Done! Images are ready. Open index.html in your browser.
pause
