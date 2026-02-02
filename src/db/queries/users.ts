import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewUser, users } from "../schema.js";
import { hash } from "node:crypto";

export async function createUser(user: NewUser) {
  const [result] = await db
    .insert(users)
    .values(user)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function getUserByEmail(email: string) {
  const [result] = await db
    .select()
    .from(users)
    .where(eq(users.email, email));
  return result;
}

export async function getUserById(id: string) {
  const [result] = await db
    .select()
    .from(users)
    .where(eq(users.id, id));
  return result;
}

export async function updateUserCredentials(id:string, email: string, hashPassword: string) {
  const [result] = await db
    .update(users)
    .set({
      email: email,
      hashedPassword: hashPassword
    })
    .where(eq(users.id, id))
    .returning();
  return result;
}

export async function updateUserMembershipById(userId: string, isMember: boolean) {
  const [result] = await db
    .update(users)
    .set({
      isChirpyRed: isMember,
    })
    .where(eq(users.id, userId))
    .returning();
  return result;
}