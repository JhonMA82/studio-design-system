import { createFileRoute } from "@tanstack/react-router";
import { CustomersPage } from "./-components/customers-page";

export const Route = createFileRoute("/(main)/dashboard/customers")({ component: Page });

function Page() {
  return <CustomersPage />;
}
