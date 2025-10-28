import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Cart } from '@mfe/shared';

const initialState: Cart = {
  items: [],
  total: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action: PayloadAction<Cart>) => {
      return action.payload;
    },
    clearCart: () => initialState,
  },
});

export const { setCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
