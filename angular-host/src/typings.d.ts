/**
 * TypeScript declarations for Module Federation remotes
 */

declare module 'reactMfe/App' {
  export function mount(container: HTMLElement, initialPath?: string): void;
  export function unmount(container: HTMLElement): void;
}

/**
 * Webpack Module Federation globals
 */
declare const __webpack_share_scopes__: {
  default: any;
};

interface Window {
  reactMfe: any;
}
