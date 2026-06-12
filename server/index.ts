import express from "express";
import cookieParser from "cookie-parser";
import { createServer as createViteServer } from "vite";
import authRoutes from "./auth/routes";

const app = express();
app.use(express.json());
app.use(cookieParser());

// Auth routes
app.use("/api/auth", authRoutes);

async function startServer() {
  if (process.env.NODE_ENV === "production") {
    // Serve static files in production
    app.use(express.static("dist/client"));
    app.get("*", (_req, res) => {
      res.sendFile("index.html", { root: "dist/client" });
    });
  } else {
    // Use Vite dev server in development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer().catch(console.error);
