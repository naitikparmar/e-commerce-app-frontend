interface QuantityStepperProps {
  quantity: number;
  max: number;
  disabled?: boolean;
  compact?: boolean;
  onChange: (nextQuantity: number) => void;
}

export function QuantityStepper({
  quantity,
  max,
  disabled = false,
  compact = false,
  onChange,
}: QuantityStepperProps) {
  return (
    <div className={`qty-stepper${compact ? " compact" : ""}`}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || quantity <= 0}
        onClick={() => onChange(quantity - 1)}
      >
        −
      </button>
      <span className="qty-value">{quantity}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
    </div>
  );
}
