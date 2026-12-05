import app from "./app.js";
import { closeDatabase, getDatabase } from "./config/db.js";
import { env } from "./config/env.js";

let server;

async function startServer() {
  await getDatabase();
  server = app.listen(env.port, () => {
    console.log(`Library Management API listening on http://localhost:${env.port}`);
  });
}

async function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closeDatabase();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
