import "server-only"

import { cache } from "react"

import { siteConfig } from "@/config/navigation"
import { createClient } from "@/lib/supabase/server"
import type { Tables } from "@/types/database.types"

export type SchoolSettings = Tables<"school_settings">
export type AcademicYear = Tables<"academic_years">
export type SchoolClass = Tables<"classes">
export type Section = Tables<"sections">
export type Subject = Tables<"subjects">
export type Department = Tables<"departments">
export type ClassWithSections = SchoolClass & { sections: Section[]; student_count?: number }

/** The single school profile row (created by the foundation migration). */
export const getSchoolSettings = cache(async (): Promise<SchoolSettings | null> => {
  const supabase = await createClient()
  const { data, error } = await supabase.from("school_settings").select("*").maybeSingle()
  if (error) console.error(error)
  return data
})

/** URL for the school logo: the uploaded one (signed, private bucket) or the bundled default. */
export const getSchoolLogoUrl = cache(async (): Promise<string> => {
  const settings = await getSchoolSettings()
  if (!settings?.logo_path) return siteConfig.logo
  const supabase = await createClient()
  const { data } = await supabase.storage
    .from("photos")
    .createSignedUrl(settings.logo_path, 60 * 60)
  return data?.signedUrl ?? siteConfig.logo
})

export const getCurrentAcademicYear = cache(async (): Promise<AcademicYear | null> => {
  const supabase = await createClient()
  const { data } = await supabase
    .from("academic_years")
    .select("*")
    .eq("is_current", true)
    .maybeSingle()
  return data
})

export async function listAcademicYears(): Promise<AcademicYear[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("academic_years")
    .select("*")
    .order("start_date", { ascending: false })
  if (error) console.error(error)
  return data ?? []
}

export async function listClassesWithSections(): Promise<ClassWithSections[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("classes")
    .select("*, sections(*)")
    .order("sort_order")
    .order("name", { referencedTable: "sections" })
  if (error) console.error(error)
  return data ?? []
}

export async function listSubjects(): Promise<Subject[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("subjects").select("*").order("name")
  if (error) console.error(error)
  return data ?? []
}

export async function listDepartments(): Promise<Department[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("departments").select("*").order("name")
  if (error) console.error(error)
  return data ?? []
}

/** Counts for the Settings overview cards. */
export async function getSettingsCounts() {
  const supabase = await createClient()
  const [classes, sections, subjects, departments] = await Promise.all([
    supabase.from("classes").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("sections").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("subjects").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("departments").select("id", { count: "exact", head: true }).eq("is_active", true),
  ])
  return {
    classes: classes.count ?? 0,
    sections: sections.count ?? 0,
    subjects: subjects.count ?? 0,
    departments: departments.count ?? 0,
  }
}
