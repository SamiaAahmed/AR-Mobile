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
  <div className="face paper cover">
    <span className="star">*</span>
    <strong>Samia Ahmed</strong>
    <span className="hero">Portfolio</span>
    <small>UX/UI Designer</small>
    <small>Frontend Developer</small>
  </div>
);

const Title = ({ project }) => (
  <div className="face back paper">
    {project ? (
      <>
        <span>Samia Portfolio 2026</span>
        <small>{project.category}</small>
        <h2>{project.title}</h2>
      </>
    ) : (
      <h2>Thank you</h2>
    )}
  </div>
);

const Art = ({ number }) => (
  <div className="face paper">
    <div className="slot"><b>{String(number).padStart(2, "0")}</b></div>
  </div>
);

export default function Book({ projects, page, onCover, onOpen }) {
  const project = projects[page - 1];
  const total = projects.length + 1; // cover + one leaf per project
  return (
    <div className={`book ${page ? "is-open" : ""}`}>
      <div className="board" />
      <div className="side spine" />
      <div className="side fore" />
      <div className="side top" />
      <div className="side bottom" />
      {page > 0 && <div className="board left" />}

      {Array.from({ length: total }, (_, i) => {
        const turned = i < page;
        return (
          <div
            key={i}
            className="leaf"
            style={{ transform: turned ? `translateZ(${i + 1}px) rotateY(-180deg)` : `translateZ(${total - i}px)` }}
            onClick={i === 0 && !page ? onCover : undefined}
          >
            {i === 0 ? <Cover /> : <Art number={i} />}
            <Title project={projects[i]} />
          </div>
        );
      })}

      {project && (
        <button key={project.id} className="popup" onClick={() => onOpen(project)}>
          <Picture src={project.image_url} alt={project.title} />
          <i>*</i><i>*</i><i>*</i>
        </button>
      )}
    </div>
  );
}