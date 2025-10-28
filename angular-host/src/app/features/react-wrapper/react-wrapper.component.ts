import { Component, OnInit, OnDestroy, ViewChild, ViewContainerRef, ComponentRef } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-react-wrapper',
  templateUrl: './react-wrapper.component.html',
  styleUrls: ['./react-wrapper.component.scss']
})
export class ReactWrapperComponent implements OnInit, OnDestroy {
  @ViewChild('reactContainer', { read: ViewContainerRef }) reactContainer!: ViewContainerRef;

  isLoading = true;
  hasError = false;
  errorMessage = '';
  private routeSubscription?: Subscription;
  private static initializedContainers = new Set<string>();

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadReactMFE();
    this.setupRouteSync();
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }

  /**
   * Load React MFE via Module Federation
   */
  async loadReactMFE(): Promise<void> {
    try {
      console.log('⚛️ Loading React MFE...');

      // Import the React MFE module using dynamic script loading
      const module = await this.loadRemoteModule('reactMfe', './App');

      // Mount React app
      if (module && module.mount) {
        const container = document.getElementById('react-mfe-container');
        if (container) {
          const currentPath = this.router.url.replace('/react', '') || '/';
          module.mount(container, currentPath);
          this.isLoading = false;
          console.log('✅ React MFE loaded successfully');
        }
      } else {
        throw new Error('React MFE mount function not found');
      }
    } catch (error: any) {
      console.error('❌ Failed to load React MFE:', error);
      this.isLoading = false;
      this.hasError = true;
      this.errorMessage = error?.message || 'Unknown error occurred';
    }
  }

  /**
   * Dynamically load Module Federation remote
   */
  private async loadRemoteModule(remoteName: string, exposedModule: string): Promise<any> {
    // First, load the remote entry script if not already loaded
    await this.loadRemoteEntry(remoteName, 'http://localhost:3001/remoteEntry.js');

    // @ts-ignore
    const container = window[remoteName];

    if (!container) {
      throw new Error(`Remote container ${remoteName} not found`);
    }

    // Initialize the container only once
    if (!ReactWrapperComponent.initializedContainers.has(remoteName)) {
      try {
        const shareScope = typeof __webpack_share_scopes__ !== 'undefined'
          ? __webpack_share_scopes__.default
          : {};
        await container.init(shareScope);
        ReactWrapperComponent.initializedContainers.add(remoteName);
        console.log(`✅ Container initialized: ${remoteName}`);
      } catch (error) {
        console.warn('Failed to initialize with shared scope, using container defaults:', error);
        try {
          await container.init({});
          ReactWrapperComponent.initializedContainers.add(remoteName);
        } catch (fallbackError) {
          console.error('Container initialization failed:', fallbackError);
          throw fallbackError;
        }
      }
    } else {
      console.log(`ℹ️ Container already initialized: ${remoteName}`);
    }

    // Get the exposed module
    const factory = await container.get(exposedModule);
    const Module = factory();

    return Module;
  }

  /**
   * Load remote entry script dynamically
   */
  private loadRemoteEntry(remoteName: string, remoteEntryUrl: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if already loaded
      // @ts-ignore
      if (window[remoteName]) {
        resolve();
        return;
      }

      // Check if script tag already exists
      const existingScript = document.querySelector(`script[data-webpack="${remoteName}"]`);
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        existingScript.addEventListener('error', () => reject(new Error(`Failed to load remote entry: ${remoteEntryUrl}`)));
        return;
      }

      // Create and load the script
      const script = document.createElement('script');
      script.src = remoteEntryUrl;
      script.type = 'text/javascript';
      script.setAttribute('data-webpack', remoteName);

      script.onload = () => {
        console.log(`✅ Remote entry loaded: ${remoteName}`);
        resolve();
      };

      script.onerror = () => {
        reject(new Error(`Failed to load remote entry: ${remoteEntryUrl}`));
      };

      document.head.appendChild(script);
    });
  }

  /**
   * Sync Angular Router with React Router
   */
  private setupRouteSync(): void {
    this.routeSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const reactPath = event.url.replace('/react', '') || '/';
        console.log('🛣️ Angular route changed, syncing to React:', reactPath);

        // Notify React app about route change
        window.dispatchEvent(
          new CustomEvent('angular-route-change', {
            detail: { path: reactPath }
          })
        );
      });
  }

  retry(): void {
    this.isLoading = true;
    this.hasError = false;
    this.errorMessage = '';
    this.loadReactMFE();
  }
}
