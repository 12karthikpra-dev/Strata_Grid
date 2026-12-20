import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { createApiApp } from "./server/apiApp";

dotenv.config();

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

async function startServer() {
  const app = createApiApp();
  const isProduction = process.env.NODE_ENV?.trim() === "production";

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const host = process.env.HOST || (isProduction ? "0.0.0.0" : undefined);
  const onListening = () => {
    console.log(`StrataGrid AI Server running on port ${PORT}`);
  };
  if (host) {
    app.listen(PORT, host, onListening);
  } else {
    app.listen(PORT, onListening);
  }
}

startServer();
