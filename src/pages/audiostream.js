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
    status === "playing" ? "bg-green-400 animate-pulse" :
    status === "connecting" ? "bg-yellow-500" :
    status === "error" ? "bg-red-500" :
    "bg-gray-500";

  const statusText =
    status === "playing" ? "Playing" :
    status === "connecting" ? "Connecting…" :
    status === "error" ? "Error" : "Idle";

  return (
    <main className="max-w-7xl mx-auto p-4">
      <div className="bg-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-lg p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              <h2 className="text-lg font-bold text-white">Audio Stream</h2>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              {statusText}
            </div>
          </div>
          {msg && (
            <div className="px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 text-sm">
              {msg}
            </div>
          )}
        </div>

        {/* Player */}
        <div className="bg-black/50 backdrop-blur-sm border border-gray-600 rounded-lg p-4">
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
              style={{
                filter: 'invert(1) hue-rotate(180deg)',
                borderRadius: '8px'
              }}
            />
          ) : (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-gray-600 border-t-white rounded-full animate-spin mx-auto mb-2"></div>
                <div className="text-gray-400">Preparing audio…</div>
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between mt-3">
            <div className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-sm">
              <code className="text-gray-300">/api/stream-audio</code>
            </div>
            <button
              onClick={handlePlayClick}
              className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white transition-colors text-sm"
            >
              Play / Reconnect
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-center gap-6 mt-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${status === "playing" ? "bg-green-400 animate-pulse" : "bg-gray-500"}`} />
            {status === "playing" ? "Audio Streaming" : "Audio Offline"}
          </div>
          <div>Pravartak Labs • Live Audio Feed</div>
        </div>
      </div>
    </main>
  );
}