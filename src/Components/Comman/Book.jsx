import { useState } from "react";

export function Picture({ src, alt }) {
  const [state, setState] = useState("loading");
  return (
    <div className="picture">
      {state !== "done" && <span>{state === "loading" ? "Loading..." : "Image unavailable"}</span>}
      {src && <img src={src} alt={alt} onLoad={() => setState("done")} onError={() => setState("error")} />}
    </div>
  );
}

const Cover = () => (
  <div className="face cover">
    <span className="sticker">*</span>
    <strong>Portfolio</strong>
    <span className="name">Samia</span>
    <span className="journal">Journal</span>
    <small>UX/UI and frontend, 2026</small>
    <span className="strap" />
    <span className="ribbon" />
  </div>
);

const Info = ({ project, number }) => (
  <div className="face back paper">
    {project ? (
      <>
        <small>{project.category}</small>
        <h2>{project.title}</h2>
        <p>{project.overview || project.description}</p>
        <b>{number}</b>
      </>
    ) : (
      <h2>Thank you for reading</h2>
    )}
  </div>
);

export default function Book({ projects, page, zoom, onCover, onOpen, onRestart }) {
  const project = projects[page - 1];
  const total = projects.length + 1;
  return (
    <div className={`book ${page ? "is-open" : ""}`} style={{ "--zoom": zoom }}>
      <div className="board" />
      <div className="side spine" />
      <div className="side fore" />
      <div className="side top" />
      <div className="side bottom" />
      {page > 0 && <div className="board left" />}
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className="leaf"
          style={{ transform: i < page ? `translateZ(${i + 1}px) rotateY(-180deg)` : `translateZ(${total - i}px)` }}
          onClick={i === 0 && !page ? onCover : undefined}
        >
          {i === 0 ? <Cover /> : <div className="face paper" />}
          <Info project={projects[i]} number={i + 1} />
        </div>
      ))}
      {page > projects.length && (
        <div className="end" style={{ transform: `translateZ(${total + 2}px)` }}>
          <strong>The end</strong>
          <button onClick={onRestart}>Back to first page</button>
        </div>
      )}
      {project && (
        <button key={project.id} className="popup" onClick={() => onOpen(project)}>
          <Picture src={project.image_url} alt={project.title} />
          <span>{project.video_url ? "Watch video" : "View project"}</span>
        </button>
      )}
    </div>
  );
}