// src/store/store.ts
import { configureStore } from "@reduxjs/toolkit";
import itemRequestReducer from "./itemRequest/itemRequest.reducer";

export const store = configureStore({
  reducer: {
    itemRequest: itemRequestReducer,
  },
});

/*  THESE TWO EXPORTS ARE MUST */
export type RootState = ReturnType<typeof store.getState>;  //useselector..what request is user give
export type AppDispatch = typeof store.dispatch;   //update state dispatch(action)//updatestatus
