import { useEffect, useRef, useState } from "react";
import Book from "./Components/Comman/Book";
import Player from "./Components/Comman/Player";
import Tutorial from "./Components/Comman/Tutorial";
import useHands from "./Components/Comman/useHands";
import { getProjects } from "./lib/data";

const Loader = ({ text }) => (
  <div className="loader"><div className="ring">*</div><p>{text}</p></div>
);

export default function App() {
  const video = useRef();
  const cursor = useRef();
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const [waited, setWaited] = useState(false);
  const [started, setStarted] = useState(false);
  const [help, setHelp] = useState(false);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setTimeout(() => setWaited(true), 1500);
    getProjects()
      .then((r) => { setProjects(r.projects); setError(r.error || ""); })
      .catch((e) => { setProjects([]); setError(e.message); });
  }, []);

  const turn = (step) =>
    setPage((p) => Math.max(0, Math.min((projects?.length || 0) + 1, p + step)));
  const busy = open || help;

  const over = (selector, x, y) => {
    const r = document.querySelector(selector)?.getBoundingClientRect();
    return r && x > r.left && x < r.right && y > r.top && y < r.bottom;
  };

  const { status, ready } = useHands(started, video, cursor, {
    pinch: (x, y) => {
      if (busy) return false;
      if (over(".end button", x, y)) setPage(1);
      if (page === 0 && over(".book", x, y)) turn(1);
      return Boolean(over(".popup", x, y));
    },
    pull: () => setOpen(projects[page - 1]),
    turn: (dir) => !busy && turn(dir),
  });

  if (!projects || !waited) return <Loader text="Loading portfolio..." />;
  if (!started) return <Tutorial button="Start camera" onDone={() => setStarted(true)} />;

  return (
    <main className="stage">
      <video ref={video} autoPlay muted playsInline />
      <Book projects={projects} page={page} zoom={zoom} onCover={() => turn(1)} onOpen={setOpen} onRestart={() => setPage(1)} />
      <div ref={cursor} className="cursor" />
      {(error || status.startsWith("Hand control")) && <p className="hint">{error || status}</p>}
      <button className="help" aria-label="Help" onClick={() => setHelp(true)}>?</button>
      <span className="brand">Samia</span>
      <div className="zoom">
        <button aria-label="Bigger book" onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}>+</button>
        <button aria-label="Smaller book" onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}>−</button>
      </div>
      <nav className="dock">
        <button aria-label="Previous page" onClick={() => turn(-1)} disabled={!page}>‹</button>
        <div>
          <span>{page === 0 ? "Cover" : page > projects.length ? "The end" : `Project ${page} of ${projects.length}`}</span>
          <progress value={page} max={projects.length + 1} />
        </div>
        <button aria-label="Next page" onClick={() => turn(1)} disabled={page > projects.length}>›</button>
      </nav>
      {!ready && <Loader text="Starting camera..." />}
      {help && <Tutorial button="Got it" onDone={() => setHelp(false)} />}
      {open && <Player project={open} onClose={() => setOpen(null)} />}
    </main>
  );
}