import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice.ts';
import opportunityReducer from './slices/opportunitySlice.ts';
import quoteReducer from './slices/quoteSlice.ts';
import contactReducer from './slices/contactSlice.ts';
import accessGroup from './slices/accessGroupSlice.ts';

export const store = configureStore({
  reducer: {
    user: userReducer,
    accessGroup: accessGroup,
    opportunity: opportunityReducer,
    quote: quoteReducer,
    contact: contactReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
