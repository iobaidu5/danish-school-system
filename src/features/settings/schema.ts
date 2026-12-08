import { z } from "zod"

const PHONE = /^[0-9+\-\s]{7,16}$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const optionalText = (max: number) => z.string().trim().max(max)

export const schoolProfileSchema = z.object({
  name: z.string().trim().min(2, "Enter the school name").max(120),
  short_name: z.string().trim().min(1, "Enter a short name").max(12, "Keep it under 12 letters"),
  motto: optionalText(120),
  address: z.string().trim().min(5, "Enter the address").max(250),
  city: z.string().trim().min(2, "Enter the city").max(80),
  province: z.string().trim().min(2, "Enter the province").max(80),
  phone_1: z.string().trim().regex(PHONE, "Enter a valid phone number"),
  phone_2: z.union([z.literal(""), z.string().trim().regex(PHONE, "Enter a valid phone number")]),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]),
  owner_name: optionalText(120),
  owner_phone: z.union([
    z.literal(""),
    z.string().trim().regex(PHONE, "Enter a valid phone number"),
  ]),
  low_attendance_threshold: z.coerce
    .number<string | number>({ error: "Enter a percentage" })
    .min(0, "Between 0 and 100")
    .max(100, "Between 0 and 100"),
  fee_due_day: z.coerce
    .number<string | number>({ error: "Enter a day" })
    .int("Whole days only")
    .min(1, "Between 1 and 28")
    .max(28, "Between 1 and 28"),
  receipt_prefix: z.string().trim().min(1, "Enter a prefix").max(10),
})

export type SchoolProfileInput = z.input<typeof schoolProfileSchema>
export type SchoolProfileValues = z.output<typeof schoolProfileSchema>

export const academicYearSchema = z
  .object({
    name: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}$/, "Use the form 2026-27"),
    start_date: z.string().regex(ISO_DATE, "Pick the start date"),
    end_date: z.string().regex(ISO_DATE, "Pick the end date"),
  })
  .refine((v) => v.end_date > v.start_date, {
    message: "The end date must be after the start date",
    path: ["end_date"],
  })

export type AcademicYearValues = z.infer<typeof academicYearSchema>

export const classSchema = z.object({
  name: z.string().trim().min(1, "Enter the class name").max(40),
  sort_order: z.coerce
    .number<string | number>({ error: "Enter a number" })
    .int("Whole numbers only")
    .min(1, "Must be 1 or more")
    .max(10000),
  is_active: z.boolean(),
})

export type ClassInput = z.input<typeof classSchema>
export type ClassValues = z.output<typeof classSchema>

export const sectionSchema = z.object({
  class_id: z.uuid(),
  name: z.string().trim().min(1, "Enter the section name").max(20),
})

export type SectionValues = z.infer<typeof sectionSchema>

export const subjectSchema = z.object({
  name: z.string().trim().min(1, "Enter the subject name").max(60),
  code: optionalText(12),
  is_active: z.boolean(),
})

export type SubjectValues = z.infer<typeof subjectSchema>

export const departmentSchema = z.object({
  name: z.string().trim().min(1, "Enter the department name").max(60),
  is_active: z.boolean(),
})

export type DepartmentValues = z.infer<typeof departmentSchema>

export const idSchema = z.uuid("Invalid record")
