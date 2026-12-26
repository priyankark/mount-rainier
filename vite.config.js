import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
const credits = [
  "three",
  "lucide",
  "@fontsource/anton",
  "@fontsource/manrope",
]
  .map(
    (dep) =>
      dep + "\n" + readFileSync("node_modules/" + dep + "/LICENSE", "utf8"),
  )
  .join("\n\n");
export default defineConfig({
  base: "./",
  plugins: [
    viteSingleFile(),
    {
      name: "attribution",
      transformIndexHtml: {
        order: "post",
        handler: (html) =>
          html + "\n<!--\n" + credits.replaceAll("--", "—") + "\n-->",
      },
    },
  ],
  build: { target: "es2022" },
});
