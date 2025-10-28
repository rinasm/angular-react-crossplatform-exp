import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { User, AuthState, Cart, Notification } from '@mfe/shared';
import { stateBridge, StateKeys, eventBus, EventTypes } from '@mfe/shared';

/**
 * Angular State Management Service using RxJS
 * Integrates with the shared state bridge for cross-framework communication
 */
@Injectable({
  providedIn: 'root'
})
export class StateService {
  // Auth State
  private authState$ = new BehaviorSubject<AuthState>({
    user: null,
    isAuthenticated: false
  });

  // Cart State
  private cartState$ = new BehaviorSubject<Cart>({
    items: [],
    total: 0
  });

  // Notifications State
  private notificationsState$ = new BehaviorSubject<Notification[]>([]);

  constructor() {
    this.initializeStateBridge();
    this.subscribeToEvents();
  }

  /**
   * Initialize state bridge connections
   */
  private initializeStateBridge(): void {
    // Sync auth state to bridge
    this.authState$.subscribe(authState => {
      stateBridge.updateFromAngular(StateKeys.AUTH, authState);
    });

    // Sync cart state to bridge
    this.cartState$.subscribe(cart => {
      stateBridge.updateFromAngular(StateKeys.CART, cart);
    });

    // Sync notifications to bridge
    this.notificationsState$.subscribe(notifications => {
      stateBridge.updateFromAngular(StateKeys.NOTIFICATIONS, notifications);
    });

    // Subscribe to updates from React
    this.subscribeToReactUpdates();
  }

  /**
   * Subscribe to state updates from React
   */
  private subscribeToReactUpdates(): void {
    eventBus.subscribe(EventTypes.STATE_UPDATED, (payload) => {
      if (payload.source === 'react') {
        const { key, value } = payload.data;

        switch (key) {
          case StateKeys.AUTH:
            this.authState$.next(value);
            break;
          case StateKeys.CART:
            this.cartState$.next(value);
            break;
          case StateKeys.NOTIFICATIONS:
            this.notificationsState$.next(value);
            break;
        }
      }
    });
  }

  /**
   * Subscribe to custom events
   */
  private subscribeToEvents(): void {
    // User logged in
    eventBus.subscribe(EventTypes.USER_LOGGED_IN, (payload) => {
      console.log('[Angular] User logged in:', payload.data);
    });

    // User logged out
    eventBus.subscribe(EventTypes.USER_LOGGED_OUT, () => {
      console.log('[Angular] User logged out');
    });
  }

  // Auth State Methods
  getAuthState(): Observable<AuthState> {
    return this.authState$.asObservable();
  }

  getCurrentUser(): Observable<User | null> {
    return this.authState$.pipe(
      map(state => state.user),
      distinctUntilChanged()
    );
  }

  isAuthenticated(): Observable<boolean> {
    return this.authState$.pipe(
      map(state => state.isAuthenticated),
      distinctUntilChanged()
    );
  }

  login(user: User, token: string): void {
    const authState: AuthState = {
      user,
      isAuthenticated: true,
      token
    };
    this.authState$.next(authState);
    eventBus.dispatch(EventTypes.USER_LOGGED_IN, user, 'angular');
  }

  logout(): void {
    const authState: AuthState = {
      user: null,
      isAuthenticated: false
    };
    this.authState$.next(authState);
    eventBus.dispatch(EventTypes.USER_LOGGED_OUT, null, 'angular');
  }

  updateUser(user: User): void {
    const currentState = this.authState$.value;
    this.authState$.next({
      ...currentState,
      user
    });
    eventBus.dispatch(EventTypes.USER_UPDATED, user, 'angular');
  }

  // Cart State Methods
  getCart(): Observable<Cart> {
    return this.cartState$.asObservable();
  }

  updateCart(cart: Cart): void {
    this.cartState$.next(cart);
  }

  // Notifications Methods
  getNotifications(): Observable<Notification[]> {
    return this.notificationsState$.asObservable();
  }

  addNotification(notification: Omit<Notification, 'id'>): void {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9)
    };

    const notifications = [...this.notificationsState$.value, newNotification];
    this.notificationsState$.next(notifications);

    eventBus.dispatch(EventTypes.NOTIFICATION, newNotification, 'angular');

    // Auto-remove after duration
    if (notification.duration) {
      setTimeout(() => {
        this.removeNotification(newNotification.id);
      }, notification.duration);
    }
  }

  removeNotification(id: string): void {
    const notifications = this.notificationsState$.value.filter(n => n.id !== id);
    this.notificationsState$.next(notifications);
  }
}
