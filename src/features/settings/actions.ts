"use server"

import { revalidatePath } from "next/cache"

import {
  academicYearSchema,
  classSchema,
  departmentSchema,
  idSchema,
  schoolProfileSchema,
  sectionSchema,
  subjectSchema,
} from "@/features/settings/schema"
import { dbError, denyUnlessAllowed, parseInput, type ActionResult } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"

// Settings are read across the app (header session badge, print headers, class pickers).
function refresh() {
  revalidatePath("/", "layout")
}

// ---------------------------------------------------------------------------
// School profile
// ---------------------------------------------------------------------------

export async function updateSchoolProfile(input: unknown): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(schoolProfileSchema, input)
  if (!parsed.ok) return parsed

  const { phone_1, phone_2, email, motto, owner_name, owner_phone, ...rest } = parsed.data
  const supabase = await createClient()
  const { error } = await supabase
    .from("school_settings")
    .update({
      ...rest,
      phones: [phone_1, phone_2].filter(Boolean),
      email: email || null,
      motto: motto || null,
      owner_name: owner_name || null,
      owner_phone: owner_phone || null,
    })
    .eq("singleton", true)
  if (error) return dbError(error, "School profile")

  refresh()
  return { ok: true }
}

const LOGO_PATH = /^school\/logo\.(png|jpg)$/

export async function setSchoolLogo(path: string): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  if (!LOGO_PATH.test(path)) return { ok: false, error: "Invalid logo file." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("school_settings")
    .update({ logo_path: path })
    .eq("singleton", true)
  if (error) return dbError(error, "Logo")

  refresh()
  return { ok: true }
}

export async function removeSchoolLogo(): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied

  const supabase = await createClient()
  const { data } = await supabase.from("school_settings").select("logo_path").maybeSingle()
  const { error } = await supabase
    .from("school_settings")
    .update({ logo_path: null })
    .eq("singleton", true)
  if (error) return dbError(error, "Logo")
  if (data?.logo_path) await supabase.storage.from("photos").remove([data.logo_path])

  refresh()
  return { ok: true }
}

// ---------------------------------------------------------------------------
// Academic years
// ---------------------------------------------------------------------------

export async function saveAcademicYear(id: string | null, input: unknown): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(academicYearSchema, input)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = id
    ? await supabase.from("academic_years").update(parsed.data).eq("id", id)
    : await supabase.from("academic_years").insert(parsed.data)
  if (error) return dbError(error, `Academic year ${parsed.data.name}`)

  refresh()
  return { ok: true }
}

export async function setCurrentAcademicYear(id: string): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(idSchema, id)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = await supabase.rpc("set_current_academic_year", { p_year_id: parsed.data })
  if (error) return dbError(error, "Academic year")

  refresh()
  return { ok: true }
}

export async function deleteAcademicYear(id: string): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(idSchema, id)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { data: year } = await supabase
    .from("academic_years")
    .select("is_current")
    .eq("id", parsed.data)
    .maybeSingle()
  if (year?.is_current) {
    return { ok: false, error: "This is the current year. Make another year current first." }
  }
  const { error } = await supabase.from("academic_years").delete().eq("id", parsed.data)
  if (error) return dbError(error, "This academic year")

  refresh()
  return { ok: true }
}

// ---------------------------------------------------------------------------
// Classes and sections
// ---------------------------------------------------------------------------

export async function saveClass(id: string | null, input: unknown): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(classSchema, input)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = id
    ? await supabase.from("classes").update(parsed.data).eq("id", id)
    : await supabase.from("classes").insert(parsed.data)
  if (error?.code === "23505") {
    return {
      ok: false,
      error: error.message.includes("sort_order")
        ? "Another class already uses that order number."
        : `A class called "${parsed.data.name}" already exists.`,
    }
  }
  if (error) return dbError(error, "Class")

  refresh()
  return { ok: true }
}

export async function deleteClass(id: string): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(idSchema, id)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { count } = await supabase
    .from("sections")
    .select("id", { count: "exact", head: true })
    .eq("class_id", parsed.data)
  if (count) return { ok: false, error: "Delete this class's sections first." }

  const { error } = await supabase.from("classes").delete().eq("id", parsed.data)
  if (error) return dbError(error, "This class")

  refresh()
  return { ok: true }
}

export async function addSection(input: unknown): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(sectionSchema, input)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = await supabase
    .from("sections")
    .insert({ ...parsed.data, name: parsed.data.name.toUpperCase() })
  if (error) return dbError(error, `Section ${parsed.data.name.toUpperCase()}`)

  refresh()
  return { ok: true }
}

export async function deleteSection(id: string): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(idSchema, id)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = await supabase.from("sections").delete().eq("id", parsed.data)
  if (error) return dbError(error, "This section")

  refresh()
  return { ok: true }
}

// ---------------------------------------------------------------------------
// Subjects and departments
// ---------------------------------------------------------------------------

export async function saveSubject(id: string | null, input: unknown): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(subjectSchema, input)
  if (!parsed.ok) return parsed

  const values = { ...parsed.data, code: parsed.data.code ? parsed.data.code.toUpperCase() : null }
  const supabase = await createClient()
  const { error } = id
    ? await supabase.from("subjects").update(values).eq("id", id)
    : await supabase.from("subjects").insert(values)
  if (error) return dbError(error, "A subject with that name or code")

  refresh()
  return { ok: true }
}

export async function deleteSubject(id: string): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(idSchema, id)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = await supabase.from("subjects").delete().eq("id", parsed.data)
  if (error) return dbError(error, "This subject")

  refresh()
  return { ok: true }
}

export async function saveDepartment(id: string | null, input: unknown): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(departmentSchema, input)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = id
    ? await supabase.from("departments").update(parsed.data).eq("id", id)
    : await supabase.from("departments").insert(parsed.data)
  if (error) return dbError(error, `Department "${parsed.data.name}"`)

  refresh()
  return { ok: true }
}

export async function deleteDepartment(id: string): Promise<ActionResult> {
  const denied = await denyUnlessAllowed("settings")
  if (denied) return denied
  const parsed = parseInput(idSchema, id)
  if (!parsed.ok) return parsed

  const supabase = await createClient()
  const { error } = await supabase.from("departments").delete().eq("id", parsed.data)
  if (error) return dbError(error, "This department")

  refresh()
  return { ok: true }
}
