import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../../kit/fonts";
import { EASE, HELD, SAFE } from "../../kit/screen";
import { SHOW } from "./palette";
import { CUT } from "./shots";

/** When each graphic comes on and goes off, in frames. Beats: BRIEF.md. */
export const ON = {
  bloom: [14, 118],
  pink: [146, 264],
  bees: [318, 404],
  results: [420, 500],
  title: CUT.freeze + 14,
  slot: CUT.freeze + 38,
} as const;

/** The plate wipes open from the left in four frames, then the words cut on. Held on twos. */
const wipe = (f: number, from: number) => interpolate(f, [from, from + 4], [0, 100], { ...HELD, easing: EASE.enter });

/**
 * A super: white type on a solid plum plate, bottom left, like the channel's other trailers.
 * Solid so it reads over pink, blue or sky alike.
 */
const Plate: React.FC<{ at: readonly [number, number]; size: number; children: React.ReactNode }> = ({ at, size, children }) => {
  const f = useCurrentFrame();
  if (f < at[0] || f >= at[1]) return null;
  const open = wipe(f, at[0]);
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x - 14,
        bottom: SAFE.y,
        backgroundColor: SHOW.plum,
        clipPath: `inset(0 ${100 - open}% 0 0)`,
        padding: `${size * 0.16}px 14px ${size * 0.2}px 14px`,
        fontFamily: FONT.sans,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: "-0.005em",
        color: SHOW.ink,
      }}
    >
      <div style={{ opacity: f >= at[0] + 3 ? 1 : 0 }}>{children}</div>
    </div>
  );
};

export const Supers: React.FC = () => (
  <>
    <Plate at={ON.bloom} size={44}>
      Bloom week.
    </Plate>
    <Plate at={ON.pink} size={40}>
      Every lane registered pink.
    </Plate>
    <Plate at={ON.bees} size={50}>
      Somebody’s bees
      <br />
      have been busy.
    </Plate>
    <Plate at={ON.results} size={44}>
      Results tomorrow.
    </Plate>
  </>
);

/** The show's own cliffhanger: the last shot stops dead and takes the plum tint. */
export const FreezeTint: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CUT.freeze) return null;
  return <AbsoluteFill style={{ backgroundColor: SHOW.tint, mixBlendMode: "multiply", opacity: 0.45 }} />;
};

/** End card: the title in the show's serif and the slot, on a plum panel over the freeze. */
export const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < ON.title) return null;
  const open = wipe(f, ON.title);
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x - 18,
        bottom: SAFE.y - 12,
        backgroundColor: SHOW.plum,
        clipPath: `inset(0 ${100 - open}% 0 0)`,
        padding: "10px 22px 16px 18px",
        color: SHOW.ink,
      }}
    >
      <div style={{ fontFamily: FONT.serif, fontSize: 70, lineHeight: 1, opacity: f >= ON.title + 3 ? 1 : 0 }}>Good Stock</div>
      <div
        style={{
          fontFamily: FONT.sans,
          fontWeight: 600,
          fontSize: 28,
          lineHeight: 1,
          marginTop: 10,
          marginLeft: 2,
          color: SHOW.ink,
          opacity: f >= ON.slot ? 1 : 0,
        }}
      >
        Weeknights <span style={{ color: SHOW.pink }}>19.30</span>
      </div>
    </div>
  );
};
