# Architecture Documentation

## System Overview

This document provides a comprehensive view of the Angular 12 + React 18 micro frontend architecture.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (Port 4200)                      │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │              Angular 12 Shell Application                 │ │
│  │                                                           │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │            Angular Router (Shell)                   │ │ │
│  │  │  /home  /angular  /react/**                        │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │                                                           │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │         RxJS State Management                       │ │ │
│  │  │  • BehaviorSubjects                                 │ │ │
│  │  │  • Observable streams                               │ │ │
│  │  │  • Services with state                              │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │                          ↕                                │ │
│  │              Shared Event Bus + State Bridge              │ │
│  │                          ↕                                │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │     React 18 MFE (Loaded via Module Federation)    │ │ │
│  │  │                                                     │ │ │
│  │  │  ┌───────────────────────────────────────────────┐ │ │ │
│  │  │  │       React Router (MFE Internal)             │ │ │ │
│  │  │  │  /  /about  /dashboard                        │ │ │ │
│  │  │  └───────────────────────────────────────────────┘ │ │ │
│  │  │                                                     │ │ │
│  │  │  ┌───────────────────────────────────────────────┐ │ │ │
│  │  │  │       Redux Toolkit Store                     │ │ │ │
│  │  │  │  • Auth Slice                                 │ │ │ │
│  │  │  │  • Cart Slice                                 │ │ │ │
│  │  │  │  • Notifications Slice                        │ │ │ │
│  │  │  └───────────────────────────────────────────────┘ │ │ │
│  │  │                                                     │ │ │
│  │  │  Served from: http://localhost:3001                │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

### State Update Flow: Angular → React

```
┌──────────────────────────────────────────────────────────────┐
│ 1. User Action (Angular)                                     │
│    └─> Click "Login" button                                  │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 2. Angular State Service (RxJS)                              │
│    └─> BehaviorSubject.next(newAuthState)                    │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 3. State Bridge (Shared)                                     │
│    └─> stateBridge.updateFromAngular('auth', authState)      │
│    └─> Creates StateUpdate object                            │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 4. Event Bus (Shared)                                        │
│    └─> eventBus.dispatch('state:updated', update, 'angular') │
│    └─> Stores in history                                     │
│    └─> Notifies all listeners                                │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 5. React Bridge Hook (useBridge)                             │
│    └─> Receives event                                        │
│    └─> Checks source === 'angular'                           │
│    └─> Extracts value from payload                           │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 6. Redux Store (React)                                       │
│    └─> dispatch(setAuthState(value))                         │
│    └─> Updates Redux store                                   │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 7. React Components                                          │
│    └─> useSelector triggers re-render                        │
│    └─> UI updates with new state                             │
└──────────────────────────────────────────────────────────────┘
```

### State Update Flow: React → Angular

```
┌──────────────────────────────────────────────────────────────┐
│ 1. User Action (React)                                       │
│    └─> Click "Login from React" button                       │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 2. Redux Action (React)                                      │
│    └─> dispatch(login({ user, token }))                      │
│    └─> Redux reducer updates store                           │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 3. Dispatch to Angular Hook                                  │
│    └─> updateAuth = useDispatchToAngular()                   │
│    └─> updateAuth(authState)                                 │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 4. State Bridge (Shared)                                     │
│    └─> stateBridge.updateFromReact('auth', authState)        │
│    └─> Updates internal BehaviorSubject                      │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 5. Event Bus (Shared)                                        │
│    └─> eventBus.dispatch('state:updated', update, 'react')   │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 6. Angular State Service                                     │
│    └─> Subscribed to 'state:updated'                         │
│    └─> Checks source === 'react'                             │
│    └─> Updates internal BehaviorSubject                      │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│ 7. Angular Components                                        │
│    └─> Observable emits new value                            │
│    └─> Change detection triggers                             │
│    └─> UI updates with new state                             │
└──────────────────────────────────────────────────────────────┘
```

---

## Module Federation Loading Sequence

```
Time  │ Angular Host                    │ React MFE (Port 3001)
──────┼─────────────────────────────────┼────────────────────────────
T0    │ User navigates to /react        │ [Idle, serving remoteEntry.js]
      │                                 │
T1    │ Angular Router matches route    │
      │ Loads ReactWrapperComponent     │
      │                                 │
T2    │ import('reactMfe/App')          │ ← HTTP Request
      │   ↓                             │
      │ Fetches remoteEntry.js          │ → Responds with manifest
      │                                 │
T3    │ Parses module manifest          │
      │ Identifies required chunks      │
      │                                 │
T4    │ Downloads React chunks:         │ ← HTTP Requests
      │   - react.js                    │ → Responds
      │   - react-dom.js                │ → Responds
      │   - App.bundle.js               │ → Responds
      │                                 │
T5    │ Executes module code            │
      │ Calls mount(container, path)    │
      │                                 │
T6    │ [React app rendered]            │ [React Router initialized]
      │ User sees React content         │
──────┴─────────────────────────────────┴────────────────────────────
```

---

## Component Hierarchy

### Angular Application

```
AppComponent (Shell)
├── AppRoutingModule
│   ├── HomeModule
│   │   └── HomeComponent
│   │       └── (Landing page)
│   │
│   ├── AngularPageModule
│   │   └── AngularPageComponent
│   │       ├── State Display
│   │       ├── Action Buttons
│   │       └── Event History
│   │
│   └── ReactWrapperModule
│       └── ReactWrapperComponent
│           ├── Loading Spinner
│           ├── Error Display
│           └── <div id="react-mfe-container">
│               └── [React App Mounts Here]
│
├── SharedModule
│   ├── UserBadgeComponent
│   │   ├── User Info
│   │   └── Login/Logout Buttons
│   │
│   └── NotificationsComponent
│       └── Notification List
│
└── CoreModule
    └── StateService (RxJS)
        ├── Auth State
        ├── Cart State
        └── Notifications State
```

### React Application

```
App (Root)
├── BrowserRouter (basename="/react")
│   ├── Routes
│   │   ├── / → Home
│   │   │   ├── Welcome Message
│   │   │   ├── Features List
│   │   │   └── Auth State Display
│   │   │
│   │   ├── /about → About
│   │   │   ├── Architecture Info
│   │   │   ├── Benefits
│   │   │   └── Code Examples
│   │   │
│   │   └── /dashboard → Dashboard
│   │       ├── State Display
│   │       ├── Action Buttons
│   │       └── Event History
│   │
│   └── Navigation
│       └── React Route Links
│
└── Redux Provider
    └── Store
        ├── authSlice
        ├── cartSlice
        └── notificationsSlice
```

---

## Shared Utilities Architecture

```
@mfe/shared
│
├── types/
│   └── index.ts
│       ├── User
│       ├── AuthState
│       ├── Cart
│       ├── Notification
│       ├── EventPayload<T>
│       └── StateUpdate<T>
│
├── event-bus/
│   └── index.ts
│       ├── EventBus (Singleton)
│       │   ├── subscribe(type, callback)
│       │   ├── dispatch(type, data, source)
│       │   ├── getHistory()
│       │   └── clearHistory()
│       │
│       └── EventTypes (Constants)
│           ├── USER_LOGGED_IN
│           ├── USER_LOGGED_OUT
│           ├── STATE_UPDATED
│           └── ...
│
└── bridge/
    └── index.ts
        ├── StateBridge (Singleton)
        │   ├── updateFromAngular(key, value)
        │   ├── updateFromReact(key, value)
        │   ├── observe$(key)        // For Angular
        │   ├── subscribe(key, cb)   // For React
        │   └── getValue(key)
        │
        └── StateKeys (Constants)
            ├── USER
            ├── AUTH
            ├── CART
            └── ...
```

---

## Webpack Module Federation Configuration

### Angular Host Configuration

```javascript
ModuleFederationPlugin({
  name: "angularHost",

  // Remote modules to load
  remotes: {
    reactMfe: "http://localhost:3001/remoteEntry.js"
  },

  // Dependencies to share
  shared: {
    "@angular/core": { singleton: true },
    "@angular/common": { singleton: true },
    "@angular/router": { singleton: true },
    "rxjs": { singleton: true }
  }
})
```

### React MFE Configuration

```javascript
ModuleFederationPlugin({
  name: "reactMfe",
  filename: "remoteEntry.js",

  // Modules to expose
  exposes: {
    "./App": "./src/bootstrap"
  },

  // Dependencies to share
  shared: {
    "react": { singleton: true },
    "react-dom": { singleton: true },
    "react-router-dom": { singleton: true },
    "@reduxjs/toolkit": { singleton: true },
    "react-redux": { singleton: true }
  }
})
```

---

## Communication Patterns Comparison

| Pattern | Coupling | Use Case | Example |
|---------|----------|----------|---------|
| **Event Bus** | Loose | Notifications, Analytics | User logged in event |
| **State Bridge** | Medium | Shared state | Auth state sync |
| **Direct Props** | Tight | Parent-child data | Component input |
| **Module Federation** | None | Code sharing | Import remote module |

### When to Use Each Pattern

#### Use Event Bus when:
- ✅ Different features need to react to same event
- ✅ You want framework independence
- ✅ Event history is useful
- ✅ Multiple listeners are needed

#### Use State Bridge when:
- ✅ State needs to stay in sync
- ✅ Both apps need to read/write same data
- ✅ Automatic updates are required
- ✅ Type safety is important

#### Use Direct Props when:
- ✅ Parent-child relationship exists
- ✅ One-way data flow is sufficient
- ✅ Simple value passing
- ✅ Component-specific data

---

## Routing Architecture

### URL Structure

```
http://localhost:4200
├── /                         → Angular (redirect to /home)
├── /home                     → Angular (HomeComponent)
├── /angular                  → Angular (AngularPageComponent)
└── /react                    → Angular (ReactWrapperComponent)
    └── React Router takes over:
        ├── /react/           → React (Home)
        ├── /react/about      → React (About)
        └── /react/dashboard  → React (Dashboard)
```

### Route Handling

```
┌────────────────────────────────────────────────┐
│  Browser URL: /react/dashboard                 │
└──────────────────┬─────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────┐
│  Angular Router                                │
│  Matches: /react                               │
│  Loads: ReactWrapperComponent                  │
└──────────────────┬─────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────┐
│  ReactWrapperComponent                         │
│  Extracts path: /dashboard                     │
│  Passes to React mount function                │
└──────────────────┬─────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────┐
│  React Router (basename="/react")              │
│  Matches: /dashboard                           │
│  Renders: Dashboard component                  │
└────────────────────────────────────────────────┘
```

---

## Build & Deploy Strategy

### Development

```
┌─────────────┐      ┌─────────────┐
│  Angular    │      │    React    │
│  Dev Server │      │  Dev Server │
│  Port 4200  │◄────►│  Port 3001  │
└─────────────┘      └─────────────┘
      │                      │
      └──────────┬───────────┘
                 │
                 ▼
        ┌─────────────────┐
        │  Shared Package │
        │  (npm link)     │
        └─────────────────┘
```

### Production

```
┌──────────────────────────────────────────┐
│              CDN / Storage               │
│  ┌──────────────┐    ┌──────────────┐  │
│  │   Angular    │    │    React     │  │
│  │   /shell/    │    │    /mfe/     │  │
│  │   (v1.2.3)   │    │   (v2.0.1)   │  │
│  └──────────────┘    └──────────────┘  │
└──────────────────────────────────────────┘
         │                     │
         └──────────┬──────────┘
                    │
                    ▼
         ┌─────────────────────┐
         │  Angular loads      │
         │  React from CDN     │
         │  via Module         │
         │  Federation         │
         └─────────────────────┘
```

---

## Security Considerations

### Content Security Policy

```javascript
// Required CSP directives
{
  "script-src": [
    "'self'",
    "http://localhost:3001",  // React MFE
    "https://react-mfe.production.com"
  ],
  "connect-src": [
    "'self'",
    "http://localhost:3001",
    "https://react-mfe.production.com"
  ]
}
```

### CORS Configuration

```javascript
// React MFE webpack dev server
devServer: {
  headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization'
  }
}
```

---

## Performance Characteristics

### Bundle Sizes (Approximate)

| Application | Initial | Lazy Loaded | Total |
|-------------|---------|-------------|-------|
| Angular Host | 500 KB | 200 KB | 700 KB |
| React MFE | 150 KB | 50 KB | 200 KB |
| Shared | 50 KB | - | 50 KB |
| **Total** | **700 KB** | **250 KB** | **950 KB** |

### Load Time Breakdown

```
Time     Action
────────────────────────────────────────────
0ms      User navigates to /react
50ms     Angular router matches
100ms    ReactWrapper component loads
150ms    Fetches remoteEntry.js
250ms    Parses module manifest
300ms    Downloads React chunks
500ms    Executes React code
550ms    Mounts React app
600ms    First Render
────────────────────────────────────────────
```

---

This architecture provides a solid foundation for building scalable, maintainable micro frontend applications with Angular and React!
