
"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  ConfirmDialog,
  DataTable,
  InlineAlert,
  NotificationCenter,
  PageContainer,
  PageHeader,
  PermissionGate,
  showToast,
  type NotificationItemData,
} from "@/studio-patterns/index";
import { CustomerForm } from "./customer-form";
import { getCustomersColumns } from "./customers-columns";
import { loadCustomers, saveCustomers, SEED_CUSTOMERS, type Customer, type CustomerFormValues } from "./customers-data";

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(SEED_CUSTOMERS);
  const [loaded, setLoaded] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [detail, setDetail] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);
  const [notifications, setNotifications] = useState<NotificationItemData[]>([
    { id: "cn1", title: "Demo dataset loaded", description: "Customers are stored locally in this browser.", read: false },
  ]);

  useEffect(function () {
    setCustomers(loadCustomers());
    setLoaded(true);
  }, []);

  useEffect(function () {
    if (loaded) saveCustomers(customers);
  }, [customers, loaded]);

  const columns = useMemo(function () {
    return getCustomersColumns({
      onView: function (c) { setDetail(c); },
      onEdit: function (c) { setEditing(c); setFormOpen(true); },
      onDelete: function (c) { setDeleting(c); },
    });
  }, []);

  function handleValid(values: CustomerFormValues) {
    if (editing) {
      setCustomers(customers.map(function (c) { return c.id === editing.id ? { ...c, ...values } : c; }));
      showToast("success", "Customer updated", values.name);
    } else {
      const created: Customer = { id: "c-" + Date.now(), ...values, createdAt: new Date().toISOString().slice(0, 10) };
      setCustomers(customers.concat([created]));
      showToast("success", "Customer created", values.name);
    }
    setFormOpen(false);
    setEditing(null);
  }

  function handleDelete() {
    if (!deleting) return;
    setCustomers(customers.filter(function (c) { return c.id !== deleting.id; }));
    showToast("success", "Customer deleted", deleting.name);
    setDeleting(null);
  }

  return (
    <PageContainer>
      <PageHeader
        title="Customers"
        description="Reference CRUD module built with studio patterns (DataTable, ResourceForm, ConfirmDialog)."
        actions={
          <>
            <NotificationCenter
              notifications={notifications}
              onMarkRead={function (id) { setNotifications(notifications.map(function (n) { return n.id === id ? { ...n, read: true } : n; })); }}
              onMarkAllRead={function () { setNotifications(notifications.map(function (n) { return { ...n, read: true }; })); }}
            />
            <PermissionGate permissions={["customers.create"]} userPermissions={["customers.create"]}>
              <Button type="button" data-testid="btn-new-customer" onClick={function () { setEditing(null); setFormOpen(true); }}>
                <Plus className="size-4" aria-hidden="true" /> New customer
              </Button>
            </PermissionGate>
          </>
        }
      />
      <Alert data-testid="demo-banner">
        <AlertTitle>Datos demostrativos</AlertTitle>
        <AlertDescription>En esta plantilla no hay backend de dominio: los cambios se guardan solo en este navegador (localStorage). En Laravel Go/Rust el mismo módulo usa base de datos real.</AlertDescription>
      </Alert>
      <DataTable
        columns={columns}
        data={customers}
        enableSelection
        exportFileName="customers.csv"
        searchPlaceholder="Search customers..."
        bulkActions={function (rows) {
          return (
            <Button type="button" size="sm" variant="destructive" onClick={function () {
              setCustomers(customers.filter(function (c) { return !rows.some(function (r) { return r.id === c.id; }); }));
              showToast("success", "Deleted " + rows.length + " customer(s)");
            }}>
              Delete selected
            </Button>
          );
        }}
      />
      <InlineAlert variant="info" description="Tip: use row actions View / Edit / Delete. Creates and edits validate name, email (unique) and company." />

      <Dialog open={formOpen} onOpenChange={function (open) { setFormOpen(open); if (!open) setEditing(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit customer" : "New customer"}</DialogTitle>
            <DialogDescription>{editing ? "Update the customer record." : "Create a new customer record."}</DialogDescription>
          </DialogHeader>
          <CustomerForm
            key={editing ? editing.id : "new"}
            initial={editing}
            existing={customers}
            onValid={handleValid}
            onCancel={function () { setFormOpen(false); setEditing(null); }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={detail !== null} onOpenChange={function (open) { if (!open) setDetail(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detail ? detail.name : "Customer detail"}</DialogTitle>
            <DialogDescription>Record detail</DialogDescription>
          </DialogHeader>
          {detail ? (
            <div className="flex flex-col gap-3" data-testid="customer-detail">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-sm">Status</span>
                {detail.status === "active" ? <Badge>Active</Badge> : detail.status === "trial" ? <Badge variant="secondary">Trial</Badge> : <Badge variant="destructive">Churned</Badge>}
              </div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground text-sm">Email</span><span>{detail.email}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground text-sm">Company</span><span>{detail.company}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground text-sm">Created</span><span>{detail.createdAt}</span></div>
              <div className="flex justify-end">
                <Button type="button" variant="outline" onClick={function () { setEditing(detail); setDetail(null); setFormOpen(true); }}>Edit customer</Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={function (open) { if (!open) setDeleting(null); }}
        title="Delete customer?"
        description={deleting ? ("This permanently deletes " + deleting.name + " (" + deleting.email + ").") : ""}
        confirmLabel="Delete customer"
        destructive
        onConfirm={handleDelete}
      />
    </PageContainer>
  );
}
