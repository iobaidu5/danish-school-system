"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { SaveIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { TextareaField, TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FieldGroup } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { updateSchoolProfile } from "@/features/settings/actions"
import type { SchoolSettings } from "@/features/settings/queries"
import {
  schoolProfileSchema,
  type SchoolProfileInput,
  type SchoolProfileValues,
} from "@/features/settings/schema"

function toFormValues(s: SchoolSettings): SchoolProfileInput {
  return {
    name: s.name,
    short_name: s.short_name,
    motto: s.motto ?? "",
    address: s.address,
    city: s.city,
    province: s.province,
    phone_1: s.phones[0] ?? "",
    phone_2: s.phones[1] ?? "",
    email: s.email ?? "",
    owner_name: s.owner_name ?? "",
    owner_phone: s.owner_phone ?? "",
    low_attendance_threshold: Number(s.low_attendance_threshold),
    fee_due_day: s.fee_due_day,
    receipt_prefix: s.receipt_prefix,
  }
}

export function SchoolProfileForm({
  settings,
  canEdit,
}: {
  settings: SchoolSettings
  canEdit: boolean
}) {
  const form = useForm<SchoolProfileInput, unknown, SchoolProfileValues>({
    resolver: zodResolver(schoolProfileSchema),
    defaultValues: toFormValues(settings),
  })
  const { control, formState } = form
  const disabled = !canEdit || formState.isSubmitting

  async function onSubmit(values: SchoolProfileValues) {
    const result = await updateSchoolProfile(values)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("School profile saved")
    form.reset(values)
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <Card>
        <CardHeader className="border-b">
          <CardTitle>School details</CardTitle>
          <CardDescription>
            Printed at the top of receipts, payslips, DMCs and reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid gap-5 sm:grid-cols-6">
            <TextField
              control={control}
              name="name"
              label="School name"
              required
              disabled={disabled}
              className="sm:col-span-4"
            />
            <TextField
              control={control}
              name="short_name"
              label="Short name"
              required
              disabled={disabled}
              className="sm:col-span-2"
            />
            <TextField
              control={control}
              name="motto"
              label="Motto"
              disabled={disabled}
              className="sm:col-span-6"
            />
            <TextareaField
              control={control}
              name="address"
              label="Address"
              required
              rows={2}
              disabled={disabled}
              className="sm:col-span-6"
            />
            <TextField
              control={control}
              name="city"
              label="City"
              required
              disabled={disabled}
              className="sm:col-span-3"
            />
            <TextField
              control={control}
              name="province"
              label="Province"
              required
              disabled={disabled}
              className="sm:col-span-3"
            />
            <TextField
              control={control}
              name="phone_1"
              label="Phone"
              type="tel"
              required
              placeholder="0300-1234567"
              disabled={disabled}
              className="sm:col-span-2"
            />
            <TextField
              control={control}
              name="phone_2"
              label="Second phone"
              type="tel"
              placeholder="0300-1234567"
              disabled={disabled}
              className="sm:col-span-2"
            />
            <TextField
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="office@school.pk"
              disabled={disabled}
              className="sm:col-span-2"
            />
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Owner</CardTitle>
          <CardDescription>For reference on reports. Not shown to parents.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            <TextField control={control} name="owner_name" label="Owner name" disabled={disabled} />
            <TextField
              control={control}
              name="owner_phone"
              label="Owner phone"
              type="tel"
              disabled={disabled}
            />
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>System defaults</CardTitle>
          <CardDescription>Used by attendance and fee modules.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid gap-5 sm:grid-cols-3">
            <TextField
              control={control}
              name="low_attendance_threshold"
              label="Low attendance below (%)"
              type="number"
              required
              description="Students under this are flagged."
              disabled={disabled}
            />
            <TextField
              control={control}
              name="fee_due_day"
              label="Fee due day"
              type="number"
              required
              description="Day of the month fees are due (1–28)."
              disabled={disabled}
            />
            <TextField
              control={control}
              name="receipt_prefix"
              label="Receipt number prefix"
              required
              description="e.g. DSS- gives DSS-000123."
              disabled={disabled}
            />
          </FieldGroup>
        </CardContent>
        {canEdit && (
          <CardFooter className="justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!formState.isDirty || formState.isSubmitting}
              onClick={() => form.reset()}
            >
              Discard changes
            </Button>
            <Button type="submit" disabled={!formState.isDirty || formState.isSubmitting}>
              {formState.isSubmitting ? <Spinner /> : <SaveIcon data-icon="inline-start" />}
              Save profile
            </Button>
          </CardFooter>
        )}
      </Card>
    </form>
  )
}
