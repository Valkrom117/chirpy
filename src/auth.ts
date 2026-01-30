import * as argon2 from 'argon2';
import jwt, { JwtPayload } from "jsonwebtoken";
import { ForbiddenError } from './api/error.js';
import { Request } from 'express';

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
        throw new ForbiddenError("Invalid token");
    }
    if (decoded.iss !== TOKEN_ISSUER) {
        throw new ForbiddenError("Invalid issuer");
    }
    if (!decoded.sub) {
        throw new ForbiddenError("No user ID in token");
    }
    return decoded.sub;

}

export function getBearerToken(req: Request) {
    const tokenString = req.header("Authorization")
    if (!tokenString) {
        throw new ForbiddenError("Invalid token")
    }
    const cleanToken = tokenString.replace("Bearer ", "").trim();
    return cleanToken;
}