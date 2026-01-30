import { Request, Response } from "express";
import { BadRequestError, ForbiddenError, NotFoundError } from "./error.js";
import { respondWithJSON } from "./json.js";
import { createChirp, getAllChirps, getChirpById } from "../db/queries/chirps.js";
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
  if (!userId) {
    throw new ForbiddenError("Unauthorized");
  }
 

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
  const allChirps = await getAllChirps();
  respondWithJSON(res,200, allChirps);
}

export async  function handlerGetChirpById(req: Request, res: Response) {

  const id = req.params.chirpId as string;
  console.log("this is the id", id);

  const chirp = await getChirpById(id);
  if (!chirp) {
    throw new NotFoundError("Chirp not found");
  }
  respondWithJSON(res, 200, chirp);
}