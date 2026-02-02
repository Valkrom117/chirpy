import { Request, Response } from "express";
import { BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError } from "./error.js";
import { respondWithJSON } from "./json.js";
import { createChirp, deleteChirpById, getAllChirps, getChirpById } from "../db/queries/chirps.js";
import { NewChirp } from "../db/schema.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerPostChirp(req: Request, res: Response) {
  type parameters = {
    body: string;
  };
  const params: parameters = req.body;
  const auth = getBearerToken(req)
  const userId = validateJWT(auth, config.jwt.secret)

  const maxChirpLength = 140;
  if (params.body.length > maxChirpLength) {
    throw new BadRequestError(`Chirp is too long. Max length is ${maxChirpLength}`)
  }

  const curseWords = ["kerfuffle", "sharbert", "fornax"];
  const chirpWords = params.body.split(" ");
  const newChirpWords: string[] = [];
  for (let chirpWord of chirpWords) {
    if (curseWords.includes(chirpWord.toLowerCase())) {
      newChirpWords.push("****");
    } else {
      newChirpWords.push(chirpWord);
    }
  }
  const newChirp: NewChirp = {
    body: newChirpWords.join(" "),
    userId: userId,
  };

  const chirp = await createChirp(newChirp)

  respondWithJSON(res, 201, chirp);
}

export async function handlerGetAllChirps(req: Request, res: Response) {
  let authorId = undefined;
  let authorIdQuery = req.query.authorId;
  if (typeof authorIdQuery === "string") {
    authorId = authorIdQuery;
  }
  let sort = undefined;
  let sortType = req.query.sort;
  if (typeof sortType === "string") {
    sort = sortType;
  }

  console.log("This is the author: ", authorId);
  const allChirps = await getAllChirps(authorId, sort);
  respondWithJSON(res,200, allChirps);
}

export async  function handlerGetChirpById(req: Request, res: Response) {

  const id = req.params.chirpId as string;

  const chirp = await getChirpById(id);
  if (!chirp) {
    throw new NotFoundError("Chirp not found");
  }
  respondWithJSON(res, 200, chirp);
}

export async function handlerDeleteChirp(req: Request, res: Response) {
  const id = req.params.chirpId as string;
  const token = getBearerToken(req);
  const userId = validateJWT(token, config.jwt.secret)
  const chirp = await getChirpById(id)
  if (userId !== chirp.userId) {
    throw new ForbiddenError("Chirp is not owned by user")
  }
  const result = await deleteChirpById(chirp.id)
  if (result === undefined) {
    throw new NotFoundError("Chirp not found")
  }
  res.status(204).send()

}