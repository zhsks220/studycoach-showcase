import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { getUserByEmail, verifyPassword, toSessionUser } from '@/lib/auth'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log('[Auth] Missing credentials')
          return null
        }

        try {
          console.log('[Auth] Looking up user:', credentials.email)
          const user = await getUserByEmail(credentials.email as string)

          if (!user) {
            console.log('[Auth] User not found')
            return null
          }

          console.log('[Auth] User found, verifying password')
          const isValid = await verifyPassword(
            credentials.password as string,
            user.password
          )

          if (!isValid) {
            console.log('[Auth] Invalid password')
            return null
          }

          console.log('[Auth] Login successful for:', user.email)
          return toSessionUser(user)
        } catch (error) {
          console.error('[Auth] Error during authentication:', error)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.academyId = user.academyId
        token.hasSubscription = user.hasSubscription
        token.plan = user.plan
        token.trialEndsAt = user.trialEndsAt
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.academyId = token.academyId as string
        session.user.hasSubscription = token.hasSubscription as boolean
        session.user.plan = token.plan as string
        session.user.trialEndsAt = token.trialEndsAt as Date | null
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
})
