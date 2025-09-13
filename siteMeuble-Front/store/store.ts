import { configureStore } from "@reduxjs/toolkit"
import productsReducer from "./slices/productsSlice"
import categoriesReducer from "./slices/categoriesSlice"
import promotionsReducer from "./slices/promotionsSlice"
import packsReducer from "./slices/packsSlice"
import cartReducer from "./slices/cartSlice"
import ordersReducer from "./slices/ordersSlice"
import wilayasReducer from "./slices/wilayasSlice"
import reviewsReducer from "./slices/reviewsSlice"

export const store = configureStore({
  reducer: {
    products: productsReducer,
    categories: categoriesReducer,
    promotions: promotionsReducer,
    packs: packsReducer,
    cart: cartReducer,
    orders: ordersReducer,
    wilayas: wilayasReducer,
    reviews: reviewsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
