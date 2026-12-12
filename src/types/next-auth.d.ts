import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      academyId: string
      hasSubscription: boolean
      plan?: string
      trialEndsAt?: Date | null
    }
  }

  interface User {
    id: string
    email: string
    name: string
    role: string
    academyId: string
    hasSubscription: boolean
    plan?: string
    trialEndsAt?: Date | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
    academyId: string
    hasSubscription: boolean
    plan?: string
    trialEndsAt?: Date | null
  }
}
