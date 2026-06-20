import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, id, ...props }, ref) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="label-text">
          {label}
        </label>
      )}
      <input ref={ref} id={id} className="input-field" {...props} />
    </div>
  );
});
