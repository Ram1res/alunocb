import type { ReactNode } from "react";
import s from "./ui.module.css";

export const controlClass = s.control ?? "";

type A11y = { id: string; name: string; "aria-invalid"?: true; "aria-describedby"?: string };

/**
 * Campo de formulário com rótulo, dica e erro ligados por id.
 * O controle é passado como função para receber os atributos de acessibilidade.
 */
export function Field({
  name,
  label,
  hint,
  error,
  optional,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: (a11y: A11y & { className: string }) => ReactNode;
}) {
  const id = `f-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={s.field}>
      <label className={s.label} htmlFor={id}>
        {label}
        {optional && <span className={s.optional}> (opcional)</span>}
      </label>
      {children({ id, name, className: controlClass, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && <p className={s.hint} id={`${id}-hint`}>{hint}</p>}
      {error && <p className={s.error} id={`${id}-error`}>{error}</p>}
    </div>
  );
}

/** Caixa de seleção com texto longo (consentimento, preferências). */
export function Check({ name, children, error, defaultChecked, required }: { name: string; children: ReactNode; error?: string; defaultChecked?: boolean; required?: boolean }) {
  const id = `f-${name}`;
  return (
    <div className={s.field}>
      <label className={s.check} htmlFor={id}>
        <input
          id={id}
          name={name}
          type="checkbox"
          defaultChecked={defaultChecked}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span>{children}</span>
      </label>
      {error && <p className={s.error} id={`${id}-error`}>{error}</p>}
    </div>
  );
}
