// src/pages/livestream.js
import { useEffect, useRef, useState } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import AudioStream from "./audiostream";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export default function LiveStream() {
  const [connected, setConnected] = useState(false);
  const [imgSrc, setImgSrc] = useState(""); // keep empty on SSR to avoid hydration issues
  const [lastError, setLastError] = useState("");
  const imgRef = useRef(null);

  // Set stream URL only on the client (prevents SSR/client mismatch)
  useEffect(() => {
    setImgSrc(`/api/stream-mjpeg?t=${Date.now()}`);
  }, []);

  // Basic connection state from first frame/error
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const onLoad = () => {
      setConnected(true);
      setLastError("");
    };
    const onError = () => {
      setConnected(false);
      setLastError("Stream error. Reconnecting…");
    };

    img.addEventListener("load", onLoad);
    img.addEventListener("error", onError);
    return () => {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
  }, []);

  // Gentle auto-reconnect if not connected (every 5s)
  useEffect(() => {
    if (!imgSrc) return;
    const id = setInterval(() => {
      if (!connected) {
        setImgSrc(`/api/stream-mjpeg?t=${Date.now()}`); // cache-bust to reopen the pipe
      }
    }, 5000);
    return () => clearInterval(id);
  }, [imgSrc, connected]);

  return (
    <div className={`${geistSans.className} ${geistMono.className} min-h-screen bg-gray-50 dark:bg-gray-900`}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-black/10 dark:border-white/20 p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Pravartak Labs</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
              Live Stream • <span suppressHydrationWarning>{new Date().toLocaleString()}</span>
            </p>
          </div>
          <a
            href="/"
            className="rounded-full border border-black/10 dark:border-white/20 px-4 h-10 flex items-center hover:bg-black/5 dark:hover:bg-white/10"
          >
            ← Back to Dashboard
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-black/10 dark:border-white/20 p-6">
          {/* Status */}
          <div className="flex items-center gap-2 mb-4">
            <span className={`w-3 h-3 rounded-full ${connected ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
            <span className="font-mono text-sm">
              {connected ? "Connected" : "Connecting..."}
            </span>
          </div>

          {/* Player */}
          <div className="aspect-video bg-black rounded overflow-hidden flex items-center justify-center">
            {imgSrc ? (
              <img
                ref={imgRef}
                src={imgSrc}
                alt="Live MJPEG Stream"
                className="w-full h-full object-contain select-none"
                draggable={false}
              />
            ) : (
              <div className="text-white">Preparing stream…</div>
            )}
          </div>

          {/* Meta */}
          <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
            Source:{" "}
            <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">/api/stream-mjpeg</code>
            {lastError && (
              <span className="ml-2 text-red-500">{lastError}</span>
            )}
          </div>
        </div>
      </main>

      <AudioStream/>



      {/* Footer */}
      <footer className="border-t border-black/10 dark:border-white/20 p-8 mt-16">
        <div className="max-w-7xl mx-auto flex gap-6 flex-wrap items-center justify-center text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${connected ? "bg-red-500 animate-pulse" : "bg-gray-500"}`} />
            {connected ? "Live Streaming" : "Stream Offline"}
          </div>
          <div>Pravartak Labs • USB Webcam Stream</div>
          <div>
            Last Updated:{" "}
            <span suppressHydrationWarning>{new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
