import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./features/auth/authSlice"
import productsReducer from "./features/products/productsSlice"
import categoriesReducer from "./features/categories/categoriesSlice"
import colorsReducer from "./features/colors/colorsSlice"
import packsReducer from "./features/packs/packsSlice"
import contactsReducer from "./features/contacts/contactsSlice"
import ordersReducer from "./features/orders/ordersSlice"
import deliveriesReducer from "./features/deliveries/deliveriesSlice"
import deliveryDaysReducer from "./features/delivery-days/deliveryDaysSlice"
import deliveryPricesReducer from "./features/delivery-prices/deliveryPricesSlice"
import campaignsReducer from "./features/campaigns/campaignsSlice"
import promotionsReducer from "./features/promotions/promotionsSlice"
import socialMediaReducer from "./features/social-media/socialMediaSlice"
import settingsReducer from "./features/settings/settingsSlice"
import themeReducer from "./features/theme/themeSlice"
import clientServiceReducer from "./features/client-service/clientServiceSlice"
import reviewsReducer from "./features/reviews/reviewsSlice"
import dashboardReducer from "./features/dashboard/dashboardSlice"
import notificationsReducer from "./features/notifications/notificationsSlice"
import usersReducer from "./features/users/usersSlice"

import wilayasReducer from "./features/wilayas/wilayasSlice"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    categories: categoriesReducer,
    colors: colorsReducer,
    packs: packsReducer,
    contacts: contactsReducer,
    orders: ordersReducer,
    deliveries: deliveriesReducer,
    deliveryDays: deliveryDaysReducer,
    deliveryPrices: deliveryPricesReducer,
    campaigns: campaignsReducer,
    promotions: promotionsReducer,
    socialMedia: socialMediaReducer,
    settings: settingsReducer,
    theme: themeReducer,
    clientService: clientServiceReducer,
    reviews: reviewsReducer,
    dashboard: dashboardReducer,
    notifications: notificationsReducer,
    users: usersReducer,
    wilayas: wilayasReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
