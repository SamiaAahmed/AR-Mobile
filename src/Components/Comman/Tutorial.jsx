import { useState } from "react";

const STEPS = [
  ["show", "Show one hand", "Hold your phone in one hand and raise the other behind it."],
  ["pinch", "Pinch to open", "Touch your thumb and first finger together on the cover and hold."],
  ["swipe", "Swipe to flip", "Move your open hand left for next, right to go back."],
  ["pull", "Pinch and pull", "Pinch the project picture, then bring your hand closer."],
];

const OPEN = "M80 158C78 140 68 132 52 114C40 100 46 88 56 90C64 92 72 100 82 108V46C82 32 102 32 102 46V88H104V32C104 18 124 18 124 32V88H126V40C126 26 146 26 146 40V94H148V60C148 48 166 48 166 60V112C166 138 150 146 146 158Z";
const PINCH = "M92 160C90 146 76 140 62 118C50 100 48 88 58 84C68 82 72 96 88 108C98 114 102 102 94 94C86 86 76 92 66 84C54 74 62 58 78 56C90 54 100 58 106 66V34C106 22 126 22 126 34V82H128V40C128 28 148 28 148 40V92H150V62C150 50 168 50 168 62V114C168 138 154 148 150 160Z";

// one smooth outline with a lime cuff
const Hand = ({ shape }) => (
  <g className="hand" stroke="#232752" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
    <path d={shape} fill="#fff" />
    <rect x="78" y="154" width="78" height="20" rx="8" fill="#b2ff00" />
    <path d="M100 126C112 136 130 136 142 126" fill="none" opacity=".25" />
  </g>
);

export default function Tutorial({ button, onDone }) {
  const [i, setI] = useState(0);
  const [kind, title, text] = STEPS[i];
  const last = i === STEPS.length - 1;
  const pinching = kind === "pinch" || kind === "pull";
  return (
    <section className="tutorial">
      <div className="sheet">
        <svg className={kind} key={kind} viewBox="0 0 200 180" aria-hidden="true">
          <circle cx="100" cy="90" r="78" fill="#4c62b5" />
          <Hand shape={pinching ? PINCH : OPEN} />
          {pinching && <circle className="spark" cx="62" cy="84" r="17" fill="none" stroke="#ff3d9a" strokeWidth="5" />}
          {kind === "swipe" && <path d="M165 26H40M54 14L38 26L54 38" stroke="#b2ff00" strokeWidth="8" fill="none" strokeLinecap="round" />}
          <text x="168" y="164" fill="#ff3d9a" fontSize="44" fontWeight="800">*</text>
        </svg>
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="dots">{STEPS.map((s, n) => <i key={s[0]} className={n === i ? "on" : ""} />)}</div>
        <button className="go" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? button : "Next"}</button>
        {!last && <button className="ghost" onClick={onDone}>Skip tutorial</button>}
      </div>
    </section>
  );
}