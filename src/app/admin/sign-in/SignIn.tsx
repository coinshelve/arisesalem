"use client";

import { useActionState, useState } from "react";
import { signInAction, type SignInState } from "../_actions/session";

const start: SignInState = { error: "" };

/** One box: the office password. The right one leads to the page that was asked for. */
export function SignIn({ to }: { to: string }) {
  const [state, action, pending] = useActionState(signInAction, start);
  const [shown, setShown] = useState(false);

  return (
    <form action={action} className="form">
      <input type="hidden" name="to" value={to} />
      <div className="field">
        <label htmlFor="admin-password">Office password</label>
        <input
          id="admin-password"
          name="password"
          type={shown ? "text" : "password"}
          className="input"
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "admin-password-error" : undefined}
        />
        {state.error && (
          <p className="error" id="admin-password-error" role="alert">
            {state.error}
          </p>
        )}
        <label className="choice">
          <input type="checkbox" checked={shown} onChange={(event) => setShown(event.target.checked)} />
          <span>Show the password</span>
        </label>
      </div>
      <button type="submit" className="btn btn-blue" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
