import { createServer, preview, build } from "vite";

const command = process.argv[2] ?? "dev";

try {
  if (command === "dev") {
    const server = await createServer({
      server: {
        host: "127.0.0.1",
        proxy: {
          "/api": "http://127.0.0.1:4174",
        },
      },
    });
    await server.listen();
    server.printUrls();
  } else if (command === "build") {
    await build();
  } else if (command === "preview") {
    const server = await preview({
      preview: {
        host: "127.0.0.1",
        proxy: {
          "/api": "http://127.0.0.1:4174",
        },
      },
    });
    server.printUrls();
  } else {
    console.error(`Unknown Vite command: ${command}`);
    process.exit(1);
  }
} catch (error) {
  console.error(error);
  process.exit(1);
}
