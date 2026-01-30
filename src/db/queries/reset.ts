import { db } from "../index.js";
import { chirps, users } from "../schema.js";

export async function resetUsers() {
    return db.delete(users);   
}
export async function resetChirps() {
    return db.delete(chirps);   
}