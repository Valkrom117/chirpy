import { Request, Response } from "express";
import { BadRequestError, ForbiddenError, UnauthorizedError } from "./error.js";
import { respondWithJSON } from "./json.js";
import { createUser, getUserByEmail, getUserById } from "../db/queries/users.js";
import { NewUser } from "../db/schema.js";
import { checkPasswordHash, getBearerToken, hashPassword, makeJWT, makeRefreshToken } from "../auth.js";
import { config } from "../config.js";
import { getRefreshToken, revokeRefreshToken } from "../db/queries/refresh.js";

export async function handlerCreateUser(req: Request, res: Response) {
    type parameters = {
        email: string;
        password: string;
    };
    const params: parameters = req.body;
    
    if (!params.email || !params.password) {
        throw new BadRequestError(`Email or password not found in request ${!params.email}`)
    };
    
    const hash = await hashPassword(params.password);
    const newUser: NewUser = {
        email: params.email,
        hashedPassword: hash,
    };

    const user = await createUser(newUser);
    if (!user) {
        throw new BadRequestError("User already exist!")
    }
    const { hashedPassword, ...userTrimmed } = user;
    respondWithJSON(res, 201, userTrimmed);
    

}

export async function handlerLogIn(req: Request, res: Response) {
    type parameters = {
        email: string;
        password: string;
    };
    const params: parameters = req.body;


    const user = await getUserByEmail(params.email);

    if (!user) {
        throw new UnauthorizedError("Incorrect email or password");
    };

    const valid = await checkPasswordHash(params.password, user.hashedPassword);

    if (!valid) {
        throw new UnauthorizedError("Incorrect email or password");
    };

    const token = makeJWT(user.id, config.jwt.defaultDuration, config.jwt.secret);
    const refreshToken = await makeRefreshToken(user.id);

    const { hashedPassword, ...userTrimmed } = user;
    const payload = { token: token, refreshToken: refreshToken.token, ...userTrimmed,};
    respondWithJSON(res, 200, payload);

}

export async function handlerGetRefreshToken(req: Request, res:Response) {
    const token = getBearerToken(req);
    const {user, refreshToken} = await getUserFromRefreshToken(token);
    const accessToken = makeJWT(user.id,config.jwt.defaultDuration,config.jwt.secret)
    respondWithJSON(res, 200, {token: accessToken});
}

async function getUserFromRefreshToken (token:string) {
    const refreshToken = await getRefreshToken(token);
    if (!refreshToken) {
        throw new UnauthorizedError("Refresh Token doesnt exist")
    }
    if (refreshToken.revokedAt !== null) {
        throw new UnauthorizedError(`Token revoked at ${refreshToken.revokedAt}`)
    }
    const today = new Date();
    if (refreshToken.expiresAt < today) {
        throw new UnauthorizedError(`Token expired at ${refreshToken.expiresAt}`)
    }
    const user = await getUserById(refreshToken.userId);
    return { user, refreshToken}
}

export async function handlerRevoke(req:Request, res: Response) {
    const token = getBearerToken(req);
    await revokeRefreshToken(token);
    res.status(204).send();
}

export async function handlerUpdateCredentials(req:Request, res: Response) {
    res.status(204).send();
}