import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { ModalState, ToastMessage, ToastType } from "../../types";

interface UiState {
  toasts: ToastMessage[];
  modal: ModalState;
}

const initialState: UiState = {
  toasts: [],
  modal: {
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    confirmText: "Confirm",
    cancelText: "Cancel",
    onConfirm: null,
  },
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    showToast: {
      prepare(payload: { message: string; type: ToastType }) {
        return { payload: { ...payload, id: nanoid() } };
      },
      reducer(state, action: PayloadAction<ToastMessage>) {
        state.toasts.push(action.payload);
      },
    },
    hideToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
    showModal(state, action: PayloadAction<Partial<ModalState>>) {
      state.modal = {
        ...state.modal,
        ...action.payload,
        isOpen: true,
      };
    },
    hideModal(state) {
      state.modal = {
        isOpen: false,
        type: "info",
        title: "",
        message: "",
        confirmText: "Confirm",
        cancelText: "Cancel",
        onConfirm: null,
      };
    },
  },
});

export const { showToast, hideToast, showModal, hideModal } = uiSlice.actions;
export default uiSlice.reducer;
