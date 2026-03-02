

import {
  LOAD_REQUESTS,
  ADD_REQUEST,
  UPDATE_STATUS,

} from "./itemRequest.types";

import type { ItemRequestState } from "./itemRequest.types"

const initialState: ItemRequestState = {
  requests: [],
};

const itemRequestReducer = (
  state = initialState,
  action: any
): ItemRequestState => {
  switch (action.type) {

    /* LOAD FROM BACKEND */
    case LOAD_REQUESTS:
      return {
        requests: action.payload,
      };

    /* ADD NEW REQUEST */
    case ADD_REQUEST:
      return {
        requests: [...state.requests, action.payload],
      };

    /* UPDATE STATUS */
    case UPDATE_STATUS:
      return {
        ...state,
        requests: state.requests.map(req =>
          req._id === action.payload.id
            ? { ...req, status: action.payload.status }
            : req
        ),
      };

    default:
      return state;
  }
};

export default itemRequestReducer;
