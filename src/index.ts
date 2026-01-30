import express from "express";
import postgres from "postgres";
import { handlerReadiness } from "./api/readiness.js";
import { middlewareLogResponses } from "./api/log_responses.js";
import { middlewareMetricsInc } from "./api/metrics_inc.js";
import { handlerRequestCount, handlerResetRequestCount } from "./api/request_count.js";
import { handlerGetAllChirps, handlerGetChirpById, handlerPostChirp } from "./api/chirpy.js";
import { errorHandler } from "./api/error.js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { config } from "./config.js";
import { handlerCreateUser, handlerLogIn } from "./api/users.js";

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
app.post("/api/users", handlerCreateUser);
app.post("/api/login", handlerLogIn)
app.post("/api/chirps", (req, res, next) => {
  Promise.resolve(handlerPostChirp(req, res)).catch(next);
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});