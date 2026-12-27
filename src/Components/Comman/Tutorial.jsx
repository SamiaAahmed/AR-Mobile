import { useState } from "react";

const STEPS = [
  ["show", "Show one hand", "Hold your phone in one hand and raise the other behind it."],
  ["pinch", "Pinch to open", "Touch thumb and first finger together over the cover, and hold."],
  ["swipe", "Swipe to flip", "Move your open hand left for the next page, right to go back."],
  ["pull", "Pinch and pull", "Pinch the project picture, then bring your hand closer."],
];

// two fingertips drawn as glowing dots: the motion explains the gesture
export default function Tutorial({ button, onDone }) {
  const [i, setI] = useState(0);
  const [kind, title, text] = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <section className="tutorial">
      <header>
        <span>Samia Ahmed</span>
        <button className="ghost" onClick={onDone}>{last ? "Close" : "Skip"}</button>
      </header>
      <div className={`demo ${kind}`} key={kind} aria-hidden="true">
        <span className="frame" />
        <span className="tip a" />
        <span className="tip b" />
      </div>
      <h2>{title}</h2>
      <p>{text}</p>
      <footer>
        <div className="dots">{STEPS.map((s, n) => <i key={s[0]} className={n === i ? "on" : ""} />)}</div>
        <button onClick={() => (last ? onDone() : setI(i + 1))}>{last ? button : "Continue"}</button>
      </footer>
    </section>
  );
}