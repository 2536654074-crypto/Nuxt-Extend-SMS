export type SmsProfileKind = 'classes' | 'teachers' | 'students' | 'studentAwards'

export const profilePageKeys = {
  classes: 'classPage', teachers: 'teacherPage', students: 'studentPage', studentAwards: 'awardPage'
} as const

export interface ProfileLinks {
  target: SmsProfileKind
  page: number
  rows: Array<{ id: number, label: string, role?: string, subject?: string, year?: string }>
  more: boolean
}

export function profilePage(value: unknown) {
  const n = Number(value)
  return Number.isSafeInteger(n) && n > 0 && n <= 10000 ? n : 1
}
