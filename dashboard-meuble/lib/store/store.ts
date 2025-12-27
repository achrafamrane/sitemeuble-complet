import { configureStore } from "@reduxjs/toolkit";
import deliveryPricesReducer from "../features/delivery-prices/deliveryPricesSlice";
import productsReducer from "../features/products/productsSlice";
import packsReducer from "../features/packs/packsSlice";
import ordersReducer from "../features/orders/ordersSlice";
import authReducer from "../features/auth/authSlice";
import usersReducer from "../features/users/usersSlice";

export const store = configureStore({
  reducer: {
    deliveryPrices: deliveryPricesReducer,
    products: productsReducer,
    packs: packsReducer,
    orders: ordersReducer,
    auth: authReducer,
    users: usersReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;