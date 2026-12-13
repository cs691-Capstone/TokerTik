import { useEffect, useRef } from "react";
import Icon from "./Icon.jsx";

export default function Modal({ open, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  function handleBackdropClick(e) {
    if (e.target === ref.current) ref.current.close();
  }

  return (
    <dialog ref={ref} aria-labelledby="modal-title" onClick={handleBackdropClick}>
      <button className="close" aria-label="Close dialog" onClick={() => ref.current.close()}>
        <Icon name="close" />
      </button>
      <div id="modal-content">{children}</div>
    </dialog>
  );
}
