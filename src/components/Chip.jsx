import { Check as CheckIcon } from "lucide-react";

export function Chip({ label, selected, onClick, icon: Icon }) {
  return (
    <button
      type="button"
      className={`chip${selected ? " selected" : ""}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {Icon ? <Icon size={18} aria-hidden /> : null}
      <span>{label}</span>
      {selected && !Icon ? <CheckIcon size={16} aria-hidden /> : null}
    </button>
  );
}
