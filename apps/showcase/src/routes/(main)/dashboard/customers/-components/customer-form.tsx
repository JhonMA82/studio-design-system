
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { FormField, ResourceForm } from "@/studio-patterns/index";
import { validateCustomerForm, type Customer, type CustomerFormValues } from "./customers-data";

export interface CustomerFormProps {
  initial?: Customer | null;
  existing: Customer[];
  onValid: (values: CustomerFormValues) => void;
  onCancel: () => void;
}

export function CustomerForm(props: CustomerFormProps) {
  const [values, setValues] = useState<CustomerFormValues>({
    name: props.initial ? props.initial.name : "",
    email: props.initial ? props.initial.email : "",
    company: props.initial ? props.initial.company : "",
    status: props.initial ? props.initial.status : "active",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerFormValues, string>>>({});

  function set(field: keyof CustomerFormValues, value: string) {
    setValues(function (prev) {
      const next = { ...prev };
      next[field] = value as never;
      return next;
    });
  }

  const summary = Object.keys(errors).map(function (k) { return errors[k as keyof CustomerFormValues] || ""; }).filter(Boolean);

  return (
    <ResourceForm
      submitLabel={props.initial ? "Save changes" : "Create customer"}
      loading={false}
      errors={summary.length > 0 ? summary : undefined}
      onCancel={props.onCancel}
      onSubmit={function () {
        const found = validateCustomerForm(values, props.existing, props.initial ? props.initial.id : null);
        setErrors(found);
        if (Object.keys(found).length === 0) props.onValid(values);
      }}
    >
      <FormField id="customer-name" label="Name" required error={errors.name}>
        <Input id="customer-name" data-testid="customer-name-input" value={values.name} onChange={function (e) { set("name", e.target.value); }} placeholder="Jane Cooper" />
      </FormField>
      <FormField id="customer-email" label="Email" required error={errors.email}>
        <Input id="customer-email" data-testid="customer-email-input" type="email" value={values.email} onChange={function (e) { set("email", e.target.value); }} placeholder="jane@company.test" />
      </FormField>
      <FormField id="customer-company" label="Company" required error={errors.company}>
        <Input id="customer-company" data-testid="customer-company-input" value={values.company} onChange={function (e) { set("company", e.target.value); }} placeholder="Acme Corp" />
      </FormField>
      <FormField id="customer-status" label="Status" required error={errors.status}>
        <NativeSelect id="customer-status" data-testid="customer-status-select" value={values.status} onChange={function (e) { set("status", e.target.value); }}>
          <NativeSelectOption value="active">Active</NativeSelectOption>
          <NativeSelectOption value="trial">Trial</NativeSelectOption>
          <NativeSelectOption value="churned">Churned</NativeSelectOption>
        </NativeSelect>
      </FormField>
    </ResourceForm>
  );
}
