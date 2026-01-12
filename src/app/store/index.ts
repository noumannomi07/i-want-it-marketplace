"use client";

import { configureStore, combineReducers } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";
import { api } from "./services/api";
import userReducer from './services/userSlice'
import adsReducer from './services/adsSlice'

const persistConfig = {
  key: "root",
  storage,
  whitelist: ['user', 'ads'],
};

const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer, 
  user:userReducer,
  ads: adsReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(api.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
