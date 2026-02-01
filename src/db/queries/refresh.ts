import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewToken, refreshTokens } from "../schema.js";

export async function createRefreshToken(token: NewToken) {
  const [result] = await db
    .insert(refreshTokens)
    .values(token)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function getRefreshToken(token: string) {
  const [result] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.token, token));
  return result;
}

export async function revokeRefreshToken(token:string) {
  const today = new Date()
  const [result] = await db
    .update(refreshTokens)
    .set({revokedAt: today})
    .where(eq(refreshTokens.token, token))
    .returning();
  return result;
}

