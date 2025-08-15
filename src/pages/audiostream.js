// src/pages/audiostream.js
import { useEffect, useRef, useState } from "react";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export default function AudioStream() {
  const [src, setSrc] = useState("");            // set on client to avoid hydration issues
  const [status, setStatus] = useState("idle");  // idle | connecting | playing | error
  const [msg, setMsg] = useState("");
  const audioRef = useRef(null);

  // Set stream URL only on the client
  useEffect(() => {
    setSrc(`/api/stream-audio?t=${Date.now()}`);
    setStatus("connecting");
  }, []);

  // Attach basic listeners
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onPlaying = () => { setStatus("playing"); setMsg(""); };
    const onStalled  = () => { setStatus("connecting"); setMsg("Buffering…"); };
    const onError    = () => { setStatus("error"); setMsg("Stream error. Click Play to retry."); };
    const onWaiting  = () => { setStatus("connecting"); setMsg("Connecting…"); };

    el.addEventListener("playing", onPlaying);
    el.addEventListener("stalled", onStalled);
    el.addEventListener("error", onError);
    el.addEventListener("waiting", onWaiting);

    return () => {
      el.removeEventListener("playing", onPlaying);
      el.removeEventListener("stalled", onStalled);
      el.removeEventListener("error", onError);
      el.removeEventListener("waiting", onWaiting);
    };
  }, []);

  // Gentle auto-reconnect if not playing (every 5s)
  useEffect(() => {
    if (!src) return;
    const id = setInterval(() => {
      if (status !== "playing") {
        setSrc(`/api/stream-audio?t=${Date.now()}`);
        // Attempt a play; browsers may require user gesture
        audioRef.current?.play().catch(() => {});
      }
    }, 5000);
    return () => clearInterval(id);
  }, [src, status]);

  // Click-to-play helper (handles autoplay policies)
  const handlePlayClick = () => {
    audioRef.current?.play().catch(() => {
      setMsg("Autoplay blocked. Press Play again.");
    });
  };

  const dot =
    status === "playing" ? "bg-green-500 animate-pulse" :
    status === "connecting" ? "bg-yellow-500" :
    status === "error" ? "bg-red-500" :
    "bg-gray-400";

  const statusText =
    status === "playing" ? "Playing" :
    status === "connecting" ? "Connecting…" :
    status === "error" ? "Error" : "Idle";

  return (
    // <div 
    // className={`${geistSans.className} ${geistMono.className} min-h-screen bg-gray-50 dark:bg-gray-900`}
    // >
 
      <main className="max-w-3xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-black/10 dark:border-white/20 p-6">
          {/* Status */}
          <div className="flex items-center gap-2 mb-4">
            <span className={`w-3 h-3 rounded-full ${dot}`} />
            <span className="font-mono text-sm">{statusText}</span>
            {msg && <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">{msg}</span>}
          </div>

          {/* Player */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900">
            {src ? (
              <audio
                ref={audioRef}
                src={src}
                controls
                // Autoplay may be blocked by browser policies; controls let the user start it.
                autoPlay
                onPlay={() => setStatus("playing")}
                onPause={() => setStatus("idle")}
                className="w-full"
              />
            ) : (
              <div className="text-gray-600 dark:text-gray-400">Preparing audio…</div>
            )}
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              Source: <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">/api/stream-audio</code>
            </p>
            <button
              onClick={handlePlayClick}
              className="mt-3 px-4 py-2 rounded-lg bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 hover:opacity-90"
            >
              Play / Reconnect
            </button>
          </div>
        </div>
      </main>

    
    // </div>
  );
}
