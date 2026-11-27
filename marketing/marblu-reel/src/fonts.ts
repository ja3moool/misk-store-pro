import { continueRender, delayRender, staticFile } from "remotion";

const defs: [string, string, string][] = [
  ["LalezarAr", "fonts/lalezar-ar.woff2", "400"],
  ["LalezarLat", "fonts/lalezar-lat.woff2", "400"],
  ["AlexAr", "fonts/alex-600.woff2", "600"],
  ["AlexLat", "fonts/alex-lat-600.woff2", "600"],
  ["Ruqaa", "fonts/ruqaa-700.woff2", "700"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    defs.map(([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight });
      return f.load().then((loaded) => document.fonts.add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
