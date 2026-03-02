
import axios from "axios";

import {
  ADD_REQUEST,
  LOAD_REQUESTS,
} from "./itemRequest.types";

import type { ItemRequest } from "./itemRequest.types"


const API = "http://localhost:5000/api/requests";


export const loadRequests = () => async (dispatch: any) => {
  const res = await axios.get(API);

  dispatch({
    type: LOAD_REQUESTS,
    payload: res.data,
  });
};


export const addRequest = (req: ItemRequest) => async (dispatch: any) => {
  const res = await axios.post(API, req);

  dispatch({
    type: ADD_REQUEST,
    payload: res.data,
  });
};


export const updateStatus = (
  id: string,
  status: "Accepted" | "Rejected"
) => async (dispatch: any) => {
  await axios.put(`${API}/${id}`, { status });

  dispatch(loadRequests());  
  window.location.reload();  
};
