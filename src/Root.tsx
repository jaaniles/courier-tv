import { Composition } from "remotion";
import { HedlundsDoor, hedlundsSchema } from "./clips/hedlunds-door/HedlundsDoor";
import { MurumantaCheap, murumantaSchema } from "./clips/murumanta-cheap/MurumantaCheap";
import { GoodStockBees, goodStockSchema } from "./clips/good-stock-bees/GoodStockBees";

// Private clips live in the git-ignored src/private.tsx. A webpack context finds it when present
// and resolves to nothing in a fresh clone, so the repository builds without it.
declare const require: {
  context(dir: string, deep: boolean, match: RegExp): { keys(): string[]; (key: string): unknown };
};
const privateFile = require.context(".", false, /^\.\/private\.tsx$/);
const Private = privateFile.keys().map(
  (key) => (privateFile(key) as { PrivateCompositions: React.FC }).PrivateCompositions,
)[0];

/** One <Composition> per clip. Every clip is 640×360; see AGENTS.md. */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="MurumantaCheap"
      component={MurumantaCheap}
      schema={murumantaSchema}
      durationInFrames={360}
      fps={24}
      width={640}
      height={360}
      defaultProps={{ word: "CHEAP.", showSafeArea: false }}
    />
    <Composition
      id="HedlundsDoor"
      component={HedlundsDoor}
      schema={hedlundsSchema}
      durationInFrames={360}
      fps={24}
      width={640}
      height={360}
      defaultProps={{ showSafeArea: false }}
    />
    <Composition
      id="GoodStockBees"
      component={GoodStockBees}
      schema={goodStockSchema}
      durationInFrames={720}
      fps={24}
      width={640}
      height={360}
      defaultProps={{ showSafeArea: false }}
    />
    {Private ? <Private /> : null}
  </>
);
