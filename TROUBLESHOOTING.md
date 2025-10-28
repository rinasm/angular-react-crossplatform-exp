# Troubleshooting Guide

## NPM Cache Permission Issues

### Symptoms
```
npm error code EACCES
npm error syscall unlink
npm error Your cache folder contains root-owned files
```

### Solution

**Option 1: Fix npm cache permissions (Recommended)**

```bash
# macOS/Linux
sudo chown -R $(whoami) ~/.npm

# Then clear cache
npm cache clean --force
```

**Option 2: Use different cache directory**

```bash
# Set npm to use a different cache directory
npm config set cache ~/.npm-cache --global

# Then clear old cache
npm cache clean --force
```

**Option 3: Install with --force flag**

```bash
npm install --force
```

### After Fixing Cache Issues

Run the installation again:

```bash
./install.sh
```

---

## Dependency Resolution Errors

### Angular 12 + TypeScript Version Conflict

**Error:**
```
ERESOLVE unable to resolve dependency tree
peer typescript@">=4.2.3 <4.4"
```

**Solution:**
Already fixed in the project! TypeScript is set to 4.3.5.
Use `--legacy-peer-deps` when installing Angular:

```bash
cd angular-host
npm install --legacy-peer-deps
```

### Module Federation Version Conflict

**Error:**
```
peer @angular/common@">=14.1.1" from @angular-architects/module-federation
```

**Solution:**
Already fixed! Using `@angular-architects/module-federation@^12.5.3` (compatible with Angular 12).

---

## Installation Steps (After Fixing npm Cache)

```bash
# 1. Fix npm permissions (choose one):
sudo chown -R $(whoami) ~/.npm
# OR
npm config set cache ~/.npm-cache --global

# 2. Clear cache
npm cache clean --force

# 3. Run installation
./install.sh

# If install.sh fails, try manual installation:

# Step 1: Install shared
cd shared
npm install
npm run build
cd ..

# Step 2: Install Angular (with legacy peer deps)
cd angular-host
npm install --legacy-peer-deps --force
cd ..

# Step 3: Install React
cd react-mfe
npm install --force
cd ..
```

---

## Common Runtime Errors

### "Failed to Load React MFE"

**Symptoms:**
- Error when navigating to /react page
- Console: `ChunkLoadError: Loading chunk reactMfe failed`

**Solution:**
1. Ensure React MFE is running: `cd react-mfe && npm start`
2. Wait for webpack to fully compile
3. Check port 3001 is accessible
4. Refresh Angular app

---

### State Not Syncing

**Symptoms:**
- Login in Angular doesn't reflect in React
- Or vice versa

**Solution:**
1. Open browser console
2. Check for errors
3. Verify both apps are running
4. Hard refresh: Cmd+Shift+R (Mac) / Ctrl+Shift+R (Windows)
5. Check console for sync messages:
   - `🅰️ Angular: User logged in`
   - `⚛️ React: Received state update from Angular`

---

### Module Not Found: '@mfe/shared'

**Symptoms:**
```
Cannot find module '@mfe/shared'
```

**Solution:**
```bash
cd shared
npm install
npm run build

# Then reinstall in dependent packages
cd ../angular-host
npm install --legacy-peer-deps --force

cd ../react-mfe
npm install --force
```

---

### Port Already in Use

**Error:**
```
Port 4200 (or 3001) is already in use
```

**Solution:**

**macOS/Linux:**
```bash
# Kill process on port 4200
lsof -ti:4200 | xargs kill -9

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

**Windows:**
```cmd
# Find process
netstat -ano | findstr :4200

# Kill it (replace PID with actual process ID)
taskkill /PID <PID> /F
```

---

## Build Errors

### TypeScript Compilation Errors

**Error:**
```
error TS2307: Cannot find module '@mfe/shared'
```

**Solution:**
1. Ensure shared package is built: `cd shared && npm run build`
2. Check tsconfig.json paths are correct
3. Restart VS Code / IDE
4. Clean build: `rm -rf dist && npm run build`

---

### Webpack Errors

**Error:**
```
Module Federation error
```

**Solution:**
1. Check webpack.config.js syntax
2. Ensure remote URL is correct (http://localhost:3001/remoteEntry.js)
3. Verify React MFE is running
4. Clear webpack cache: `rm -rf .angular/cache` or `rm -rf node_modules/.cache`

---

## Development Tips

### Restart Both Applications

Sometimes the best solution is a full restart:

```bash
# Kill all Node processes
# macOS/Linux
pkill -f node

# Windows
taskkill /F /IM node.exe

# Then restart
cd react-mfe && npm start  # Terminal 1
cd angular-host && npm start  # Terminal 2
```

### Enable Verbose Logging

Check console for detailed messages:
- Open DevTools (F12)
- Check Console tab
- Look for emoji prefixes:
  - 🅰️ = Angular messages
  - ⚛️ = React messages
  - 📦 = State Bridge
  - 🔄 = Event Bus

### Verify Module Federation

Check if React MFE is accessible:
```bash
curl http://localhost:3001/remoteEntry.js
```

Should return JavaScript code, not 404.

---

## Need More Help?

1. Check all 3 documentation files:
   - `README.md` - Project overview
   - `SETUP.md` - Detailed setup instructions
   - `QUICK_START.md` - Fast getting started guide

2. Look at example code in:
   - `angular-host/src/app/features/angular-page/` - Angular state demo
   - `react-mfe/src/routes/Dashboard.tsx` - React state demo

3. Check the architecture:
   - `ARCHITECTURE.md` - System diagrams
   - `CHALLENGES.md` - Known issues and solutions
