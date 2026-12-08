import { existsSync } from "node:fs";
import { join } from "node:path";

/* Windows Smart App Control blocks Next's native SWC binary on this machine.
   Next falls back to WebAssembly SWC, but on Windows it resolves that package path incorrectly,
   so point it at the installed copy. No effect on Linux/macOS (e.g. Vercel), which use native SWC. */
const wasmDir = join(process.cwd(), "node_modules", "@next", "swc-wasm-nodejs");
if (process.platform === "win32" && !process.env.NEXT_TEST_WASM_DIR && existsSync(wasmDir)) {
  process.env.NEXT_TEST_WASM_DIR = wasmDir;
}

/** @type {import("next").NextConfig} */

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
