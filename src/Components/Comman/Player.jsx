import { Picture } from "./Book";

export default function Player({ project, onClose }) {
  const src = project.video_url;
  const youtube = src?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
  return (
    <section className="player">
      <header>
        <h2>{project.title}</h2>
        <button onClick={onClose}>Close</button>
      </header>
      <div className="media">
        {youtube ? (
          <iframe title={project.title} src={`https://www.youtube.com/embed/${youtube}?autoplay=1&playsinline=1`} allow="autoplay; fullscreen" allowFullScreen />
        ) : src ? (
          <video src={src} controls autoPlay playsInline />
        ) : (
          <Picture src={project.image_url} alt={project.title} />
        )}
      </div>
      <p>{project.overview || project.description}</p>
    </section>
  );
}