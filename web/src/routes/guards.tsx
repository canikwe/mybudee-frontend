"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isEmpty } from "lodash";
import { useAppSelector } from "../redux/hooks";

export enum Paths {
  CALENDAR = "/calendar",
  EDIT_PROFILE = "/profile/edit",
  FRIENDS = "/friends",
  HOME = "/home",
  LOGIN = "/login",
  NEW_CONTACT = "/contacts/new",
  ROOT = "/",
  SIGN_UP = "/signup",
  STATUS = "/status",
}

// Stands in for react-router's <Redirect>: replaces the current history entry.
export function Redirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return null;
}

// A logged-in page: a logged-out visitor is sent to the login page.
export function RequireUser({ children }: { children: React.ReactNode }) {
  const user = useAppSelector((state) => state.user);
  return isEmpty(user) ? <Redirect to={Paths.LOGIN} /> : <>{children}</>;
}

// A logged-out page, such as login: a logged-in user is sent to the dashboard.
export function GuestOnly({ children }: { children: React.ReactNode }) {
  const user = useAppSelector((state) => state.user);
  return isEmpty(user) ? <>{children}</> : <Redirect to={Paths.ROOT} />;
}
