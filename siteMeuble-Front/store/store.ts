import { configureStore, type Middleware } from "@reduxjs/toolkit"
import productsReducer from "./slices/productsSlice"
import categoriesReducer from "./slices/categoriesSlice"
import promotionsReducer from "./slices/promotionsSlice"
import packsReducer from "./slices/packsSlice"
import cartReducer from "./slices/cartSlice"
import ordersReducer from "./slices/ordersSlice"
import wilayasReducer from "./slices/wilayasSlice"
import reviewsReducer from "./slices/reviewsSlice"
import { trackAddToCart } from "@/lib/pixel"

const pixelMiddleware: Middleware = () => (next) => (action: any) => {
  const result = next(action)

  if (action?.type === "cart/addToCart" && action?.payload) {
    try {
      const { product, pack, quantity = 1 } = action.payload
      if (product?.id) {
        trackAddToCart({
          id: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          quantity,
          adFacebookPixelId: product.facebookPixelId,
          adTiktokPixelId: product.tiktokPixelId,
        })
      } else if (pack?.id) {
        trackAddToCart({
          id: pack.id,
          name: pack.name,
          category: "Pack",
          price: pack.packPrice,
          quantity,
          adFacebookPixelId: pack.facebookPixelId,
          adTiktokPixelId: pack.tiktokPixelId,
        })
      }
    } catch (error) {
      console.warn("Failed to track AddToCart in pixel middleware:", error)
    }
  }

  return result
}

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
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(pixelMiddleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
