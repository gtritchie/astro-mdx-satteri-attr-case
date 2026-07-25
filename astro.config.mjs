import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { satteri } from "@astrojs/markdown-satteri";
import appendSvg from "./append-svg.mjs";

export default defineConfig({
  markdown: {
    // mdx() inherits this processor, so the same hastPlugin runs for .md and .mdx.
    processor: satteri({ hastPlugins: [appendSvg()] }),
  },
  integrations: [mdx()],
});
