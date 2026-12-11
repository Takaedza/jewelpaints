import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const distDirectory = resolve(
  fileURLToPath(new URL("./dist/", import.meta.url)),
);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  const filePath = resolve(distDirectory, `.${pathname}`);
  if (
    filePath !== distDirectory &&
    !filePath.startsWith(`${distDirectory}${sep}`)
  ) {
    response.writeHead(404).end("Not found");
    return;
  }

  try {
    let fileInfo = await stat(filePath);
    let resolvedFilePath = filePath;
    if (fileInfo.isDirectory()) {
      resolvedFilePath = resolve(filePath, "index.html");
      fileInfo = await stat(resolvedFilePath);
    }

    if (!fileInfo.isFile()) {
      response.writeHead(404).end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Length": fileInfo.size,
      "Content-Type":
        contentTypes[extname(resolvedFilePath)] ?? "application/octet-stream",
    });
    if (request.method === "HEAD") {
      response.end();
    } else {
      const stream = createReadStream(resolvedFilePath);
      stream.once("error", (error) => {
        console.error("Failed to read static file:", error);
        if (!response.headersSent) {
          response.writeHead(500).end("Internal server error");
        } else {
          response.destroy(error);
        }
      });
      stream.pipe(response);
    }
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      response.writeHead(404).end("Not found");
    } else {
      console.error("Failed to serve request:", error);
      response.writeHead(500).end("Internal server error");
    }
  }
});

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port");
}

server.listen(port, "0.0.0.0", () => {
  console.log(`Jewel Paints server listening on port ${port}`);
});

server.on("error", (error) => {
  console.error("Failed to start Jewel Paints server:", error);
  process.exitCode = 1;
});
