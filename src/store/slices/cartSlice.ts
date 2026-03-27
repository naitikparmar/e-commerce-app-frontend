import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import type { CartItem } from "../../types";
import type { RootState } from "../index";

interface CartState {
  items: CartItem[];
  loading: boolean;
}

const initialState: CartState = {
  items: [],
  loading: false,
};

function normalizeCartItems(raw: unknown[]): CartItem[] {
  return raw.map((row) => {
    const item = row as { productId: unknown; quantity: number; unitPriceSnapshot: number };
    return {
      productId: String(item.productId),
      quantity: item.quantity,
      unitPriceSnapshot: item.unitPriceSnapshot,
    };
  });
}

export const fetchCart = createAsyncThunk("cart/fetch", async () => {
  const response = await api.get("/api/cart");
  return normalizeCartItems((response.data?.items ?? []) as unknown[]);
});

export const addToCart = createAsyncThunk("cart/add", async (payload: { productId: string; quantity: number }) => {
  await api.post("/api/cart/items", payload);
  const response = await api.get("/api/cart");
  return normalizeCartItems((response.data?.items ?? []) as unknown[]);
});

export const removeFromCart = createAsyncThunk("cart/remove", async (productId: string) => {
  await api.delete(`/api/cart/items/${productId}`);
  const response = await api.get("/api/cart");
  return normalizeCartItems((response.data?.items ?? []) as unknown[]);
});

export const updateCartQuantity = createAsyncThunk(
  "cart/updateQuantity",
  async ({ productId, quantity }: { productId: string; quantity: number }) => {
    if (quantity <= 0) {
      await api.delete(`/api/cart/items/${productId}`);
    } else {
      await api.put(`/api/cart/items/${productId}`, { quantity });
    }
    const response = await api.get("/api/cart");
    return normalizeCartItems((response.data?.items ?? []) as unknown[]);
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCartState(state) {
      state.items = [];
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const { clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
