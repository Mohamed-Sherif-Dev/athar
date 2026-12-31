import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AppRole =
  | "customer"
  | "support"
  | "content_editor"
  | "inventory_manager"
  | "order_manager"
  | "admin"
  | "super_admin";

const STAFF_ROLES: readonly AppRole[] = [
  "support",
  "content_editor",
  "inventory_manager",
  "order_manager",
  "admin",
  "super_admin",
];

export interface StaffSession {
  readonly userId: string;
  readonly email: string;
  readonly roles: readonly AppRole[];
}

export async function getCurrentStaffSession(): Promise<StaffSession | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = (roleRows ?? []).map((row) => row.role as AppRole);
  const isStaff = roles.some((role) => STAFF_ROLES.includes(role));

  if (!isStaff) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    roles,
  };
}

export async function requireStaff(): Promise<StaffSession> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?next=/admin");
  }

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = (roleRows ?? []).map((row) => row.role as AppRole);
  const isStaff = roles.some((role) => STAFF_ROLES.includes(role));

  if (!isStaff) {
    redirect("/?error=unauthorized");
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    roles,
  };
}