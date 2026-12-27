import { useState } from "react";

const STEPS = [
  ["Show one hand", "Hold the phone in one hand and put the other behind it, in front of the camera.", "✋"],
  ["Pinch to open", "Touch your thumb and first finger together on the cover.", "🤏"],
  ["Swipe to flip", "Move your open hand left for the next page, right to go back.", "👋"],
  ["Pinch and pull", "Pinch the project picture, then move your hand toward the camera.", "🤏"],
];

export default function Tutorial({ button, onDone }) {
  const [i, setI] = useState(0);
  const [title, text, hand] = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <section className="tutorial">
      <svg viewBox="0 0 240 180" role="img" aria-label={title} key={i}>
        <rect x="60" y="40" width="120" height="100" rx="10" fill="#e9e9e9" stroke="#2347f5" strokeWidth="6" />
        <path d="M120 40V140" stroke="#181466" strokeWidth="4" />
        <rect x="130" y="62" width="40" height="52" rx="6" fill="#2b3bcf" />
        <text className={`hand step${i}`} x="150" y="160" fontSize="56" textAnchor="middle">{hand}</text>
      </svg>
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="dots">{STEPS.map((s, n) => <i key={s[0]} className={n === i ? "on" : ""} />)}</div>
      <button onClick={() => (last ? onDone() : setI(i + 1))}>{last ? button : "Next"}</button>
      {!last && <button className="skip" onClick={onDone}>Skip</button>}
    </section>
  );
}