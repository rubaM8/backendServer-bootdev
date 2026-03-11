import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { chirps } from "../schema.js";
/*
export async function getAllChirps() {
  const result = await db.select().from(chirps).orderBy(asc(chirps.createdAt));
  return result;
}
*/
export async function getAChirp(id) {
    const [result] = await db.select().from(chirps).where(eq(chirps.id, id));
    return result;
}
export const getAllChirps = async (authorId) => {
    if (authorId) {
        return await db.select().from(chirps).where(eq(chirps.userId, authorId));
    }
    return await db.select().from(chirps);
};
