import { useEffect, useRef, useState } from "react";
import Book from "./Components/Comman/Book";
import Player from "./Components/Comman/Player";
import useHands from "./Components/Comman/useHands";
import { getProjects } from "./lib/data";

export default function App() {
  const video = useRef();
  const cursor = useRef();
  const [started, setStarted] = useState(false);
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    getProjects().then((r) => {
      setProjects(r.projects);
      setError(r.error || "");
    });
  }, []);

  const turn = (step) =>
    setPage((p) => Math.max(0, Math.min(projects?.length || 0, p + step)));

  const inside = (selector, x, y) => {
    const r = document.querySelector(selector)?.getBoundingClientRect();
    return r && x > r.left && x < r.right && y > r.top && y < r.bottom;
  };

  const status = useHands(started, video, cursor, {
    pinch: (x, y) => {
      if (!open && page === 0 && inside(".book", x, y)) turn(1);
      return !open && inside(".popup", x, y);
    },
    pull: () => setOpen(projects[page - 1]),
    swipe: (dir) => !open && page > 0 && turn(dir),
  });

  if (!started)
    return (
      <main className="start">
        <h1>Samia Ahmed</h1>
        <p>Pinch the cover to open. Swipe to turn the page. Pinch a project and pull it closer.</p>
        <button onClick={() => setStarted(true)}>Start camera</button>
      </main>
    );

  return (
    <main className="stage">
      <video ref={video} autoPlay muted playsInline />
      {projects && (
        <Book projects={projects} page={page} onCover={() => turn(1)} onOpen={setOpen} />
      )}
      <div ref={cursor} className="cursor" />
      <p className="hint">{error || status}</p>
      {page > 0 && (
        <nav>
          <button onClick={() => turn(-1)}>Back</button>
          <button onClick={() => turn(1)} disabled={page === projects.length}>Next</button>
        </nav>
      )}
      {open && <Player project={open} onClose={() => setOpen(null)} />}
    </main>
  );
}