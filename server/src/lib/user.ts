import { db } from "./prisma";

/** Input for creating a User; matches Prisma User model. */
export type UserCreateData = {
  email: string;
  username: string;
  passwordHash?: string | null;
  googleId?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  bio?: string | null;
  role?: "USER" | "ADMIN";
  emailVerifiedAt?: Date | null;
  lastActiveAt?: Date | null;
};

export async function createUser(data: UserCreateData) {
  return db.orm.public.User.create({
    email: data.email,
    username: data.username,
    passwordHash: data.passwordHash ?? null,
    googleId: data.googleId ?? null,
    firstName: data.firstName ?? null,
    lastName: data.lastName ?? null,
    bio: data.bio ?? null,
    role: data.role ?? "USER",
    emailVerifiedAt: data.emailVerifiedAt ?? null,
    lastActiveAt: data.lastActiveAt ?? null,
  });
}
