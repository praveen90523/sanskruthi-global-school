import { z } from "zod";
import { publicContent } from "./content.js";
import { academicStreams } from "./taxonomy.js";

export const admissionClasses = ["Nursery", "LKG", "UKG", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"] as const;
export const admissionTypes = ["day_scholar", "residential"] as const;
export const admissionStreamNames = ["MPC", "BiPC", "MEC", "Commerce", "Humanities"] as const;
export const admissionSelections = {
  admissionClasses,
  admissionTypes,
  admissionStreams: admissionStreamNames,
};
export const academicYearSchema = z.string().regex(/^\d{4}[-–]\d{2}$/, "Use an academic year such as 2027–28.")
  .refine(value => Number(value.slice(-2)) === (Number(value.slice(0, 4)) + 1) % 100, "Enter consecutive academic years.");

export async function admissionOptions() {
  const [[settings], streams] = await Promise.all([publicContent("settings"), academicStreams()]);
  const selected = (key: keyof typeof admissionSelections, options: readonly string[]) => {
    const value = settings?.fields[key];
    if (typeof value !== "string" || !value.trim()) return [...options];
    const chosen = value.split(",").map(item => item.trim());
    return options.filter(option => chosen.includes(option));
  };
  const year = academicYearSchema.safeParse(settings?.fields.year);
  return {
    academicYear: year.success ? year.data : "2027–28",
    admissionsOpen: settings?.fields.admissionsOpen !== false,
    enabled: settings?.fields.enquiriesOpen !== false && settings?.fields.admissionEnquiriesOpen !== false,
    classes: selected("admissionClasses", admissionClasses),
    types: selected("admissionTypes", admissionTypes),
    streams: selected("admissionStreams", admissionStreamNames.filter(name => streams.some(stream => stream.name === name))),
  };
}
