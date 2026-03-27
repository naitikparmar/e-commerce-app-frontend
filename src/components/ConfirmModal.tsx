import { hideModal } from "../store/slices/uiSlice";
import { useAppDispatch, useAppSelector } from "../store";

export function ConfirmModal() {
  const dispatch = useAppDispatch();
  const modal = useAppSelector((state) => state.ui.modal);
  if (!modal.isOpen) {
    return null;
  }

  const handleConfirm = (): void => {
    modal.onConfirm?.();
    dispatch(hideModal());
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{modal.title}</h3>
        <p>{modal.message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => dispatch(hideModal())}>
            {modal.cancelText ?? "Cancel"}
          </button>
          <button
            type="button"
            className={`btn ${modal.type === "danger" ? "btn-danger" : "btn-primary"}`}
            onClick={handleConfirm}
          >
            {modal.confirmText ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
