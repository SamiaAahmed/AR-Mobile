import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export default function useHands(started, videoRef, cursorRef, actions) {
  const act = useRef(actions);
  act.current = actions;
  const [status, setStatus] = useState("Loading hand tracking...");

  useEffect(() => {
    if (!started) return;
    let frame, stream, hands, alive = true;
    let pinching = false, grab = 0, trail = [], wait = 0, last = -1;

    const loop = () => {
      frame = requestAnimationFrame(loop);
      const v = videoRef.current;
      if (v.readyState < 2 || v.currentTime === last) return;
      last = v.currentTime;
      const now = performance.now();
      const p = hands.detectForVideo(v, now).landmarks[0];
      const dot = cursorRef.current;
      dot.style.opacity = p ? 1 : 0;
      if (!p) { pinching = false; trail = []; return; }

      // match the cropped full-screen video
      const s = Math.max(window.innerWidth / v.videoWidth, window.innerHeight / v.videoHeight);
      const w = v.videoWidth * s, h = v.videoHeight * s;
      const px = (q) => ({
        x: q.x * w - (w - window.innerWidth) / 2,
        y: q.y * h - (h - window.innerHeight) / 2,
      });
      const thumb = px(p[4]), index = px(p[8]);
      const x = (thumb.x + index.x) / 2, y = (thumb.y + index.y) / 2;
      const size = dist(px(p[0]), px(p[9]));
      const ratio = dist(thumb, index) / size;
      dot.style.transform = `translate(${x}px, ${y}px)`;

      if (!pinching && ratio < 0.3) {
        pinching = true;
        grab = act.current.pinch(x, y) ? size : 0;
      } else if (pinching && ratio > 0.5) {
        pinching = false;
        wait = now + 500;
      }
      dot.classList.toggle("on", pinching);

      if (pinching) {
        trail = [];
        if (grab && size > grab * 1.25) { grab = 0; act.current.pull(); }
        return;
      }
      trail = [...trail.filter((t) => now - t.time < 300), { x: index.x, time: now }];
      const moved = index.x - trail[0].x;
      if (now > wait && Math.abs(moved) > window.innerWidth * 0.3) {
        act.current.swipe(moved < 0 ? 1 : -1);
        trail = [];
        wait = now + 900;
      }
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!alive) return;
        videoRef.current.srcObject = stream;
        const files = await FilesetResolver.forVisionTasks(WASM);
        hands = await HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MODEL },
          runningMode: "VIDEO",
          numHands: 1,
        });
        if (!alive) return;
        setStatus("Show your hand to the camera");
        loop();
      } catch (e) {
        setStatus(`Could not start: ${e.message}. Allow the camera and use https.`);
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      hands?.close();
    };
  }, [started, videoRef, cursorRef]);

  return status;
}