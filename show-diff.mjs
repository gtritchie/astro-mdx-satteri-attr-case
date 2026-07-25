// Print the <path> element the same hastPlugin produced in each pipeline.
import { readFileSync } from "node:fs";

const pick = (f) => readFileSync(f, "utf8").match(/<path [^>]*>/)[0];

const md = pick("dist/from-md/index.html");
const mdx = pick("dist/from-mdx/index.html");

console.log(`\n.md   ${md}\n`);
console.log(`.mdx  ${mdx}\n`);

const camel = (s) => [...s.matchAll(/\s([a-z]+[A-Z][A-Za-z]*)=/g)].map((m) => m[1]);
console.log(`camelCase attributes leaked into .md : ${camel(md).join(", ") || "(none)"}`);
console.log(`camelCase attributes leaked into .mdx: ${camel(mdx).join(", ") || "(none)"}`);
console.log(`\nIdentical output? ${md === mdx}`);
