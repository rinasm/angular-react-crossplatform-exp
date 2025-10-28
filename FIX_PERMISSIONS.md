# Fix NPM Permission Issues

## The Problem

Your npm cache directory (`~/.npm`) has files owned by root, which prevents npm from installing packages correctly.

## The Solution

Run this command to fix ownership of your npm cache:

```bash
sudo chown -R $(whoami) ~/.npm
```

**What this does:**
- `sudo` - Runs the command as administrator
- `chown` - Changes file ownership
- `-R` - Recursively (all files and subdirectories)
- `$(whoami)` - Your current username
- `~/.npm` - Your npm cache directory

## Step-by-Step Installation

### Step 1: Fix Permissions

```bash
sudo chown -R $(whoami) ~/.npm
```

You'll be prompted for your password. Enter it (the password won't show as you type).

### Step 2: Verify Fix

```bash
npm cache verify
```

Should complete without errors.

### Step 3: Run Installation

```bash
./install.sh
```

---

## Alternative: Bypass Cache Issues

If you can't use `sudo` or prefer not to, you can use a different cache location:

```bash
# Use a different cache directory
mkdir -p ~/.npm-cache
npm config set cache ~/.npm-cache --global

# Then run installation
./install.sh
```

---

## Manual Installation (If Script Fails)

If the automated script still has issues, install manually:

```bash
# Fix permissions first
sudo chown -R $(whoami) ~/.npm

# Install shared package
cd shared
npm install
npm run build
cd ..

# Install Angular
cd angular-host
npm install --legacy-peer-deps
cd ..

# Install React
cd react-mfe
npm install
cd ..
```

---

## After Successful Installation

You should see:
- ✅ `shared/dist/` directory exists
- ✅ `shared/node_modules/` directory exists
- ✅ `angular-host/node_modules/` directory exists
- ✅ `react-mfe/node_modules/` directory exists

Then you can start the applications:

```bash
# Terminal 1
cd react-mfe && npm start

# Terminal 2
cd angular-host && npm start
```
