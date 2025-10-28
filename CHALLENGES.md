# Challenges & Solutions - Micro Frontend Architecture

This document outlines the key challenges you'll encounter when building and maintaining this Angular-React micro frontend architecture, along with their solutions.

## 1. State Management Challenges

### Challenge 1.1: State Synchronization Delays

**Problem:**
When state updates in one framework, there's a brief delay before it appears in the other, leading to temporary inconsistencies.

**Causes:**
- Network latency between MFEs
- Event loop processing time
- Multiple update cycles

**Solutions Implemented:**
- **Debouncing:** State bridge uses 50ms debounce to batch updates
- **Optimistic Updates:** UI updates immediately, then syncs
- **Timestamping:** Each update includes timestamp for conflict resolution

**Example:**
```typescript
// State Bridge with debouncing
observe$<T>(key: string): Observable<T> {
  return this.getSubject(key).pipe(
    debounceTime(50),  // Batch updates
    distinctUntilChanged()  // Skip duplicates
  );
}
```

### Challenge 1.2: Circular Update Prevention

**Problem:**
Angular updates → React receives → React updates → Angular receives → infinite loop

**Solution Implemented:**
```typescript
// Check source before processing
eventBus.subscribe(EventTypes.STATE_UPDATED, (payload) => {
  if (payload.source === 'angular') {
    // Only process if update came from Angular
    dispatch(setAuthState(value));
  }
});
```

**Key Principle:** Only process updates from the OTHER framework, never from your own.

### Challenge 1.3: State Type Mismatches

**Problem:**
Angular's RxJS observables vs React's plain objects can cause type confusion.

**Solution Implemented:**
- **Shared TypeScript interfaces** in `/shared/types`
- **State normalization** before crossing boundaries
- **Runtime validation** (optional, for production)

---

## 2. Module Federation Challenges

### Challenge 2.1: Remote Module Loading Failures

**Problem:**
React MFE not available when Angular tries to load it.

**Symptoms:**
```
ChunkLoadError: Loading chunk reactMfe failed
```

**Solutions:**
1. **Retry Logic:**
```typescript
async loadReactMFE(): Promise<void> {
  let retries = 3;
  while (retries > 0) {
    try {
      const module = await import('reactMfe/App');
      return module;
    } catch (error) {
      retries--;
      await delay(1000);
    }
  }
  throw new Error('Failed to load');
}
```

2. **Health Check Endpoint:**
```typescript
// React MFE exposes health check
fetch('http://localhost:3001/health')
  .then(() => loadMFE())
  .catch(() => showError());
```

3. **Graceful Degradation:**
```typescript
// Show fallback UI
<div *ngIf="hasError">
  <p>React MFE unavailable. Try again later.</p>
</div>
```

### Challenge 2.2: Shared Dependency Version Conflicts

**Problem:**
Angular uses RxJS 7.5.0, React expects 7.8.0 — which version loads?

**Solution Implemented:**
```javascript
// webpack.config.js - Module Federation
shared: {
  "rxjs": {
    singleton: true,        // Only one instance
    strictVersion: false,   // Allow version ranges
    requiredVersion: 'auto' // Use highest available
  }
}
```

**Best Practices:**
- Use `singleton: true` for state libraries
- Use `strictVersion: false` for compatible versions
- Document version requirements in package.json

### Challenge 2.3: Build-Time vs Runtime Dependencies

**Problem:**
Some dependencies needed at build time, others at runtime.

**Solution:**
```javascript
// DON'T share build-time tools
shared: {
  "typescript": false,  // ❌ Build tool, not runtime
  "react": true,       // ✅ Runtime dependency
  "webpack": false,    // ❌ Build tool
  "react-dom": true    // ✅ Runtime dependency
}
```

---

## 3. Routing Challenges

### Challenge 3.1: Nested Router Conflicts

**Problem:**
Angular Router and React Router both try to control the browser URL.

**Solution Implemented:**
- **Route Prefix Strategy:** React routes start with `/react`
- **Base Path Configuration:**
```tsx
// React Router
<BrowserRouter basename="/react">
  <Routes>
    <Route path="/" element={<Home />} />  {/* /react/ */}
    <Route path="/about" element={<About />} />  {/* /react/about */}
  </Routes>
</BrowserRouter>
```

- **Angular Route Wildcards:**
```typescript
// Angular catches /react/*
{
  path: 'react',
  loadChildren: () => import('./react-wrapper')
}
```

### Challenge 3.2: Deep Link Support

**Problem:**
User navigates directly to `/react/dashboard` — which app handles it?

**Solution Implemented:**
```typescript
// Angular passes initial path to React
export const mount = (container: HTMLElement, initialPath: string) => {
  // React Router navigates to initialPath
  return <Router initialEntries={[initialPath]}>...</Router>
};
```

### Challenge 3.3: Browser History Synchronization

**Problem:**
Browser back button doesn't work correctly across MFE boundaries.

**Solution:**
```typescript
// Listen to Angular route changes
router.events.subscribe((event) => {
  if (event instanceof NavigationEnd) {
    // Notify React
    window.dispatchEvent(new CustomEvent('angular-route-change', {
      detail: { path: event.url }
    }));
  }
});

// React listens and updates
window.addEventListener('angular-route-change', (e) => {
  navigate(e.detail.path);
});
```

---

## 4. Type Safety Challenges

### Challenge 4.1: Cross-Framework Type Safety

**Problem:**
TypeScript types don't cross Module Federation boundaries automatically.

**Solution Implemented:**
```typescript
// shared/types/index.ts - Single source of truth
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
}

// Both apps import from shared
import { User } from '@mfe/shared';
```

### Challenge 4.2: Event Payload Type Safety

**Problem:**
Event bus accepts `any` — no type checking on event data.

**Current Solution:**
```typescript
interface EventPayload<T = any> {
  type: string;
  data: T;
  timestamp: number;
}

// Usage with generics
eventBus.dispatch<User>('user-updated', userData);
```

**Better Solution:**
```typescript
// Type-safe event registry
const EventRegistry = {
  'user-updated': (data: User) => {},
  'cart-updated': (data: Cart) => {}
} as const;

// Type-safe dispatch
dispatch('user-updated', userData);  // ✅ Type-checked
dispatch('user-updated', 123);       // ❌ Type error
```

---

## 5. Performance Challenges

### Challenge 5.1: Bundle Size Bloat

**Problem:**
Each MFE bundles its own dependencies, increasing total download size.

**Current Size:**
- Angular: ~500KB
- React: ~200KB
- Shared: ~150KB (duplicated)
- **Total: ~850KB**

**Solutions:**

1. **Proper Shared Configuration:**
```javascript
shared: {
  'rxjs': { singleton: true },  // ✅ Shared once
  'lodash': true                // ✅ Shared once
}
```

2. **Tree Shaking:**
```typescript
// ❌ Imports entire library
import _ from 'lodash';

// ✅ Imports only what you need
import debounce from 'lodash/debounce';
```

3. **Dynamic Imports:**
```typescript
// Load heavy components only when needed
const HeavyComponent = lazy(() => import('./HeavyComponent'));
```

### Challenge 5.2: Initial Load Performance

**Problem:**
Angular waits for React to download before showing the page.

**Solutions:**

1. **Loading Placeholder:**
```html
<div *ngIf="isLoading">
  <skeleton-loader></skeleton-loader>
</div>
```

2. **Progressive Loading:**
```typescript
// Load shell first, MFE later
ngOnInit() {
  this.showShell();
  setTimeout(() => this.loadMFE(), 100);
}
```

3. **Prefetching:**
```html
<!-- Prefetch React MFE -->
<link rel="prefetch" href="http://localhost:3001/remoteEntry.js">
```

### Challenge 5.3: Memory Leaks

**Problem:**
Event subscriptions and observers not cleaned up when MFE unmounts.

**Solution Implemented:**
```typescript
// Angular
private subscriptions: Subscription[] = [];

ngOnInit() {
  const sub = eventBus.subscribe(...);
  this.subscriptions.push(sub);
}

ngOnDestroy() {
  this.subscriptions.forEach(s => s.unsubscribe());
}

// React
useEffect(() => {
  const subscription = eventBus.subscribe(...);
  return () => subscription.unsubscribe();  // Cleanup
}, []);
```

---

## 6. Development Experience Challenges

### Challenge 6.1: Hot Module Replacement (HMR)

**Problem:**
Changes in one app don't automatically reflect in the other.

**Current Behavior:**
- Angular changes → Angular reloads ✅
- React changes → React reloads ✅
- Shared changes → Manual refresh needed ❌

**Solution:**
```bash
# Terminal 1: Watch shared package
cd shared && npm run watch

# Shared package auto-rebuilds on changes
```

### Challenge 6.2: Debugging Across Frameworks

**Problem:**
Breakpoints in React don't work when loaded via Angular.

**Solutions:**

1. **Source Maps:**
```javascript
// webpack.config.js
devtool: 'source-map'  // Enable source maps
```

2. **Standalone Mode:**
```bash
# Debug React independently
cd react-mfe && npm start
# Open http://localhost:3001
```

3. **Console Logging:**
```typescript
// Add source identifiers
console.log('🅰️ Angular:', data);
console.log('⚛️ React:', data);
```

### Challenge 6.3: Type Checking in Monorepo

**Problem:**
TypeScript doesn't know about shared types during development.

**Solution:**
```json
// tsconfig.json - Path mapping
{
  "paths": {
    "@mfe/shared": ["../shared/src"]
  }
}
```

---

## 7. Testing Challenges

### Challenge 7.1: Unit Testing MFE Integration

**Problem:**
Can't unit test cross-framework communication.

**Solution:**
```typescript
// Mock the event bus
jest.mock('@mfe/shared', () => ({
  eventBus: {
    dispatch: jest.fn(),
    subscribe: jest.fn()
  }
}));

// Test
it('dispatches event on login', () => {
  component.login();
  expect(eventBus.dispatch).toHaveBeenCalledWith(
    'user-logged-in',
    expect.any(Object)
  );
});
```

### Challenge 7.2: E2E Testing

**Problem:**
Need to start both apps for E2E tests.

**Solution:**
```javascript
// cypress/plugins/index.js
module.exports = (on, config) => {
  on('before:run', async () => {
    await startReactMFE();
    await startAngularHost();
  });
};
```

---

## 8. Deployment Challenges

### Challenge 8.1: Independent Deployment

**Problem:**
How to deploy React MFE without redeploying Angular?

**Solution:**
```javascript
// Use environment-specific URLs
const config = {
  development: 'http://localhost:3001/remoteEntry.js',
  staging: 'https://react-mfe-staging.example.com/remoteEntry.js',
  production: 'https://react-mfe.example.com/remoteEntry.js'
};

remotes: {
  reactMfe: config[process.env.NODE_ENV]
}
```

### Challenge 8.2: Version Compatibility

**Problem:**
Angular v2 expects React API v1, but React deployed v2.

**Solution:**
```typescript
// Semantic versioning in remoteEntry
remotes: {
  reactMfe: 'reactMfe@http://example.com/v1.2.3/remoteEntry.js'
}

// API compatibility layer
if (module.version < '2.0.0') {
  return legacyAdapter(module);
}
```

### Challenge 8.3: Cache Invalidation

**Problem:**
Browser caches old MFE version after deployment.

**Solution:**
```javascript
// Hash-based filenames
output: {
  filename: '[name].[contenthash].js'
}

// Or query parameter versioning
remotes: {
  reactMfe: `http://example.com/remoteEntry.js?v=${Date.now()}`
}
```

---

## Best Practices Summary

### DO:
✅ Use shared types for all cross-framework data
✅ Implement retry logic for MFE loading
✅ Clean up subscriptions on unmount
✅ Use semantic versioning for MFE APIs
✅ Monitor bundle sizes regularly
✅ Test MFEs in isolation first
✅ Use source identifiers in logs

### DON'T:
❌ Share build tools in Module Federation
❌ Forget to check event source
❌ Use global state without synchronization
❌ Skip error boundaries for MFE loading
❌ Hardcode MFE URLs
❌ Ignore memory leaks
❌ Update shared types without versioning

---

## Monitoring & Debugging

### Key Metrics to Track:
- **Bundle sizes:** `webpack-bundle-analyzer`
- **Load times:** Performance API
- **Error rates:** Error tracking service
- **State sync latency:** Custom metrics

### Debug Checklist:
1. ✅ Are both apps running?
2. ✅ Is shared package built?
3. ✅ Are ports correct (3001, 4200)?
4. ✅ Check browser console for errors
5. ✅ Verify Module Federation config
6. ✅ Check network tab for failed loads
7. ✅ Test MFEs independently
8. ✅ Clear browser cache

---

This architecture is complex but powerful. Understanding these challenges will help you build robust, scalable micro frontend applications!
