
export type CustomerStatus = "active" | "trial" | "churned";

export type Customer = {
  id: string;
  name: string;
  email: string;
  company: string;
  status: CustomerStatus;
  createdAt: string;
};

export const CUSTOMERS_STORAGE_KEY = "studio:customers:v1";

export const SEED_CUSTOMERS: Customer[] = [
  { id: "c1", name: "Sarah Parker", email: "sarah@acme.test", company: "Acme Corp", status: "active", createdAt: "2026-11-02" },
  { id: "c2", name: "Michael Brown", email: "michael@globex.test", company: "Globex", status: "trial", createdAt: "2026-11-18" },
  { id: "c3", name: "Linda Chen", email: "linda@initech.test", company: "Initech", status: "active", createdAt: "2026-10-21" },
  { id: "c4", name: "David Lee", email: "david@hooli.test", company: "Hooli", status: "churned", createdAt: "2026-09-14" },
  { id: "c5", name: "Emily White", email: "emily@umbrella.test", company: "Umbrella", status: "active", createdAt: "2026-12-01" },
  { id: "c6", name: "Jessica Wong", email: "jessica@stark.test", company: "Stark Industries", status: "trial", createdAt: "2026-12-05" },
  { id: "c7", name: "Kevin Harris", email: "kevin@wayne.test", company: "Wayne Enterprises", status: "active", createdAt: "2026-08-30" },
  { id: "c8", name: "Priya Shah", email: "priya@oscorp.test", company: "Oscorp", status: "active", createdAt: "2026-11-27" },
];

export function isCustomerStatus(value: unknown): value is CustomerStatus {
  return value === "active" || value === "trial" || value === "churned";
}

export function loadCustomers(): Customer[] {
  try {
    const raw = window.localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (!raw) return SEED_CUSTOMERS;
    const parsed = JSON.parse(raw) as Customer[];
    if (!Array.isArray(parsed)) return SEED_CUSTOMERS;
    return parsed.filter(function (c) { return c && typeof c.id === "string" && typeof c.name === "string" && typeof c.email === "string" && isCustomerStatus(c.status); });
  } catch (e) {
    return SEED_CUSTOMERS;
  }
}

export function saveCustomers(customers: Customer[]): void {
  try {
    window.localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(customers));
  } catch (e) {
    // storage full/unavailable: demo module keeps in-memory state only
  }
}

export interface CustomerFormValues {
  name: string;
  email: string;
  company: string;
  status: CustomerStatus;
}

export function validateCustomerForm(values: CustomerFormValues, existing: Customer[], editingId: string | null): Partial<Record<keyof CustomerFormValues, string>> {
  const errors: Partial<Record<keyof CustomerFormValues, string>> = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  if (values.name.length > 100) errors.name = "Name must be at most 100 characters.";
  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address.";
  else if (existing.some(function (c) { return c.email.toLowerCase() === values.email.trim().toLowerCase() && c.id !== editingId; })) errors.email = "A customer already uses this email.";
  if (!values.company.trim()) errors.company = "Company is required.";
  if (!isCustomerStatus(values.status)) errors.status = "Select a valid status.";
  return errors;
}
