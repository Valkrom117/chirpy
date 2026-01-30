import { Request, Response } from "express";
import { BadRequestError, UnauthorizedError } from "./error.js";
import { respondWithJSON } from "./json.js";
import { createUser, getUserByEmail } from "../db/queries/users.js";
import { NewUser } from "../db/schema.js";
import { checkPasswordHash, hashPassword, makeJWT } from "../auth.js";
import { config } from "../config.js";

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
    const { hashedPassword, ...userTrimmed } = user;
    respondWithJSON(res, 201, userTrimmed);
    

}

export async function handlerLogIn(req: Request, res: Response) {
    type parameters = {
        email: string;
        password: string;
        expiresInSeconds?: number;
    };
    const params: parameters = req.body;
    const { expiresInSeconds } = params;
    let expiration: number
    if (expiresInSeconds === undefined ) {
        expiration = config.jwt.defaultDuration;
    } else if (expiresInSeconds > config.jwt.defaultDuration) {
        expiration = config.jwt.defaultDuration;
    } else {
        expiration = expiresInSeconds;
    }

    const user = await getUserByEmail(params.email);

    if (!user) {
        throw new UnauthorizedError("Incorrect email or password");
    };

    const valid = await checkPasswordHash(params.password, user.hashedPassword);

    if (!valid) {
        throw new UnauthorizedError("Incorrect email or password");
    };

    const token = makeJWT(user.id, expiration, config.jwt.secret)

    const { hashedPassword, ...userTrimmed } = user;
    const payload = { token: token, ...userTrimmed,}
    respondWithJSON(res, 200, payload)

}