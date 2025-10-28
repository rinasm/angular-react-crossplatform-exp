# Quick Start Guide

## TL;DR - Get Running in 5 Minutes

```bash
# 1. Install and build shared package
cd shared && npm install && npm run build && cd ..

# 2. Install Angular dependencies
cd angular-host && npm install --legacy-peer-deps && cd ..

# 3. Install React dependencies
cd react-mfe && npm install && cd ..

# 4. Start React MFE (MUST BE FIRST!)
cd react-mfe && npm start
# Wait for "webpack compiled successfully"

# 5. In a NEW terminal, start Angular Host
cd angular-host && npm start
# Wait for "Compiled successfully"

# 6. Open browser
open http://localhost:4200
```

---

## Installation Checklist

- [ ] Node.js 14+ installed (`node --version`)
- [ ] Shared package built (`cd shared && npm run build`)
- [ ] Angular dependencies installed (`cd angular-host && npm install --legacy-peer-deps`)
- [ ] React dependencies installed (`cd react-mfe && npm install`)
- [ ] Ports 3001 and 4200 available

---

## Startup Checklist

**Order matters!** Always start React first, then Angular.

### Terminal 1: React MFE
```bash
cd react-mfe
npm start
```
Wait for: `✔ webpack compiled successfully`

### Terminal 2: Angular Host
```bash
cd angular-host
npm start
```
Wait for: `✔ Compiled successfully`

### Browser
Navigate to: `http://localhost:4200`

Look for console messages:
- ✅ `🅰️ Angular Host initialized`
- ✅ `⚛️ React MFE mounted successfully`

---

## Testing Checklist

### Test 1: Basic Loading
- [ ] Angular home page loads
- [ ] Can navigate to "Angular Page"
- [ ] Can navigate to "React MFE"
- [ ] React routes work (Home, About, Dashboard)
- [ ] No errors in console

### Test 2: State Sync (Angular → React)
- [ ] Click "Login (Angular)" in header
- [ ] User badge shows "John Doe"
- [ ] Navigate to "React MFE"
- [ ] Same user appears in React!
- [ ] Console shows: `⚛️ React: Received state update from Angular`

### Test 3: State Sync (React → Angular)
- [ ] Navigate to "React MFE" > "Dashboard"
- [ ] Click "Login from React"
- [ ] User shows as "Alice Johnson"
- [ ] Navigate to "Angular Page"
- [ ] Same user appears in Angular!
- [ ] Console shows: `[Angular] User logged in`

### Test 4: Event Bus
- [ ] In Angular: Click "Send Custom Event"
- [ ] Check "Event Bus History" - event appears
- [ ] Navigate to React Dashboard
- [ ] Click "Refresh Event History"
- [ ] Angular's event appears in React's history!

### Test 5: Routing
- [ ] Navigate to "React MFE"
- [ ] Click React navigation links (Home, About, Dashboard)
- [ ] URL changes correctly
- [ ] Press browser back button
- [ ] Navigation works correctly
- [ ] Deep link works: `http://localhost:4200/react/dashboard`

---

## Common Issues - Quick Fixes

### ❌ "Failed to Load React MFE"
**Fix:** React isn't running
```bash
# Start React first
cd react-mfe && npm start
```

### ❌ "ERESOLVE unable to resolve dependency tree"
**Fix:** Use legacy peer deps for Angular
```bash
cd angular-host && npm install --legacy-peer-deps
```

### ❌ "Module not found: @mfe/shared"
**Fix:** Shared package not built
```bash
cd shared && npm install && npm run build
```

### ❌ "Port 4200 is already in use"
**Fix:** Kill the process
```bash
# macOS/Linux
lsof -ti:4200 | xargs kill -9

# Windows
netstat -ano | findstr :4200
taskkill /PID <PID> /F
```

### ❌ State not syncing
**Fix:** Hard refresh
```
Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### ❌ TypeScript errors
**Fix:** Rebuild shared package
```bash
cd shared && npm run build
# Then restart both apps
```

---

## Architecture Quick Reference

### Communication Patterns

#### 1. Event Bus (Loose Coupling)
```typescript
// Angular: Dispatch
eventBus.dispatch('user-updated', userData, 'angular');

// React: Subscribe
eventBus.subscribe('user-updated', (payload) => {
  console.log(payload.data);
});
```

#### 2. State Bridge (Tight Coupling)
```typescript
// Angular: Update
stateBridge.updateFromAngular('auth', authState);

// React: Auto-receives via event subscription
// Updates Redux store automatically
```

#### 3. Direct Props (Component Level)
```typescript
// Angular: Pass data
<react-component [data]="data$ | async"></react-component>

// React: Receive
function Component({ data }) { ... }
```

### Module Federation

**Angular loads React:**
```javascript
// webpack.config.js (Angular)
remotes: {
  "reactMfe": "http://localhost:3001/remoteEntry.js"
}
```

**React exposes components:**
```javascript
// webpack.config.js (React)
exposes: {
  './App': './src/bootstrap'
}
```

### State Management

**Angular (RxJS):**
```typescript
// Service with BehaviorSubject
private authState$ = new BehaviorSubject<AuthState>(initialState);

getAuthState(): Observable<AuthState> {
  return this.authState$.asObservable();
}
```

**React (Redux Toolkit):**
```typescript
// Slice with reducers
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => { ... }
  }
});

// Use in component
const auth = useSelector(state => state.auth);
```

---

## File Structure Reference

### Key Files to Know

**Configuration:**
- `angular-host/webpack.config.js` - Module Federation config
- `react-mfe/webpack.config.js` - Module Federation config
- `shared/src/index.ts` - Shared exports

**State Management:**
- `angular-host/src/app/state/state.service.ts` - RxJS state
- `react-mfe/src/store/` - Redux slices
- `shared/src/bridge/` - State bridge

**Communication:**
- `shared/src/event-bus/` - Event system
- `shared/src/types/` - Shared types

**Entry Points:**
- `angular-host/src/main.ts` - Angular bootstrap
- `react-mfe/src/bootstrap.tsx` - React mount function
- `react-mfe/src/index.ts` - Standalone entry

**Key Components:**
- `angular-host/src/app/features/react-wrapper/` - MFE loader
- `react-mfe/src/routes/Dashboard.tsx` - State test page
- `angular-host/src/app/features/angular-page/` - State test page

---

## Development Workflow

### Making Changes

**To shared utilities:**
```bash
cd shared
# Make changes to src/
npm run build
# Both apps will pick up changes on next reload
```

**To Angular:**
```bash
cd angular-host
# Make changes to src/
# Hot reload happens automatically
```

**To React:**
```bash
cd react-mfe
# Make changes to src/
# Hot reload happens automatically
```

### Adding New Features

**New Event Type:**
1. Add to `shared/src/event-bus/index.ts`
```typescript
export const EventTypes = {
  // ...existing
  NEW_EVENT: 'new:event',
};
```

2. Dispatch from Angular or React
3. Subscribe in the other app

**New Shared State:**
1. Add to `shared/src/types/index.ts`
```typescript
export interface NewState {
  // ...fields
}
```

2. Add slice in React: `react-mfe/src/store/newSlice.ts`
3. Add subject in Angular: `angular-host/src/app/state/state.service.ts`
4. Connect via state bridge

---

## Performance Tips

### Bundle Size
```bash
# Analyze Angular bundle
cd angular-host
npm run build
npx webpack-bundle-analyzer dist/angular-host/stats.json

# Analyze React bundle
cd react-mfe
npm run build
npx webpack-bundle-analyzer dist/stats.json
```

### Loading Speed
- Prefetch MFE: `<link rel="prefetch" href="...">`
- Lazy load routes: `loadChildren: () => import(...)`
- Code split large components: `React.lazy(() => import(...))`

### Memory
- Always clean up subscriptions
- Use `OnDestroy` / `useEffect` cleanup
- Check for memory leaks in DevTools

---

## Next Steps

1. ✅ Get the basic setup running
2. ✅ Test all communication patterns
3. ✅ Read through CHALLENGES.md
4. ⬜ Add your own features
5. ⬜ Customize the styling
6. ⬜ Add authentication
7. ⬜ Deploy to production

---

## Resources

- **Full Setup:** See SETUP.md
- **Challenges:** See CHALLENGES.md
- **Main README:** See README.md
- **Module Federation:** https://webpack.js.org/concepts/module-federation/
- **Angular Architects:** https://www.angulararchitects.io/
- **Redux Toolkit:** https://redux-toolkit.js.org/

---

## Getting Help

1. Check browser console for errors
2. Look at Common Issues section above
3. Review SETUP.md for detailed steps
4. Check CHALLENGES.md for known issues
5. Verify startup order (React first!)

**Pro tip:** Open DevTools console FIRST, then navigate. You'll see all the sync messages!
