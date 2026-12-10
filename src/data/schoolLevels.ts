/**
 * School year / class options for the career survey.
 * Aligned to Nigeria, United States, Canada, United Kingdom (England),
 * plus Other (typed country → US grade equivalents).
 */

export type SurveyRegion = 'NG' | 'US' | 'CA' | 'GB-ENG' | 'OTHER'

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
  { value: 'NG', label: 'Nigeria' },
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB-ENG', label: 'United Kingdom (England)' },
  { value: 'OTHER', label: 'Other' },
]

export const SCHOOL_CLASSES_BY_REGION: Record<
  SurveyRegion,
  SchoolClassOption[]
> = {
  NG: [
    { value: 'SS1', label: 'SS 1', typicalAge: '14–16' },
    { value: 'SS2', label: 'SS 2', typicalAge: '16–17' },
    { value: 'SS3', label: 'SS 3', typicalAge: '17–18' },
  ],
  US: [
    {
      value: 'GRADE_10',
      label: 'Grade 10 (Sophomore)',
      typicalAge: '14–16',
    },
    {
      value: 'GRADE_11',
      label: 'Grade 11 (Junior)',
      typicalAge: '16–17',
    },
    {
      value: 'GRADE_12',
      label: 'Grade 12 (Senior)',
      typicalAge: '17–18',
    },
  ],
  CA: [
    { value: 'GRADE_10', label: 'Grade 10', typicalAge: '14–16' },
    { value: 'GRADE_11', label: 'Grade 11', typicalAge: '16–17' },
    { value: 'GRADE_12', label: 'Grade 12', typicalAge: '17–18' },
  ],
  'GB-ENG': [
    {
      value: 'YEAR_11',
      label: 'Year 11 (GCSE)',
      typicalAge: '14–16',
    },
    {
      value: 'YEAR_12',
      label: 'Year 12 (Lower Sixth)',
      typicalAge: '16–17',
    },
    {
      value: 'YEAR_13',
      label: 'Year 13 (Upper Sixth)',
      typicalAge: '17–18',
    },
  ],
  OTHER: [
    {
      value: 'GRADE_10',
      label: 'Grade 10 (equivalent)',
      typicalAge: '14–16',
    },
    {
      value: 'GRADE_11',
      label: 'Grade 11 (equivalent)',
      typicalAge: '16–17',
    },
    {
      value: 'GRADE_12',
      label: 'Grade 12 (equivalent)',
      typicalAge: '17–18',
    },
  ],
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
