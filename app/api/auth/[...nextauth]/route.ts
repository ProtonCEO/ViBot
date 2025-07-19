import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { AdapterUser } from "next-auth/adapters";
import type { JWT } from "next-auth/jwt";
import type { Account, Profile, Session, User } from "next-auth";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "select_account consent", // 👈 force account selection
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          throw new Error("Missing email or password");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          throw new Error("No user found");
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);

        if (!isValid) {
          throw new Error("Invalid password");
        }

        return user;
      },
    }),
  ],

  callbacks: {
    async jwt({
      token,
      user,
      trigger,
    }: {
      token: JWT;
      user?: User | AdapterUser;
      trigger?: "signIn" | "update" | "signUp";
    }): Promise<JWT> {
      // Always fetch fresh user from DB
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email! },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.email = dbUser.email;
          token.role = dbUser.role;
          token.hasOnboarded = dbUser.hasOnboarded ?? false;
          token.interests = dbUser.interests ?? [];
        }
      }

      if (trigger === "update") {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
        });
        if (dbUser) {
          token.role = dbUser.role;
          token.hasOnboarded = dbUser.hasOnboarded;
          token.interests = dbUser.interests;
        }
      }

      return token;
    },

    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT;
    }): Promise<Session> {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email ?? "";
        session.user.role = token.role as Role;
        session.user.hasOnboarded = token.hasOnboarded ?? false;
        session.user.interests = token.interests ?? [];
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      const u = new URL(url, baseUrl);
      if (u.pathname === "/creator-dashboard") {
        return `${baseUrl}/creator-login?promote=true`;
      }
      if (url.startsWith(baseUrl)) return url;
      return `${baseUrl}/explore`;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login", // show errors on login page
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
