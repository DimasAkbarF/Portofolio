import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { inspectAttr } from "kimi-plugin-inspect-react";

function loadEnvLocalIntoProcess(rootDir: string) {
  const envFile = path.join(rootDir, ".env.local");
  if (!fs.existsSync(envFile)) return;
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

/**
 * Serves Vercel Web-API functions in `/api/*.ts` directly inside `vite` dev
 * server so `/` and `/admin` hit live Neon Postgres during local development.
 */
function localVercelApiPlugin(): Plugin {
  return {
    name: "local-vercel-api",
    configureServer(server) {
      loadEnvLocalIntoProcess(server.config.root);

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const reqUrl = req.url || "/";
        if (!reqUrl.startsWith("/api/")) return next();

        const pathname = reqUrl.split("?")[0];
        const routeName = pathname.replace(/^\/api\//, "").replace(/\/$/, "");
        if (!/^[a-z0-9_-]+$/i.test(routeName)) return next();

        const modulePath = path.join(server.config.root, "api", `${routeName}.ts`);
        if (!fs.existsSync(modulePath)) return next();

        try {
          const mod = (await server.ssrLoadModule(modulePath)) as Record<
            string,
            (request: Request) => Promise<Response>
          >;
          const method = (req.method || "GET").toUpperCase();
          const handler = mod[method];
          if (typeof handler !== "function") {
            res.statusCode = 405;
            res.end("Method Not Allowed");
            return;
          }

          const chunks: Buffer[] = [];
          if (method !== "GET" && method !== "HEAD") {
            await new Promise<void>((resolve, reject) => {
              req.on("data", (chunk: Buffer) => chunks.push(chunk));
              req.on("end", () => resolve());
              req.on("error", reject);
            });
          }

          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === "string") headers.set(k, v);
            else if (Array.isArray(v)) headers.set(k, v.join(", "));
          }

          const host = req.headers.host || "127.0.0.1:5173";
          const webReq = new Request(`http://${host}${reqUrl}`, {
            method,
            headers,
            body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
          });

          const webRes = await handler(webReq);
          res.statusCode = webRes.status;
          webRes.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          const bodyBuf = Buffer.from(await webRes.arrayBuffer());
          res.end(bodyBuf);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : "Local API error",
            })
          );
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  base: "/",
  plugins: [
    command === "serve" ? localVercelApiPlugin() : null,
    command === "serve" ? inspectAttr() : null,
    react(),
  ].filter(Boolean),
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("react-dom")) return "react-dom";
            if (id.includes("node_modules/react/")) return "react";
            if (id.includes("gsap") || id.includes("@gsap")) return "gsap";
            if (id.includes("simple-icons")) return "simple-icons";
            if (id.includes("lucide-react") || id.includes("react-icons")) return "icons";
            return "vendor";
          }
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
}));
