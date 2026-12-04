import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Fonts live in public/fonts with their licences, so renders never depend on the network.
 * Add a family here before using it in a clip.
 */
export const FONT = {
  script: "Yellowtail",
  slab: "Alfa Slab One",
  sans: "Jost",
  narrow: "Archivo Narrow",
  rammetto: "Rammetto One",
  montserrat: "Montserrat",
  serif: "DM Serif Display",
} as const;

loadFont({ family: FONT.script, url: staticFile("fonts/Yellowtail-Regular.ttf") });
loadFont({ family: FONT.slab, url: staticFile("fonts/AlfaSlabOne-Regular.ttf") });
loadFont({ family: FONT.sans, url: staticFile("fonts/Jost.ttf"), weight: "100 900" });
loadFont({ family: FONT.narrow, url: staticFile("fonts/ArchivoNarrow.ttf"), weight: "400 700" });
loadFont({ family: FONT.rammetto, url: staticFile("fonts/RammettoOne-Regular.ttf") });
loadFont({ family: FONT.montserrat, url: staticFile("fonts/Montserrat.ttf"), weight: "100 900" });
loadFont({ family: FONT.serif, url: staticFile("fonts/DMSerifDisplay-Regular.woff2") });
