/**
 * RxJS-RTK Bridge
 * Synchronizes state between Angular (RxJS) and React (Redux Toolkit)
 */

import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { StateBridgeConfig, StateUpdate } from '../types';
import { eventBus, EventTypes } from '../event-bus';

export class StateBridge {
  private static instance: StateBridge;
  private subjects: Map<string, BehaviorSubject<any>> = new Map();
  private config: StateBridgeConfig;

  private constructor(config: StateBridgeConfig = {}) {
    this.config = {
      enableLogging: true, // Enable logging by default for debugging
      debounceTime: 50,
      ...config,
    };

    if (typeof window !== 'undefined') {
      (window as any).__MFE_STATE_BRIDGE__ = this;
    }

    console.log('[StateBridge] Instance created and registered on window');
  }

  /**
   * Get singleton instance
   */
  public static getInstance(config?: StateBridgeConfig): StateBridge {
    // Check if instance exists on window first (for cross-framework sharing)
    if (typeof window !== 'undefined' && (window as any).__MFE_STATE_BRIDGE__) {
      return (window as any).__MFE_STATE_BRIDGE__;
    }

    if (!StateBridge.instance) {
      StateBridge.instance = new StateBridge(config);
    }
    return StateBridge.instance;
  }

  /**
   * Create or get a shared state subject
   */
  public getSubject<T>(key: string, initialValue?: T): BehaviorSubject<T> {
    if (!this.subjects.has(key)) {
      const subject = new BehaviorSubject<T>(initialValue as T);
      this.subjects.set(key, subject);

      if (this.config.enableLogging) {
        console.log(`[StateBridge] Created subject: ${key}`, initialValue);
      }
    }
    return this.subjects.get(key) as BehaviorSubject<T>;
  }

  /**
   * Update state from Angular (RxJS) side
   */
  public updateFromAngular<T>(key: string, value: T): void {
    const subject = this.getSubject(key, value);
    subject.next(value);

    const update: StateUpdate<T> = {
      key,
      value,
      source: 'angular',
      timestamp: Date.now(),
    };

    // Notify via event bus for React to pick up
    eventBus.dispatch(EventTypes.STATE_UPDATED, update, 'angular');

    if (this.config.enableLogging) {
      console.log(`[StateBridge] Angular -> Bridge: ${key}`, value);
    }
  }

  /**
   * Update state from React (RTK) side
   */
  public updateFromReact<T>(key: string, value: T): void {
    const subject = this.getSubject(key, value);
    subject.next(value);

    const update: StateUpdate<T> = {
      key,
      value,
      source: 'react',
      timestamp: Date.now(),
    };

    // Notify via event bus for Angular to pick up
    eventBus.dispatch(EventTypes.STATE_UPDATED, update, 'react');

    if (this.config.enableLogging) {
      console.log(`[StateBridge] React -> Bridge: ${key}`, value);
    }
  }

  /**
   * Subscribe to state changes as Observable (for Angular)
   */
  public observe$<T>(key: string, initialValue?: T): Observable<T> {
    return this.getSubject(key, initialValue).asObservable().pipe(
      debounceTime(this.config.debounceTime || 50),
      distinctUntilChanged()
    );
  }

  /**
   * Get current state value
   */
  public getValue<T>(key: string): T | undefined {
    return this.subjects.get(key)?.getValue();
  }

  /**
   * Subscribe to state changes with callback (for React)
   */
  public subscribe<T>(
    key: string,
    callback: (value: T) => void,
    initialValue?: T
  ): () => void {
    const subject = this.getSubject(key, initialValue);
    const subscription = subject
      .pipe(
        debounceTime(this.config.debounceTime || 50),
        distinctUntilChanged()
      )
      .subscribe(callback);

    return () => subscription.unsubscribe();
  }

  /**
   * Clear all state
   */
  public clearAll(): void {
    this.subjects.forEach((subject) => subject.complete());
    this.subjects.clear();

    if (this.config.enableLogging) {
      console.log('[StateBridge] Cleared all state');
    }
  }

  /**
   * Get all state keys
   */
  public getKeys(): string[] {
    return Array.from(this.subjects.keys());
  }

  /**
   * Enable/disable logging
   */
  public setLogging(enabled: boolean): void {
    this.config.enableLogging = enabled;
  }
}

// Export singleton instance
export const stateBridge = StateBridge.getInstance();

// Common state keys
export const StateKeys = {
  USER: 'user',
  AUTH: 'auth',
  CART: 'cart',
  NOTIFICATIONS: 'notifications',
  THEME: 'theme',
  PRODUCTS: 'products',
} as const;
