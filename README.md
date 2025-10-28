# Angular 12 + React 18 Micro Frontend Architecture

This project demonstrates a Micro Frontend (MFE) architecture using:
- **Angular 12** as the host/shell application
- **React 18** as a micro frontend module
- **Webpack Module Federation** for runtime integration
- **RxJS** for Angular state management
- **Redux Toolkit (RTK)** for React state management
- **Loosely coupled state synchronization** between frameworks

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│         Angular 12 Host (Shell)            │
│  ┌──────────────────────────────────────┐  │
│  │     Angular Router (Shell Routes)    │  │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │     RxJS State Management            │  │
│  └──────────────────────────────────────┘  │
│                    ↕                        │
│         Shared Event Bus Bridge            │
│                    ↕                        │
│  ┌──────────────────────────────────────┐  │
│  │    React 18 MFE (Loaded via MF)     │  │
│  │  ┌────────────────────────────────┐ │  │
│  │  │  React Router (MFE Routes)     │ │  │
│  │  └────────────────────────────────┘ │  │
│  │  ┌────────────────────────────────┐ │  │
│  │  │  Redux Toolkit (RTK) Store     │ │  │
│  │  └────────────────────────────────┘ │  │
│  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## Project Structure

```
angular-react-mfe/
├── angular-host/         # Angular 12 shell application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/    # Core services, guards
│   │   │   ├── shared/  # Shared components
│   │   │   └── state/   # RxJS state management
│   │   └── ...
│   └── webpack.config.js
├── react-mfe/           # React 18 micro frontend
│   ├── src/
│   │   ├── components/
│   │   ├── store/       # RTK store setup
│   │   ├── routes/      # React Router routes
│   │   └── bootstrap.tsx
│   └── webpack.config.js
├── shared/              # Shared utilities
│   ├── event-bus/       # Cross-framework event system
│   ├── bridge/          # RxJS-RTK adapter
│   └── types/           # Shared TypeScript types
└── package.json         # Root workspace config
```

## Getting Started

### Prerequisites
- Node.js >= 14.0.0
- npm >= 6.0.0

### Installation

**Option 1: Automated (Recommended)**

```bash
# macOS/Linux
./install.sh

# Windows
install.bat
```

**Option 2: Manual Installation**

```bash
# 1. Build shared package first
cd shared && npm install && npm run build && cd ..

# 2. Install Angular (with legacy peer deps due to TypeScript version)
cd angular-host && npm install --legacy-peer-deps && cd ..

# 3. Install React
cd react-mfe && npm install && cd ..
```

**Note:** Angular 12 requires TypeScript 4.3.x. If you encounter dependency errors, use `--legacy-peer-deps` flag.

### Development

```bash
# Start both applications concurrently
npm run start:all

# Or start individually
npm run start:mfe   # React MFE (port 3001)
npm run start:host  # Angular Host (port 4200)
```

**Important**: Always start the React MFE first, as the Angular host will try to load it at runtime.

### Build

```bash
# Build all applications
npm run build:all

# Or build individually
npm run build:mfe
npm run build:host
```

## Data Sharing Patterns

### 1. Custom Events (Loosely Coupled)
```typescript
// Angular: Dispatch event
eventBus.dispatch('user-updated', { userId: 123 });

// React: Listen to event
eventBus.subscribe('user-updated', (data) => {
  console.log('User updated:', data);
});
```

### 2. RxJS-RTK Bridge (State Synchronization)
```typescript
// Angular: Update RxJS subject
userState$.next({ name: 'John', role: 'admin' });

// Automatically synced to React RTK store
// React: Access via useSelector
const user = useSelector(state => state.user);
```

### 3. Props/Direct Communication
```typescript
// Angular: Pass data to React component
<mfe-react-component [userData]="user$ | async"></mfe-react-component>

// React: Receive as props
function ReactComponent({ userData }) { ... }
```

## Routing Strategy

- **Angular Router**: Manages shell routes and top-level navigation
- **React Router**: Manages MFE internal routes with a prefix (e.g., `/react/*`)
- **Deep Linking**: Supported via route synchronization
- **Navigation**: Can navigate between frameworks using standard router APIs

## Key Technologies

- Angular 12
- React 18
- Webpack 5 with Module Federation
- @angular-architects/module-federation
- RxJS 7
- Redux Toolkit
- React Router v6
- TypeScript

## Challenges & Solutions

### Challenge 1: State Synchronization
**Solution**: Event bus + adapter pattern for RxJS ↔ RTK communication

### Challenge 2: Type Safety
**Solution**: Shared TypeScript definitions in `/shared/types`

### Challenge 3: Bundle Optimization
**Solution**: Proper shared dependency configuration in Module Federation

### Challenge 4: Routing Coordination
**Solution**: Route prefix strategy + navigation guards

## Learn More

- [Module Federation Docs](https://webpack.js.org/concepts/module-federation/)
- [Angular Architects MF Guide](https://www.angulararchitects.io/aktuelles/the-microfrontend-revolution-module-federation-in-webpack-5/)
- [React 18 Docs](https://react.dev/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
