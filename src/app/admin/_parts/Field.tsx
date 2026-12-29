import { useId, type InputHTMLAttributes, type ReactNode } from "react";

type Shared = {
  label: ReactNode;
  /** One line under the box, when the label cannot say it all */
  hint?: ReactNode;
  /** What is wrong, in the words the check gives */
  error?: string;
  optional?: boolean;
  className?: string;
};

function Frame({ id, label, hint, error, optional, className = "", children }: Shared & { id: string; children: ReactNode }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="field-optional"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p className="error" id={`${id}-error`}>
          {error}
        </p>
      )}
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
}

const said = (id: string, { error, hint }: Shared) => [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;

/** A labelled box to type in. With `rows`, a taller one for several lines. */
export function TextField({
  label,
  hint,
  error,
  optional,
  className,
  value,
  onChange,
  rows,
  ...rest
}: Shared & { value: string; onChange: (value: string) => void; rows?: number } & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "className">) {
  const id = useId();
  const shared = { label, hint, error, optional, className };
  const box = {
    id,
    className: "input",
    value,
    placeholder: rest.placeholder,
    maxLength: rest.maxLength,
    disabled: rest.disabled,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": said(id, shared),
  } as const;
  return (
    <Frame id={id} {...shared}>
      {rows ? (
        <textarea {...box} rows={rows} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input type="text" {...rest} {...box} onChange={(event) => onChange(event.target.value)} />
      )}
    </Frame>
  );
}

/** A labelled list to choose from. */
export function SelectField({
  label,
  hint,
  error,
  optional,
  className,
  value,
  onChange,
  disabled,
  children,
}: Shared & { value: string; onChange: (value: string) => void; disabled?: boolean; children: ReactNode }) {
  const id = useId();
  const shared = { label, hint, error, optional, className };
  return (
    <Frame id={id} {...shared}>
      <select
        id={id}
        className="input"
        value={value}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={said(id, shared)}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </Frame>
  );
}

/** One of a few short answers, all of them in sight. */
export function Picks({ legend, options, value, onChange }: { legend: string; options: Array<{ value: string; label: string }>; value: string | null; onChange: (value: string) => void }) {
  const name = useId();
  return (
    <fieldset className="picks">
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.value} className="pick">
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
