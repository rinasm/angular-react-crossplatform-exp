import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { eventBus, EventTypes, stateBridge, StateKeys } from '@mfe/shared';
import { setAuthState } from '../store/authSlice';
import { setCart } from '../store/cartSlice';
import { setNotifications } from '../store/notificationsSlice';

/**
 * Hook to bridge Angular state to React Redux store
 */
export const useBridge = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    console.log('⚛️ React: Initializing state bridge...');

    // Pull current state from bridge on initialization
    const currentAuthState = stateBridge.getValue(StateKeys.AUTH);
    const currentCart = stateBridge.getValue(StateKeys.CART);
    const currentNotifications = stateBridge.getValue(StateKeys.NOTIFICATIONS);

    if (currentAuthState) {
      console.log('⚛️ React: Loading initial auth state from bridge:', currentAuthState);
      dispatch(setAuthState(currentAuthState));
    }

    if (currentCart) {
      console.log('⚛️ React: Loading initial cart state from bridge:', currentCart);
      dispatch(setCart(currentCart));
    }

    if (currentNotifications) {
      console.log('⚛️ React: Loading initial notifications from bridge:', currentNotifications);
      dispatch(setNotifications(currentNotifications));
    }

    // Subscribe to state updates from Angular
    const stateSubscription = eventBus.subscribe(EventTypes.STATE_UPDATED, (payload) => {
      if (payload.source === 'angular') {
        const { key, value } = payload.data;

        console.log(`⚛️ React: Received state update from Angular: ${key}`, value);

        switch (key) {
          case StateKeys.AUTH:
            dispatch(setAuthState(value));
            break;
          case StateKeys.CART:
            dispatch(setCart(value));
            break;
          case StateKeys.NOTIFICATIONS:
            dispatch(setNotifications(value));
            break;
        }
      }
    });

    // Subscribe to user events
    const loginSubscription = eventBus.subscribe(EventTypes.USER_LOGGED_IN, (payload) => {
      console.log('⚛️ React: User logged in event received', payload.data);
    });

    const logoutSubscription = eventBus.subscribe(EventTypes.USER_LOGGED_OUT, () => {
      console.log('⚛️ React: User logged out event received');
    });

    // Cleanup
    return () => {
      stateSubscription.unsubscribe();
      loginSubscription.unsubscribe();
      logoutSubscription.unsubscribe();
    };
  }, [dispatch]);
};

/**
 * Hook to dispatch React state to Angular
 */
export const useDispatchToAngular = () => {
  return {
    updateAuth: (authState: any) => {
      stateBridge.updateFromReact(StateKeys.AUTH, authState);
    },
    updateCart: (cart: any) => {
      stateBridge.updateFromReact(StateKeys.CART, cart);
    },
    updateNotifications: (notifications: any[]) => {
      stateBridge.updateFromReact(StateKeys.NOTIFICATIONS, notifications);
    },
  };
};
