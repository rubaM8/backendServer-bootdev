import { asc,eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewChirp, chirps } from "../schema.js";
/*
export async function getAllChirps() {
  const result = await db.select().from(chirps).orderBy(asc(chirps.createdAt));
  return result;
}
*/

export async function getAChirp(id:string){
const [result] = await db.select().from(chirps).where(eq(chirps.id, id));
  return result;
}


export const getAllChirps = async (authorId?: string) => {
     if (authorId) {
        return await db.select().from(chirps).where(eq(chirps.userId, authorId));
    }
    return await db.select().from(chirps);
};
