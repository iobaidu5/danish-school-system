"use client"

import { CalendarIcon } from "lucide-react"
import { useState } from "react"
import {
  Controller,
  type Control,
  type ControllerFieldState,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { formatDate, maskCNIC } from "@/lib/format"
import { cn } from "@/lib/utils"

/*
 * react-hook-form fields with label, help text and error in the shared layout.
 * Usage: <TextField control={form.control} name="name" label="Name" required />
 */

type BaseProps<T extends FieldValues> = {
  control: Control<T>
  name: FieldPath<T>
  label: string
  description?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

function FieldShell({
  id,
  label,
  description,
  required,
  fieldState,
  className,
  children,
}: {
  id: string
  label: string
  description?: string
  required?: boolean
  fieldState: ControllerFieldState
  className?: string
  children: React.ReactNode
}) {
  return (
    <Field data-invalid={fieldState.invalid} className={className}>
      <FieldLabel htmlFor={id} className="font-semibold">
        {label}
        {required && <span className="text-destructive">*</span>}
      </FieldLabel>
      {children}
      {description && !fieldState.invalid && <FieldDescription>{description}</FieldDescription>}
      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
    </Field>
  )
}

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  type = "text",
  placeholder,
  autoComplete,
}: BaseProps<T> & {
  type?: "text" | "email" | "tel" | "number" | "url"
  placeholder?: string
  autoComplete?: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldShell
          id={name}
          label={label}
          description={description}
          required={required}
          fieldState={fieldState}
          className={className}
        >
          <Input
            {...field}
            value={field.value ?? ""}
            id={name}
            type={type}
            placeholder={placeholder}
            autoComplete={autoComplete}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
        </FieldShell>
      )}
    />
  )
}

export function TextareaField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  placeholder,
  rows = 3,
}: BaseProps<T> & { placeholder?: string; rows?: number }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldShell
          id={name}
          label={label}
          description={description}
          required={required}
          fieldState={fieldState}
          className={className}
        >
          <Textarea
            {...field}
            value={field.value ?? ""}
            id={name}
            rows={rows}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
        </FieldShell>
      )}
    />
  )
}

export type SelectOption = { value: string; label: string }

export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  options,
  placeholder = "Select…",
}: BaseProps<T> & { options: SelectOption[]; placeholder?: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldShell
          id={name}
          label={label}
          description={description}
          required={required}
          fieldState={fieldState}
          className={className}
        >
          <Select
            items={options}
            value={field.value ?? null}
            onValueChange={(value) => field.onChange(value)}
            disabled={disabled}
          >
            <SelectTrigger
              id={name}
              className="w-full"
              aria-invalid={fieldState.invalid}
              onBlur={field.onBlur}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldShell>
      )}
    />
  )
}

// The calendar hands back local midnight of the picked day; keep that calendar day as-is.
function calendarDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Date stored as `yyyy-MM-dd`, shown as `dd/MM/yyyy`. */
export function DateField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
}: BaseProps<T>) {
  const [open, setOpen] = useState(false)

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const value: string | null = field.value || null
        const selected = value ? new Date(`${value}T00:00:00`) : undefined
        return (
          <FieldShell
            id={name}
            label={label}
            description={description}
            required={required}
            fieldState={fieldState}
            className={className}
          >
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                render={
                  <Button
                    id={name}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    aria-invalid={fieldState.invalid}
                    className={cn(
                      "w-full justify-start font-normal",
                      !value && "text-muted-foreground"
                    )}
                  />
                }
              >
                <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
                {value ? formatDate(value) : "dd/mm/yyyy"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  captionLayout="dropdown"
                  selected={selected}
                  defaultMonth={selected}
                  weekStartsOn={1}
                  onSelect={(date) => {
                    field.onChange(date ? calendarDay(date) : "")
                    field.onBlur()
                    setOpen(false)
                  }}
                />
              </PopoverContent>
            </Popover>
          </FieldShell>
        )
      }}
    />
  )
}

/** Whole rupees, with an `Rs` prefix. The form value is a number (or empty string while typing). */
export function MoneyField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  placeholder = "0",
}: BaseProps<T> & { placeholder?: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldShell
          id={name}
          label={label}
          description={description}
          required={required}
          fieldState={fieldState}
          className={className}
        >
          <InputGroup>
            <InputGroupAddon className="font-semibold text-muted-foreground">Rs</InputGroupAddon>
            <InputGroupInput
              id={name}
              inputMode="numeric"
              className="tabular-nums"
              placeholder={placeholder}
              disabled={disabled}
              aria-invalid={fieldState.invalid}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value === null || field.value === undefined ? "" : String(field.value)}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^\d.]/g, "")
                field.onChange(digits === "" ? "" : Number(digits))
              }}
            />
          </InputGroup>
        </FieldShell>
      )}
    />
  )
}

/** CNIC / B-Form number; dashes are added while typing (`12345-1234567-1`). */
export function CnicField<T extends FieldValues>({
  control,
  name,
  label,
  description = "13 digits, e.g. 15602-1234567-1",
  required,
  disabled,
  className,
}: BaseProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldShell
          id={name}
          label={label}
          description={description}
          required={required}
          fieldState={fieldState}
          className={className}
        >
          <Input
            id={name}
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={field.value ?? ""}
            onChange={(e) => field.onChange(maskCNIC(e.target.value))}
            inputMode="numeric"
            placeholder="00000-0000000-0"
            className="tabular-nums"
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
        </FieldShell>
      )}
    />
  )
}

export function SwitchField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  disabled,
  className,
}: Omit<BaseProps<T>, "required">) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          orientation="horizontal"
          data-invalid={fieldState.invalid}
          className={cn("rounded-lg border bg-card p-3", className)}
        >
          <div className="flex flex-1 flex-col gap-0.5">
            <FieldLabel htmlFor={name} className="font-semibold">
              {label}
            </FieldLabel>
            {description && <FieldDescription>{description}</FieldDescription>}
          </div>
          <Switch
            id={name}
            checked={Boolean(field.value)}
            onCheckedChange={field.onChange}
            disabled={disabled}
          />
        </Field>
      )}
    />
  )
}
