# Setup Guide - Angular 12 + React 18 MFE Architecture

## Prerequisites

- Node.js >= 14.0.0
- npm >= 6.0.0

## Installation Steps

### 1. Install Root Dependencies

```bash
npm install
```

### 2. Build Shared Package

The shared package must be built before installing other packages since they depend on it.

```bash
cd shared
npm install
npm run build
cd ..
```

### 3. Install Angular Host Dependencies

```bash
cd angular-host
npm install
cd ..
```

**Note:** If you encounter dependency resolution errors, use:
```bash
npm install --legacy-peer-deps
```

### 4. Install React MFE Dependencies

```bash
cd react-mfe
npm install
cd ..
```

## Running the Applications

**IMPORTANT:** You must start the React MFE first, as the Angular host will try to load it at runtime.

### Terminal 1: Start React MFE

```bash
cd react-mfe
npm start
```

Wait for the server to start. You should see:
```
webpack 5.x.x compiled successfully in xxxxx ms
Project is running at http://localhost:3001/
```

### Terminal 2: Start Angular Host

```bash
cd angular-host
npm start
```

Wait for compilation. You should see:
```
Angular Live Development Server is listening on localhost:4200
Compiled successfully.
```

### Access the Application

Open your browser and navigate to:
- **Angular Host (Shell):** http://localhost:4200
- **React MFE (Standalone):** http://localhost:3001

## Project Structure

```
angular-react-mfe/
├── shared/                    # Shared utilities
│   ├── src/
│   │   ├── event-bus/        # Cross-framework event system
│   │   ├── bridge/           # RxJS-RTK adapter
│   │   └── types/            # Shared TypeScript types
│   └── dist/                 # Compiled shared code
├── angular-host/             # Angular 12 shell application
│   ├── src/
│   │   ├── app/
│   │   │   ├── state/       # RxJS state management
│   │   │   ├── features/    # Feature modules
│   │   │   └── shared/      # Shared components
│   │   └── environments/
│   └── webpack.config.js    # Module Federation config
├── react-mfe/               # React 18 micro frontend
│   ├── src/
│   │   ├── store/          # Redux Toolkit store
│   │   ├── routes/         # React Router routes
│   │   ├── hooks/          # Custom React hooks
│   │   └── components/     # React components
│   └── webpack.config.js   # Module Federation config
└── package.json            # Root workspace config
```

## Testing the Integration

### 1. State Synchronization Test

**From Angular:**
1. Navigate to http://localhost:4200
2. Click "Login (Angular)" in the top-right
3. Navigate to "React MFE" page
4. **Observe:** The same user info appears in React!

**From React:**
1. Navigate to "React MFE" > "Dashboard"
2. Click "Login from React"
3. Navigate back to "Angular Page"
4. **Observe:** The user state is synchronized!

### 2. Event Bus Test

**From Angular:**
1. Go to "Angular Page"
2. Click "Send Custom Event"
3. Check the "Event Bus History" section
4. Navigate to "React MFE" > "Dashboard"
5. Click "Refresh Event History"
6. **Observe:** The Angular event appears in React's history!

**From React:**
1. Go to "React MFE" > "Dashboard"
2. Click "Send Custom Event"
3. Navigate to "Angular Page"
4. **Observe:** The React event appears in Angular's history!

### 3. Routing Test

**Independent Routing:**
1. In Angular shell: Navigate to "React MFE"
2. Within React: Use the React navigation (Home, About, Dashboard)
3. **Observe:** React Router handles navigation within the MFE
4. Use browser back button
5. **Observe:** Navigation history works correctly

### 4. Real-time Updates Test

1. Open browser DevTools (Console)
2. Perform login from Angular
3. **Observe console logs:**
   - `🅰️ Angular: User logged in: {...}`
   - `⚛️ React: Received state update from Angular: auth {...}`
4. Perform login from React
5. **Observe:** Angular receives the update

## Console Messages to Look For

### Successful Initialization:

```
🅰️ Angular Host initialized
📦 State Bridge active
🔄 Event Bus active
🎯 Ready to load React MFE
⚛️ Loading React MFE...
⚛️ React: Initializing state bridge...
✅ React MFE loaded successfully
⚛️ React MFE mounted successfully
```

### State Synchronization:

```
[StateBridge] Angular -> Bridge: auth {...}
⚛️ React: Received state update from Angular: auth {...}
```

## Common Issues & Solutions

### Issue 1: "Failed to Load React MFE"

**Symptoms:**
- Error message in Angular app when navigating to React page
- Red error box with connection details

**Solution:**
1. Ensure React MFE is running: `cd react-mfe && npm start`
2. Wait for webpack to fully compile
3. Check that port 3001 is not blocked
4. Click "Retry Loading" button

### Issue 2: Module Federation Error

**Symptoms:**
- Console error: "Cannot find module 'reactMfe/App'"

**Solution:**
1. Stop both applications
2. Start React MFE first: `cd react-mfe && npm start`
3. Wait for full compilation
4. Start Angular host: `cd angular-host && npm start`

### Issue 3: State Not Syncing

**Symptoms:**
- Changes in one app don't reflect in the other

**Solution:**
1. Check browser console for errors
2. Ensure both apps are running
3. Try hard refresh (Cmd+Shift+R / Ctrl+Shift+R)
4. Check that shared package is built: `cd shared && npm run build`

### Issue 4: Dependency Resolution Errors

**Symptoms:**
- "ERESOLVE unable to resolve dependency tree"
- Peer dependency conflicts during npm install

**Solution:**
```bash
# Use legacy peer deps for Angular
cd angular-host
npm install --legacy-peer-deps
cd ..

# Or if using npm 7+, force resolution
npm install --force
```

### Issue 5: Shared Package Issues

**Symptoms:**
- Import errors in Angular or React
- Module not found: '@mfe/shared'

**Solution:**
```bash
cd shared
npm install
npm run build
cd ../angular-host
npm install --legacy-peer-deps
cd ../react-mfe
npm install
```

### Issue 6: Port Conflicts

**Symptoms:**
- "Port 4200 (or 3001) is already in use"

**Solution:**
1. Kill the process using the port:
   ```bash
   # macOS/Linux
   lsof -ti:4200 | xargs kill -9
   lsof -ti:3001 | xargs kill -9

   # Windows
   netstat -ano | findstr :4200
   taskkill /PID <PID> /F
   ```
2. Or change the port in package.json/webpack.config.js

## Architecture Highlights

### 1. Module Federation Configuration

**Angular Host (webpack.config.js):**
```javascript
remotes: {
  "reactMfe": "http://localhost:3001/remoteEntry.js"
}
```

**React MFE (webpack.config.js):**
```javascript
exposes: {
  './App': './src/bootstrap'
}
```

### 2. State Management

**Angular (RxJS):**
- BehaviorSubjects for reactive state
- Services with Observable streams
- Automatic subscription management

**React (Redux Toolkit):**
- Slices for modular state
- RTK for simplified Redux
- React hooks for state access

### 3. Communication Bridge

**Event Bus:**
- Singleton pattern
- Type-safe events
- History tracking
- Automatic cleanup

**State Bridge:**
- RxJS Subject wrapping
- Bidirectional sync
- Debouncing
- Conflict resolution

## Next Steps

### Extend the Architecture:

1. **Add More MFEs:** Create additional micro frontends
2. **Add Authentication:** Implement real OAuth/JWT flow
3. **Add Error Boundary:** Handle MFE loading failures gracefully
4. **Add Loading States:** Improve UX with skeleton screens
5. **Add E2E Tests:** Test cross-framework scenarios
6. **Add CI/CD:** Set up independent deployment pipelines

### Performance Optimization:

1. **Lazy Loading:** Load MFEs only when needed
2. **Code Splitting:** Split large bundles
3. **Caching:** Implement proper cache strategies
4. **Bundle Analysis:** Analyze and optimize bundle sizes

### Production Deployment:

1. **Environment Config:** Set up proper environment variables
2. **CDN Deployment:** Deploy MFEs to CDN
3. **Version Management:** Handle version compatibility
4. **Monitoring:** Add error tracking and analytics

## Resources

- [Webpack Module Federation](https://webpack.js.org/concepts/module-federation/)
- [Angular Architects Guide](https://www.angulararchitects.io/aktuelles/the-microfrontend-revolution-module-federation-in-webpack-5/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [React Router](https://reactrouter.com/)
- [RxJS](https://rxjs.dev/)

## Support

If you encounter issues:
1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure correct startup order (React first, then Angular)
4. Check that ports 3001 and 4200 are available
5. Review the Common Issues section above
