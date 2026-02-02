import express from "express";
import postgres from "postgres";
import { handlerReadiness } from "./api/readiness.js";
import { middlewareLogResponses } from "./api/log_responses.js";
import { middlewareMetricsInc } from "./api/metrics_inc.js";
import { handlerRequestCount, handlerResetRequestCount } from "./api/request_count.js";
import { handlerDeleteChirp, handlerGetAllChirps, handlerGetChirpById, handlerPostChirp } from "./api/chirpy.js";
import { errorHandler } from "./api/error.js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { config } from "./config.js";
import { handlerCreateUser, handlerGetRefreshToken, handlerLogIn, handlerRevoke, handlerUpdateCredentials, handlerUpgradeMembership } from "./api/users.js";

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(middlewareLogResponses);
app.use("/app", middlewareMetricsInc, express.static("./src/app"));

app.get("/admin/metrics", handlerRequestCount);
app.get("/api/healthz", handlerReadiness);
app.get("/api/chirps", handlerGetAllChirps )
app.get("/api/chirps/:chirpId", handlerGetChirpById)

app.post("/admin/reset", handlerResetRequestCount);
app.post("/api/users", (req, res, next) => {
  Promise.resolve(handlerCreateUser(req, res)).catch(next);
});
app.post("/api/refresh", (req, res, next) => {
  Promise.resolve(handlerGetRefreshToken(req, res)).catch(next);
});
app.post("/api/login", (req, res, next) => {
  Promise.resolve(handlerLogIn(req, res)).catch(next);
});
app.post("/api/chirps", (req, res, next) => {
  Promise.resolve(handlerPostChirp(req, res)).catch(next);
});
app.post("/api/revoke", (req,res,next) => {
  Promise.resolve(handlerRevoke(req, res)).catch(next);
});
app.post("/api/polka/webhooks", (req,res,next) => {
  Promise.resolve(handlerUpgradeMembership(req, res)).catch(next);
});

app.put("/api/users",(req,res,next) => {
  Promise.resolve(handlerUpdateCredentials(req, res)).catch(next);
});

app.delete("/api/chirps/:chirpId", (req,res,next) => {
  Promise.resolve(handlerDeleteChirp(req, res)).catch(next);
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});