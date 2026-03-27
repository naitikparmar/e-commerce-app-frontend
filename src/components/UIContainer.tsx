import { Toast } from "./Toast";
import { ConfirmModal } from "./ConfirmModal";
import { useAppSelector } from "../store";

export function UIContainer() {
  const toasts = useAppSelector((state) => state.ui.toasts);

  return (
    <>
      <div className="toast-container">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} />
        ))}
      </div>
      <ConfirmModal />
    </>
  );
}
