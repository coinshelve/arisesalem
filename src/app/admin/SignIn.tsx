"use client";

import { useActionState } from "react";
import { signInAction, type SignInState } from "./actions";

const start: SignInState = { error: "" };

/** One box: the admin password. A right password sets the sign-in cookie and the panel replaces this form. */
export function SignIn() {
  const [state, action, pending] = useActionState(signInAction, start);

  return (
    <form action={action} className="form admin-signin">
      <div className="field">
        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          className="input"
          autoComplete="current-password"
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "admin-password-error" : undefined}
        />
        {state.error && (
          <p className="error" id="admin-password-error" role="alert">
            {state.error}
          </p>
        )}
      </div>
      <div>
        <button type="submit" className="btn btn-blue" disabled={pending}>
          {pending ? "Signing in" : "Sign in"}
        </button>
      </div>
    </form>
  );
}
