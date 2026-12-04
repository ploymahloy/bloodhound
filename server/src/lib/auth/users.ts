import { db } from "../prisma";
import type { SessionUser } from "./types";

const toSessionUser = (user: {
  id: string;
  email: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
}): SessionUser => ({
  id: user.id,
  email: user.email,
  username: user.username,
  firstName: user.firstName,
  lastName: user.lastName,
});

const sanitizeUsernameBase = (email: string) => {
  const local = email.split("@")[0] ?? "user";
  const cleaned = local.toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
  return cleaned.slice(0, 24) || "user";
};

const uniqueUsername = async (email: string) => {
  const base = sanitizeUsernameBase(email);
  let candidate = base;
  let suffix = 0;

  while (true) {
    const existing = await db.orm.public.User.where({ username: candidate }).select("id").first();
    if (!existing) return candidate;
    suffix += 1;
    candidate = `${base}_${suffix}`.slice(0, 32);
  }
};

export const findUserById = async (id: string): Promise<SessionUser | null> => {
  const user = await db.orm.public.User.whereUnique({ id })
    .select("id", "email", "username", "firstName", "lastName")
    .first();
  return user ? toSessionUser(user) : null;
};

export const findOrCreateGoogleUser = async (profile: {
  googleId: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
}): Promise<SessionUser> => {
  const existingByGoogle = await db.orm.public.User.where({ googleId: profile.googleId })
    .select("id", "email", "username", "firstName", "lastName")
    .first();
  if (existingByGoogle) {
    const updated = await db.orm.public.User.whereUnique({ id: existingByGoogle.id }).update({
      lastActiveAt: new Date(),
      firstName: profile.firstName ?? existingByGoogle.firstName,
      lastName: profile.lastName ?? existingByGoogle.lastName,
    });
    if (!updated) throw new Error("User not found");
    return toSessionUser(updated);
  }

  const existingByEmail = await db.orm.public.User.where({ email: profile.email })
    .select("id", "email", "username", "firstName", "lastName", "googleId")
    .first();

  if (existingByEmail) {
    const linked = await db.orm.public.User.whereUnique({ id: existingByEmail.id }).update({
      googleId: profile.googleId,
      lastActiveAt: new Date(),
      emailVerifiedAt: new Date(),
      firstName: profile.firstName ?? existingByEmail.firstName,
      lastName: profile.lastName ?? existingByEmail.lastName,
    });
    if (!linked) throw new Error("User not found");
    return toSessionUser(linked);
  }

  const username = await uniqueUsername(profile.email);
  const created = await db.orm.public.User.create({
    email: profile.email,
    username,
    googleId: profile.googleId,
    passwordHash: null,
    firstName: profile.firstName ?? null,
    lastName: profile.lastName ?? null,
    emailVerifiedAt: new Date(),
    lastActiveAt: new Date(),
  });

  return toSessionUser(created);
};
