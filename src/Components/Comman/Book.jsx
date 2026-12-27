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

export default function Book({ projects, page, onCover, onOpen }) {
  const project = projects[page - 1];
  return (
    <div className={`book ${page ? "is-open" : ""}`}>
      {projects.map((p, i) => (
        <article key={p.id} className={`leaf paper ${page > i + 1 ? "turned" : ""}`} style={{ zIndex: projects.length - i }}>
          <small>{p.category}</small>
          <h2>{p.title}</h2>
          <b>{String(i + 1).padStart(2, "0")}</b>
        </article>
      ))}
      <button className={`leaf cover paper ${page ? "turned" : ""}`} style={{ zIndex: projects.length + 1 }} onClick={onCover}>
        <span className="star">*</span>
        <strong>Samia Ahmed</strong>
        <span className="hero">Portfolio</span>
        <small>UX/UI Designer</small>
        <small>Frontend Developer</small>
      </button>
      {project && (
        <button key={project.id} className="popup" onClick={() => onOpen(project)}>
          <Picture src={project.image_url} alt={project.title} />
          <i>*</i><i>*</i><i>*</i>
        </button>
      )}
    </div>
  );
}