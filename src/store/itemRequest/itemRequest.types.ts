// src/store/itemRequest/itemRequest.types.ts

export interface ItemRequest {
  _id?: string;
  id?: string;
  name: string;
  qty: number;
  expectedDate: string;
  status: "Pending" | "Accepted" | "Rejected";
}

export interface ItemRequestState {
  requests: ItemRequest[];
}


export interface InventoryItem {
  _id: string;
  name: string;
  stock: number;
  purchased: number;
  sold: number;
}

export interface InventoryState {
  items: InventoryItem[];
}

/* ACTION TYPES */
export const LOAD_REQUESTS = "LOAD_REQUESTS";
export const ADD_REQUEST = "ADD_REQUEST";
export const UPDATE_STATUS = "UPDATE_STATUS";
