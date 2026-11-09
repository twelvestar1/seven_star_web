export type UserRole =
  | 'student'
  | 'parent'
  | 'company'
  | 'admin'
  | 'moderator'

export function roleHome(role: UserRole): string {
  switch (role) {
    case 'student':
      return '/student'
    case 'parent':
      return '/parent'
    case 'company':
      return '/company'
    case 'admin':
    case 'moderator':
      return '/admin/users'
    default:
      return '/'
  }
}

export function roleLabel(role: UserRole): string {
  switch (role) {
    case 'student':
      return 'Student'
    case 'parent':
      return 'Parent'
    case 'company':
      return 'Company'
    case 'admin':
      return 'Admin'
    case 'moderator':
      return 'Moderator'
    default:
      return role
  }
}

export type RegisterRole = 'student' | 'parent' | 'company'
