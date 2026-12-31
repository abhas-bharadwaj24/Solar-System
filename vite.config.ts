import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * vite-plugin-singlefile puts the whole app in <head>, so nothing in <body> can
 * show until several MB have downloaded. Move the script to the end of <body>
 * so the loading message appears right away.
 */
function scriptAfterBody(): Plugin {
  return {
    name: "script-after-body",
    enforce: "post",
    generateBundle(_options, bundle) {
      const page = bundle["index.html"];
      if (page?.type !== "asset") return;
      const html = String(page.source);
      const close = "</script>";
      const start = html.indexOf('<script type="module"');
      const end = html.indexOf(close, start) + close.length;
      const bodyEnd = html.lastIndexOf("</body>");
      if (start < 0 || end < close.length || bodyEnd < end) {
        this.error("Could not move the app script to the end of <body>.");
      }
      page.source =
        html.slice(0, start) +
        html.slice(end, bodyEnd) +
        html.slice(start, end) +
        html.slice(bodyEnd);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), scriptAfterBody()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
