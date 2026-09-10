"use client";

import {
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
} from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "tertiary";
  loading?: boolean;
  loadingLabel?: string;
};

/** Actions use buttons; navigation keeps native links and the same CSS tokens. */
export function Button({
  variant = "primary",
  loading = false,
  loadingLabel = "Working…",
  disabled,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${variant === "tertiary" ? "text-button" : `button ${variant}`} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <>
          <span className="progress-indicator" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

/** Persistent labels and associated feedback for future portfolio forms. */
export function Field({
  label,
  hint,
  error,
  id,
  className = "",
  ...props
}: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [
    props["aria-describedby"],
    hint && hintId,
    error && errorId,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="field">
      <label htmlFor={inputId}>
        {label}
        {props.required && <span> (required)</span>}
      </label>
      <input
        {...props}
        id={inputId}
        className={`field-input ${className}`}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : props["aria-invalid"]}
      />
      {hint && (
        <p className="field-hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-error" id={errorId}>
          <span aria-hidden="true">! </span>
          {error}
        </p>
      )}
    </div>
  );
}
