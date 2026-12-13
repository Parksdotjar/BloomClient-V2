import { useId, useRef } from "react";

type Props = {
  label: string;
  value: string;
  min: number;
  max: number;
  onValue: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  hint?: string;
};

export function NumberField({ label, value, min, max, onValue, disabled, required, placeholder, hint }: Props) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  function step(direction: number) {
    const input = field.current;
    if (!input || input.matches(":disabled")) return;
    input.focus({ preventScroll: true });
    if (direction > 0) input.stepUp();
    else input.stepDown();
    onValue(input.value);
  }

  return <div className="number-field">
    <label htmlFor={id}>{label}</label>
    <div className="number-control">
      <input ref={field} id={id} type="number" min={min} max={max} step={1} required={required}
        disabled={disabled} placeholder={placeholder} value={value} aria-describedby={hint ? id+"-hint" : undefined}
        onChange={event => onValue(event.currentTarget.value)} />
      <div className="number-arrows">
        {[1, -1].map(direction => {
          const name = (direction > 0 ? "Increase " : "Decrease ") + label.toLowerCase();
          const atBound = value !== "" && (direction > 0 ? Number(value) >= max : Number(value) <= min);
          return <button key={direction} type="button" title={name} aria-label={name} aria-controls={id}
            disabled={disabled || atBound} onMouseDown={event => event.preventDefault()}
            onClick={() => step(direction)}><i aria-hidden="true" /></button>;
        })}
      </div>
    </div>
    {hint && <small id={id+"-hint"}>{hint}</small>}
  </div>;
}
