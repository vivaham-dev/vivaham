import { createSlice } from '@reduxjs/toolkit';

const cartFromStorage = localStorage.getItem('vivahamCart')
  ? JSON.parse(localStorage.getItem('vivahamCart'))
  : [];

const initialState = {
  items: cartFromStorage,
};

const saveCart = (items) => {
  localStorage.setItem('vivahamCart', JSON.stringify(items));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const newItem = action.payload;
      // Replace if same product already exists in cart, otherwise push
      const existingIndex = state.items.findIndex(
        (item) => item.productId === newItem.productId
      );

      if (existingIndex >= 0) {
        state.items[existingIndex] = newItem;
      } else {
        state.items.push(newItem);
      }
      saveCart(state.items);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload
      );
      saveCart(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('vivahamCart');
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;