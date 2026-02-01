import type { Request, Response } from "express";
import { config } from "../config.js";
import { resetChirps, resetRefreshTokens, resetUsers } from "../db/queries/reset.js";
import { ForbiddenError } from "./error.js";

export function handlerRequestCount (req: Request, res: Response) {
  res.set("Content-Type",  "text/html; charset=utf-8")
  res.send(
    `<html>
      <body>
        <h1>Welcome, Chirpy Admin</h1>
        <p>Chirpy has been visited ${config.api.fileserverHits} times!</p>
      </body>
    </html>`
  )
}

export function handlerResetRequestCount (req: Request, res: Response) {
  if (config.api.platform !== "dev") {
    throw new ForbiddenError("Unauthorized enviroment");
  }
  config.api.fileserverHits = 0;
  resetUsers();
  resetChirps();
  resetRefreshTokens();
  res.status(200).end();
}