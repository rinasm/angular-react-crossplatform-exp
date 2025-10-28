import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Notification } from '@mfe/shared';

const initialState: Notification[] = [];

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.push(action.payload);
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      return state.filter((n) => n.id !== action.payload);
    },
    setNotifications: (state, action: PayloadAction<Notification[]>) => {
      return action.payload;
    },
    clearNotifications: () => initialState,
  },
});

export const { addNotification, removeNotification, setNotifications, clearNotifications } =
  notificationsSlice.actions;
export default notificationsSlice.reducer;
