"use server";

import { redirect } from "next/navigation";
import { panelPath, signIn, signOut } from "@/lib/admin-auth";

export type SignInState = { error: string };

export async function signInAction(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const attempt = formData.get("password");
  const result = await signIn(typeof attempt === "string" ? attempt : "");
  if (result === "locked") return { error: "Too many wrong passwords. Wait ten minutes, then try again." };
  if (result === "unavailable") return { error: "The admin panel has no password set, so nobody can sign in yet." };
  if (result === "wrong") return { error: "That is not the password." };
  redirect(panelPath(formData.get("to")));
}

export async function signOutAction() {
  await signOut();
  redirect("/admin/sign-in");
}
