/**
 * School year / class options for the career survey.
 * Aligned to Nigeria, United States, Canada, United Kingdom (England),
 * plus Other (typed country → US grade equivalents).
 *
 * Company project targeting uses US-equivalent bands only (GRADE_10/11/12).
 */

export type SurveyRegion = 'NG' | 'US' | 'CA' | 'GB-ENG' | 'OTHER'

export type UsGradeBand = 'GRADE_10' | 'GRADE_11' | 'GRADE_12'

export type SchoolClassOption = {
  value: string
  label: string
  /** Rough age band for helper copy */
  typicalAge: string
}

export const SURVEY_REGIONS: {
  value: SurveyRegion
  label: string
}[] = [
  { value: 'US', label: 'United States' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB-ENG', label: 'United Kingdom (England)' },
  { value: 'OTHER', label: 'Other' },
]

const AGE_MID = 'Typically age 16–17'
const AGE_TOP = 'Typically age 17 and above'

export const SCHOOL_CLASSES_BY_REGION: Record<
  SurveyRegion,
  SchoolClassOption[]
> = {
  NG: [
    { value: 'SS1', label: 'SS 1', typicalAge: 'Typically age 14–16' },
    { value: 'SS2', label: 'SS 2', typicalAge: AGE_MID },
    { value: 'SS3', label: 'SS 3 and above', typicalAge: AGE_TOP },
  ],
  US: [
    {
      value: 'GRADE_10',
      label: 'Grade 10 (Sophomore)',
      typicalAge: 'Typically age 14–16',
    },
    {
      value: 'GRADE_11',
      label: 'Grade 11 (Junior)',
      typicalAge: AGE_MID,
    },
    {
      value: 'GRADE_12',
      label: 'Grade 12 (Senior) and above',
      typicalAge: AGE_TOP,
    },
  ],
  CA: [
    {
      value: 'GRADE_10',
      label: 'Grade 10',
      typicalAge: 'Typically age 14–16',
    },
    { value: 'GRADE_11', label: 'Grade 11', typicalAge: AGE_MID },
    {
      value: 'GRADE_12',
      label: 'Grade 12 and above',
      typicalAge: AGE_TOP,
    },
  ],
  'GB-ENG': [
    {
      value: 'YEAR_11',
      label: 'Year 11 (GCSE)',
      typicalAge: 'Typically age 14–16',
    },
    {
      value: 'YEAR_12',
      label: 'Year 12 (Lower Sixth)',
      typicalAge: AGE_MID,
    },
    {
      value: 'YEAR_13',
      label: 'Year 13 and above',
      typicalAge: AGE_TOP,
    },
  ],
  OTHER: [
    {
      value: 'GRADE_10',
      label: 'Grade 10 (equivalent)',
      typicalAge: 'Typically age 14–16',
    },
    {
      value: 'GRADE_11',
      label: 'Grade 11 (equivalent)',
      typicalAge: AGE_MID,
    },
    {
      value: 'GRADE_12',
      label: 'Grade 12 (equivalent) and above',
      typicalAge: AGE_TOP,
    },
  ],
}

/** Company create/edit dropdown — US-equivalent bands with multi-jurisdiction labels. */
export const PROJECT_TARGET_GRADES: {
  value: UsGradeBand
  label: string
  typicalAge: string
}[] = [
  {
    value: 'GRADE_10',
    label: 'Grade 10, SS1 or Year 11 (equivalent)',
    typicalAge: 'Typically age 14–16',
  },
  {
    value: 'GRADE_11',
    label: 'Grade 11, SS2 or Year 12 (equivalent)',
    typicalAge: AGE_MID,
  },
  {
    value: 'GRADE_12',
    label: 'Grade 12, SS3 or Year 13 and above (equivalent)',
    typicalAge: AGE_TOP,
  },
]

const CLASS_TO_US_GRADE: Record<string, UsGradeBand> = {
  SS1: 'GRADE_10',
  SS2: 'GRADE_11',
  SS3: 'GRADE_12',
  GRADE_10: 'GRADE_10',
  GRADE_11: 'GRADE_11',
  GRADE_12: 'GRADE_12',
  YEAR_11: 'GRADE_10',
  YEAR_12: 'GRADE_11',
  YEAR_13: 'GRADE_12',
}

export function isSurveyRegion(value: string): value is SurveyRegion {
  return SURVEY_REGIONS.some((r) => r.value === value)
}

export function schoolClassesFor(region: SurveyRegion): SchoolClassOption[] {
  return SCHOOL_CLASSES_BY_REGION[region]
}

export function isSchoolClassForRegion(
  region: SurveyRegion,
  schoolClass: string,
): boolean {
  return SCHOOL_CLASSES_BY_REGION[region].some((c) => c.value === schoolClass)
}

export function toUsGradeBand(schoolClass: string): UsGradeBand | null {
  return CLASS_TO_US_GRADE[schoolClass] ?? null
}

export function projectTargetGradeLabel(value: string | null | undefined): string | null {
  if (!value) return null
  return PROJECT_TARGET_GRADES.find((g) => g.value === value)?.label ?? value
}

/** Shorter label for student-facing chips. */
export function projectTargetGradeShortLabel(
  value: string | null | undefined,
): string | null {
  if (!value) return null
  const map: Record<UsGradeBand, string> = {
    GRADE_10: 'Grade 10 / Year 11 / SS1',
    GRADE_11: 'Grade 11 / Year 12 / SS2',
    GRADE_12: 'Grade 12+ / Year 13+ / SS3+',
  }
  return map[value as UsGradeBand] ?? value
}
