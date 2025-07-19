import NextAuth, { DefaultSession, DefaultUser } from 'next-auth';
import { Role } from '@prisma/client';
import { JWT as DefaultJWT } from 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      role: Role;
      hasOnboarded: boolean;
      interests: string[];
    } & DefaultSession['user'];
  }

  interface User extends DefaultUser {
    id: string;
    email: string;
    role: Role;
    hasOnboarded: boolean;
    interests: string[];
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id: string;
    email: string;
    role: Role;
    hasOnboarded: boolean;
    interests: string[];
  }
}
