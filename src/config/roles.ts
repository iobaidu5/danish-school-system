/** Office roles (PLAN.md §1). Stored in public.profiles.role from M1. */
export type Role = "owner" | "principal" | "accountant" | "admin_staff"

export const roleLabels: Record<Role, string> = {
  owner: "Owner",
  principal: "Principal",
  accountant: "Accountant",
  admin_staff: "Admin staff",
}
