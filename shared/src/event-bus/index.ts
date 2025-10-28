/**
 * Cross-framework Event Bus
 * Enables loosely-coupled communication between Angular and React
 */

import { EventCallback, EventPayload, EventSubscription } from '../types';

export class EventBus {
  private static instance: EventBus;
  private listeners: Map<string, Set<EventCallback>> = new Map();
  private eventHistory: EventPayload[] = [];
  private readonly maxHistorySize = 100;

  private constructor() {
    if (typeof window !== 'undefined') {
      (window as any).__MFE_EVENT_BUS__ = this;
    }
    console.log('[EventBus] Instance created and registered on window');
  }

  /**
   * Get singleton instance of EventBus
   */
  public static getInstance(): EventBus {
    // Check if instance exists on window first (for cross-framework sharing)
    if (typeof window !== 'undefined' && (window as any).__MFE_EVENT_BUS__) {
      return (window as any).__MFE_EVENT_BUS__;
    }

    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  /**
   * Subscribe to an event
   */
  public subscribe<T = any>(
    eventType: string,
    callback: EventCallback<T>
  ): EventSubscription {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }

    const listeners = this.listeners.get(eventType)!;
    listeners.add(callback as EventCallback);

    // Return subscription object
    return {
      unsubscribe: () => {
        listeners.delete(callback as EventCallback);
        if (listeners.size === 0) {
          this.listeners.delete(eventType);
        }
      },
    };
  }

  /**
   * Dispatch an event
   */
  public dispatch<T = any>(
    eventType: string,
    data: T,
    source: 'angular' | 'react' = 'angular'
  ): void {
    const payload: EventPayload<T> = {
      type: eventType,
      data,
      timestamp: Date.now(),
      source,
    };

    // Store in history
    this.eventHistory.push(payload);
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }

    // Notify listeners
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.forEach((callback) => {
        try {
          callback(payload);
        } catch (error) {
          console.error(`Error in event listener for ${eventType}:`, error);
        }
      });
    }

    // Also dispatch as native CustomEvent for additional flexibility
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(`mfe:${eventType}`, {
          detail: payload,
        })
      );
    }
  }

  /**
   * Get event history
   */
  public getHistory(eventType?: string): EventPayload[] {
    if (eventType) {
      return this.eventHistory.filter((e) => e.type === eventType);
    }
    return [...this.eventHistory];
  }

  /**
   * Clear event history
   */
  public clearHistory(): void {
    this.eventHistory = [];
  }

  /**
   * Get all active subscriptions
   */
  public getActiveSubscriptions(): string[] {
    return Array.from(this.listeners.keys());
  }

  /**
   * Remove all listeners
   */
  public removeAllListeners(): void {
    this.listeners.clear();
  }
}

// Export singleton instance
export const eventBus = EventBus.getInstance();

// Export common event types as constants
export const EventTypes = {
  // Auth events
  USER_LOGGED_IN: 'user:logged-in',
  USER_LOGGED_OUT: 'user:logged-out',
  USER_UPDATED: 'user:updated',

  // Navigation events
  NAVIGATE: 'navigation:navigate',
  ROUTE_CHANGED: 'navigation:route-changed',

  // State events
  STATE_UPDATED: 'state:updated',
  STATE_SYNCED: 'state:synced',

  // UI events
  NOTIFICATION: 'ui:notification',
  THEME_CHANGED: 'ui:theme-changed',

  // Data events
  DATA_LOADED: 'data:loaded',
  DATA_ERROR: 'data:error',
} as const;
