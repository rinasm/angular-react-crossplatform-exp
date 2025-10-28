@echo off
REM Installation script for Angular-React MFE Architecture (Windows)

echo Installing Angular-React MFE Architecture
echo.

REM Step 1: Install root dependencies
echo [1/5] Installing root dependencies...
call npm install
if %errorlevel% neq 0 exit /b %errorlevel%
echo Successfully installed root dependencies
echo.

REM Step 2: Install and build shared package
echo [2/5] Installing and building shared package...
cd shared
call npm install
if %errorlevel% neq 0 exit /b %errorlevel%
call npm run build
if %errorlevel% neq 0 exit /b %errorlevel%
cd ..
echo Successfully built shared package
echo.

REM Step 3: Install Angular Host dependencies
echo [3/5] Installing Angular Host dependencies...
cd angular-host
call npm install --legacy-peer-deps --force
if %errorlevel% neq 0 exit /b %errorlevel%
cd ..
echo Successfully installed Angular Host dependencies
echo.

REM Step 4: Install React MFE dependencies
echo [4/5] Installing React MFE dependencies...
cd react-mfe
call npm install --force
if %errorlevel% neq 0 exit /b %errorlevel%
cd ..
echo Successfully installed React MFE dependencies
echo.

REM Step 5: Final message
echo [5/5] Installation complete!
echo.
echo Next steps:
echo 1. Start React MFE:  cd react-mfe ^&^& npm start
echo 2. Start Angular:    cd angular-host ^&^& npm start
echo 3. Open browser:     http://localhost:4200
echo.
echo For more details, see QUICK_START.md
