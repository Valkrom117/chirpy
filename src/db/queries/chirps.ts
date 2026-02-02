import { asc, desc, eq } from "drizzle-orm";
import { db } from "../index.js";
import { chirps, NewChirp } from "../schema.js";

export async function createChirp(chirp: NewChirp) {
  const [result] = await db
    .insert(chirps)
    .values(chirp)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function getAllChirps(authorId?: string, sort?:string) {
  let result = db
    .select({
      id: chirps.id,
      createdAt: chirps.createdAt,
      updatedAt: chirps.updatedAt,
      body: chirps.body,
      userId: chirps.userId,
    })
    .from(chirps)
    .where(authorId ? eq(chirps.userId, authorId ): undefined)
    .orderBy(
      sort==="desc" ? desc(chirps.createdAt) : asc(chirps.createdAt));
  return result;
}

export async function getChirpById(id: string){
  const [result] = await db
    .select({
      id: chirps.id,
      createdAt: chirps.createdAt,
      updatedAt: chirps.updatedAt,
      body: chirps.body,
      userId: chirps.userId,
    })
    .from(chirps)
    .where(eq(chirps.id, id))
  return result;
}

export async function deleteChirpById(id: string) {
  const [result] = await db
    .delete(chirps)
    .where(eq(chirps.id, id))
    .returning();
  return result;
}
