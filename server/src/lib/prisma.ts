import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "../prisma/contract.d";
import contractJson from "../prisma/contract.json";

const createDb = () =>
  postgres({
    contract: contractFromJson<Contract>(contractJson),
    url: process.env.DATABASE_URL!,
  });

const globalForDb = globalThis as unknown as { db?: ReturnType<typeof createDb> };

export const db = globalForDb.db ?? createDb();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
