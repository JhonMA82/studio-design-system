
import type { ColumnDef } from "@tanstack/react-table";
import type { PatternsTableFeatures } from "@/studio-patterns/index";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Customer } from "./customers-data";

export interface CustomersColumnsHandlers {
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export function getCustomersColumns(handlers: CustomersColumnsHandlers): ColumnDef<PatternsTableFeatures, Customer>[] {
  return [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "company", header: "Company" },
    {
      accessorKey: "status",
      header: "Status",
      cell: function ({ row }) {
        if (row.original.status === "active") return <Badge>Active</Badge>;
        if (row.original.status === "trial") return <Badge variant="secondary">Trial</Badge>;
        return <Badge variant="outline" className="border-[var(--destructive)]/50 bg-[var(--destructive)]/10 text-foreground">Churned</Badge>;
      },
    },
    { accessorKey: "createdAt", header: "Created" },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: function ({ row }) {
        const c = row.original;
        return (
          <div className="flex justify-end gap-1">
            <Button type="button" size="sm" variant="ghost" aria-label={"View " + c.name} onClick={function () { handlers.onView(c); }}>View</Button>
            <Button type="button" size="sm" variant="ghost" aria-label={"Edit " + c.name} onClick={function () { handlers.onEdit(c); }}>Edit</Button>
            <Button type="button" size="sm" variant="ghost" aria-label={"Delete " + c.name} onClick={function () { handlers.onDelete(c); }}>Delete</Button>
          </div>
        );
      },
    },
  ];
}
