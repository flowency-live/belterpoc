import { IconPrint } from "./icons";

export function PrintButton() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <button type="button" className="iw-btn" onClick={handlePrint}>
      <IconPrint size={18} />
      <span className="iw-btn__label">Print</span>
    </button>
  );
}
