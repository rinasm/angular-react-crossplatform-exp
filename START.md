# Starting the Applications

## ✅ Installation Complete!

All packages have been installed successfully. Now you can start the applications.

---

## 🚀 Start the Applications

### **IMPORTANT: Order Matters!**

You **MUST** start the React MFE first, then the Angular host.

### Terminal 1: Start React MFE

```bash
cd react-mfe
npm start
```

Wait for this message:
```
webpack 5.x.x compiled successfully
Project is running at http://localhost:3001/
```

### Terminal 2: Start Angular Host

**Only after React has fully started**, open a new terminal and run:

```bash
cd angular-host
npm start
```

Wait for this message:
```
Angular Live Development Server is listening on localhost:4200
✔ Compiled successfully.
```

---

## 🌐 Access the Application

Open your browser and navigate to:

**http://localhost:4200**

You should see the Angular host with:
- 🏗️ Micro Frontend header
- Navigation: Home | Angular Page | React MFE
- Login button in the top-right

---

## 🧪 Test the Integration

### Test 1: State Sync (Angular → React)

1. Click **"Login (Angular)"** in the top-right corner
2. You should see user "John Doe" appear
3. Navigate to **"React MFE"** using the navigation
4. ✅ **Verify**: The same user "John Doe" appears in React!

### Test 2: State Sync (React → Angular)

1. Navigate to **"React MFE"** → **"Dashboard"**
2. Click **"Login from React"**
3. You should see user "Alice Johnson"
4. Navigate back to **"Angular Page"**
5. ✅ **Verify**: The user "Alice Johnson" appears in Angular!

### Test 3: Event Bus

1. Go to **"Angular Page"**
2. Click **"Send Custom Event"**
3. Check the **"Event Bus History"** section - you'll see the event
4. Navigate to **"React MFE"** → **"Dashboard"**
5. Click **"Refresh Event History"**
6. ✅ **Verify**: The Angular event appears in React's history!

### Test 4: Independent Routing

1. Navigate to **"React MFE"**
2. Click the React navigation links: **Home**, **About**, **Dashboard**
3. ✅ **Verify**: URL changes to /react/home, /react/about, /react/dashboard
4. Press the browser **back button**
5. ✅ **Verify**: Navigation works correctly

---

## 🔍 Open DevTools Console

For the best experience, open your browser's DevTools (F12) and check the Console tab.

You'll see helpful messages like:
- `🅰️ Angular Host initialized`
- `⚛️ React MFE mounted successfully`
- `⚛️ React: Received state update from Angular: auth {...}`
- `[Angular] User logged in`

These messages show the real-time communication between frameworks!

---

## 🛑 Stopping the Applications

Press `Ctrl+C` in each terminal to stop the dev servers.

---

## 📚 Next Steps

### Explore the Code

**Angular State Management:**
- `angular-host/src/app/state/state.service.ts` - RxJS state
- `angular-host/src/app/features/angular-page/` - State demo page

**React State Management:**
- `react-mfe/src/store/` - Redux Toolkit slices
- `react-mfe/src/routes/Dashboard.tsx` - State demo page

**Shared Communication:**
- `shared/src/event-bus/` - Event system
- `shared/src/bridge/` - RxJS-RTK bridge
- `shared/src/types/` - Shared TypeScript types

### Read the Documentation

- **`README.md`** - Project overview
- **`ARCHITECTURE.md`** - Technical diagrams and data flows
- **`CHALLENGES.md`** - Common issues and solutions
- **`SETUP.md`** - Detailed setup guide

---

## ❓ Troubleshooting

### React MFE won't load in Angular

**Problem:** Error message "Failed to Load React MFE"

**Solution:**
1. Make sure React is running on port 3001
2. Check the React terminal - should show "compiled successfully"
3. Refresh the Angular app (Cmd+Shift+R / Ctrl+Shift+R)

### State not syncing

**Problem:** Changes in one app don't reflect in the other

**Solution:**
1. Open DevTools Console
2. Look for error messages
3. Verify both apps are running
4. Hard refresh the browser

### Port conflicts

**Problem:** "Port 4200 is already in use"

**Solution:**
```bash
# macOS/Linux
lsof -ti:4200 | xargs kill -9

# Windows
netstat -ano | findstr :4200
taskkill /PID <PID> /F
```

---

## 🎉 Enjoy!

You now have a fully functional micro frontend architecture with:
- ✅ Angular 12 + React 18 runtime integration
- ✅ Webpack Module Federation
- ✅ RxJS ↔ Redux Toolkit state synchronization
- ✅ Independent routing
- ✅ Cross-framework communication

Experiment, learn, and have fun! 🚀
