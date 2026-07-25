// A Sätteri hastPlugin appending an inline <svg> to every <a>, using
// hast/property-information property names — what any ported rehype plugin does.
import { defineHastPlugin } from "satteri";

export const PATH_PROPS = {
  d: "M7 1.5h3.5V5M10.5 1.5 5.5 6.5",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.2",
  strokeOpacity: "0.9",
  fillOpacity: "0.9",
  fillRule: "evenodd",
  clipPath: "url(#c)",
  fontSize: "10",
  textAnchor: "middle",
  vectorEffect: "non-scaling-stroke",
  paintOrder: "stroke",
};

export function makeGlyph() {
  return {
    type: "element",
    tagName: "svg",
    properties: { className: ["glyph"], viewBox: "0 0 12 12", ariaHidden: "true" },
    children: [
      { type: "element", tagName: "path", properties: { ...PATH_PROPS }, children: [] },
    ],
  };
}

export default function appendSvg() {
  return defineHastPlugin({
    name: "append-svg",
    element: {
      filter: ["a"],
      visit: (node, ctx) => ctx.appendChild(node, makeGlyph()),
    },
  });
}
