import { getIronSession, IronSessionData } from "iron-session";
import { cookies } from "next/headers";

declare module "iron-session" {
  interface IronSessionData {
    user?: {
      id: string;
      email: string;
      name: string;
    };
  }
}

const sessionOptions = {
  password: process.env.SESSION_SECRET as string,
  cookieName: "re-saas-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<IronSessionData>(cookieStore, sessionOptions);
}

export async function getAuthUser() {
  const session = await getSession();
  return session.user ?? null;
}

export type SessionUser = NonNullable<IronSessionData["user"]>;
