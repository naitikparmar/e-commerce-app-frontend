import { useEffect } from "react";
import { hideToast } from "../store/slices/uiSlice";
import { useAppDispatch } from "../store";
import type { ToastMessage } from "../types";

export function Toast({ toast }: { toast: ToastMessage }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timeout = setTimeout(() => {
      dispatch(hideToast(toast.id));
    }, 3500);
    return () => clearTimeout(timeout);
  }, [dispatch, toast.id]);

  return (
    <div className={`toast toast-${toast.type}`}>
      <p>{toast.message}</p>
      <button type="button" className="toast-close" onClick={() => dispatch(hideToast(toast.id))}>
        x
      </button>
    </div>
  );
}
