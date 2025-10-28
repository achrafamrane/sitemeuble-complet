import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface SocialMedia {
  id: string
  platform: string
  url: string
  visible: boolean
}

interface SocialMediaState {
  items: SocialMedia[]
}

const mockSocialMedia: SocialMedia[] = [
  { id: "1", platform: "Facebook", url: "https://facebook.com/amranemeuble", visible: true },
  { id: "2", platform: "Instagram", url: "https://instagram.com/amranemeuble", visible: true },
  { id: "3", platform: "Twitter", url: "https://twitter.com/amranemeuble", visible: false },
]

const initialState: SocialMediaState = {
  items: mockSocialMedia,
}

const socialMediaSlice = createSlice({
  name: "socialMedia",
  initialState,
  reducers: {
    updateSocialMedia: (state, action: PayloadAction<SocialMedia>) => {
      const index = state.items.findIndex((s) => s.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = action.payload
      }
    },
  },
})

export const { updateSocialMedia } = socialMediaSlice.actions
export default socialMediaSlice.reducer
