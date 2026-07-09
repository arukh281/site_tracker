"use client";

import type { ReactNode } from "react";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  hidden?: Record<string, string>;
  message: string;
  className?: string;
  children: ReactNode;
};

/** A form that asks for confirmation before submitting a (destructive) action. */
export function ConfirmForm({
  action,
  hidden = {},
  message,
  className,
  children,
}: Props) {
  return (
    <form
      action={action}
      className={className}
      onSubmit={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {children}
    </form>
  );
}
