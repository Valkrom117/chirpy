import * as argon2 from 'argon2';
import jwt, { JwtPayload } from "jsonwebtoken";
import { ForbiddenError, UnauthorizedError } from './api/error.js';
import { Request } from 'express';
import { randomBytes }  from 'crypto'
import { NewToken } from './db/schema.js';
import { createRefreshToken } from './db/queries/refresh.js';

const TOKEN_ISSUER = "chirpy"

export async function hashPassword(password: string) {
    const hash = await argon2.hash(password);
    return hash;
}

export async function checkPasswordHash(password: string, hash: string) {
    if (!password) return false;
    try {
        return await argon2.verify(hash, password);
    } catch {
        return false;
    }
}

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;
    const iat = Math.floor(Date.now() / 1000);
    const token = jwt.sign({
        iss: TOKEN_ISSUER, 
        sub: userID, 
        iat: iat,
        exp: iat + expiresIn
    } satisfies payload, 
    secret)
    return token;
}

export function validateJWT(tokenString: string, secret: string): string {
    let decoded: JwtPayload;
    try {
        decoded = jwt.verify(tokenString, secret) as JwtPayload;
    } catch {
        throw new UnauthorizedError("Invalid token");
    }
    if (decoded.iss !== TOKEN_ISSUER) {
        throw new UnauthorizedError("Invalid issuer");
    }
    if (!decoded.sub) {
        throw new UnauthorizedError("No user ID in token");
    }
    return decoded.sub;

}

export function getBearerToken(req: Request) {
    const tokenString = req.header("Authorization")
    if (!tokenString) {
        throw new UnauthorizedError("Invalid token")
    }
    const cleanToken = tokenString.replace("Bearer ", "").trim();
    return cleanToken;
}

export async function makeRefreshToken(userId: string) {
    const expirationDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) 
    const token: NewToken =  {
        token: randomBytes(32).toString("hex"),
        userId: userId,
        expiresAt: expirationDate,
        revokedAt: null,
    } 
    return await createRefreshToken(token)
}

export async function getAPIKey(req: Request){
    const tokenString = req.header("Authorization")
    if (!tokenString) {
        throw new UnauthorizedError("Invalid token")
    }
    const cleanToken = tokenString.replace("ApiKey ", "").trim();
    return cleanToken;
}