import { db } from "../index.js";
import { chirps, refreshTokens, users } from "../schema.js";

export async function resetUsers() {
    return db.delete(users);   
}
export async function resetChirps() {
    return db.delete(chirps);   
}

export async function resetRefreshTokens() {
    return db.delete(refreshTokens);   
}