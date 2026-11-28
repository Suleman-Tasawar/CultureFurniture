import type { Request, Response, NextFunction } from "express";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { fromNodeHeaders } from "better-auth/node";
import type { AppDatabase } from "./db/client";
import { schema } from "./db/schema";

export function createAuth(db: AppDatabase) {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const serverUrl = process.env.BETTER_AUTH_URL || "http://localhost:3001";

  return betterAuth({
    secret:
      process.env.BETTER_AUTH_SECRET ||
      "ethno-woodwares-dev-secret-change-in-production-32chars",
    baseURL: serverUrl,
    trustedOrigins: [clientUrl, serverUrl],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    plugins: [
      admin({
        defaultRole: "customer",
        adminRoles: ["admin"],
      }),
    ],
  });
}

export type AppAuth = ReturnType<typeof createAuth>;

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role?: string | null;
}

export async function resolveSessionUser(
  auth: AppAuth,
  req: Request
): Promise<SessionUser | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session?.user) return null;
  return session.user as SessionUser;
}

export function createAuthMiddleware(auth: AppAuth) {
  const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await resolveSessionUser(auth, req);
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }
      res.locals.user = user;
      return next();
    } catch (error) {
      return next(error);
    }
  };

  const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await resolveSessionUser(auth, req);
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }
      if (user.role !== "admin") {
        return res.status(403).json({ error: "Administrator privileges required" });
      }
      res.locals.user = user;
      return next();
    } catch (error) {
      return next(error);
    }
  };

  return { requireAuth, requireAdmin };
}
