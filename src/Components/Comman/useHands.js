import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export default function useHands(started, videoRef, cursorRef, actions) {
  const act = useRef(actions);
  act.current = actions;
  const [status, setStatus] = useState("Show your hand to the camera");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!started) return;
    let frame, stream, hands, alive = true, mirror = false;
    let start = null, trail = [], wait = 0, last = -1;
    let seen = 0, pinchSince = 0, armed = false, palm = null;

    const reset = () => {
      start = null; trail = []; palm = null; seen = 0; pinchSince = 0; armed = false;
    };

    const loop = () => {
      frame = requestAnimationFrame(loop);
      const v = videoRef.current;
      if (v.readyState < 2 || v.currentTime === last) return;
      last = v.currentTime;
      const now = performance.now();
      const p = hands.detectForVideo(v, now).landmarks[0];
      const dot = cursorRef.current;
      dot.style.opacity = p ? 1 : 0;
      if (!p) return reset();
      if (!seen) seen = now;

      const W = window.innerWidth, H = window.innerHeight;
      const s = Math.max(W / v.videoWidth, H / v.videoHeight);
      const w = v.videoWidth * s, h = v.videoHeight * s;
      const px = (q) => {
        const x = q.x * w - (w - W) / 2;
        return { x: mirror ? W - x : x, y: q.y * h - (h - H) / 2 };
      };
      // smoothing removes the shaking
      const raw = px(p[9]);
      palm = palm ? { x: palm.x + (raw.x - palm.x) * 0.35, y: palm.y + (raw.y - palm.y) * 0.35 } : raw;
      const thumb = px(p[4]), index = px(p[8]);
      const x = (thumb.x + index.x) / 2, y = (thumb.y + index.y) / 2;
      const size = dist(px(p[0]), raw);
      const ratio = dist(thumb, index) / size;
      dot.style.transform = `translate(${x}px, ${y}px)`;

      const flip = (dir) => {
        act.current.turn(dir);
        setStatus(dir > 0 ? "Next page" : "Previous page");
        trail = [];
        armed = false;
        wait = now + 1500;
      };

      // a pinch only counts after holding it briefly
      if (ratio < 0.28) pinchSince = pinchSince || now;
      else if (!start) pinchSince = 0;
      if (!start && pinchSince && now - pinchSince > 220) {
        start = { x: palm.x, size, onProject: act.current.pinch(x, y), done: false };
      } else if (start && ratio > 0.5) {
        start = null;
        pinchSince = 0;
        armed = false;
        wait = now + 1000;
      }
      dot.classList.toggle("on", Boolean(start));

      trail = [...trail.filter((t) => now - t.time < 450), { x: palm.x, time: now }];
      const moved = palm.x - trail[0].x;

      if (start) {
        if (start.done) return;
        if (start.onProject && size > start.size * 1.35) { start.done = true; act.current.pull(); }
        else if (Math.abs(palm.x - start.x) > W * 0.28) { start.done = true; flip(palm.x < start.x ? 1 : -1); }
        return;
      }
      if (pinchSince || now < wait || now - seen < 700) return;
      // the hand has to rest before the next swipe, so moving back does nothing
      if (!armed) {
        armed = now - trail[0].time > 300 && Math.abs(moved) < W * 0.05;
        return;
      }
      if (Math.abs(moved) > W * 0.3) flip(moved < 0 ? 1 : -1);
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!alive) return;
        mirror = stream.getVideoTracks()[0].getSettings().facingMode !== "environment";
        videoRef.current.style.transform = mirror ? "scaleX(-1)" : "";
        videoRef.current.srcObject = stream;
        const files = await FilesetResolver.forVisionTasks(WASM);
        hands = await HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MODEL },
          runningMode: "VIDEO",
          numHands: 1,
        });
        if (!alive) return;
        setReady(true);
        loop();
      } catch (e) {
        setStatus(`Hand control is off: ${e.message}. You can still tap.`);
        setReady(true);
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      hands?.close();
    };
  }, [started, videoRef, cursorRef]);

  return { status, ready };
}