// src/pages/livestream.js
import { useEffect, useRef, useState } from "react";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// ---------- UI bits ----------
function Progress({ value, className = "" }) {
  const percentage = Math.min(Math.max(value, 0), 100);
  const getColor = (val) => {
    if (val > 80) return "bg-red-500";
    if (val > 60) return "bg-yellow-500";
    return "bg-green-500";
  };
  return (
    <div className={`w-full bg-gray-700/50 rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full ${getColor(percentage)} transition-all duration-300 ease-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

// ---------- Stats Overlays ----------
function ConsolidatedStats({ systemInfo, statsVisible, statsLoading, setStatsVisible }) {
  if (!statsVisible || !systemInfo) return null;
  return (
    <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-black/70 backdrop-blur-sm rounded-lg p-3 sm:p-4 min-w-72 sm:min-w-80 max-w-[calc(100vw-1rem)] sm:max-w-sm transition-all duration-300 z-50">
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <h3 className="text-xs sm:text-sm font-semibold text-white">System Stats</h3>
        <div className="flex items-center gap-2">
          {statsLoading && (
            <div className="w-3 h-3 border border-gray-400 border-t-white rounded-full animate-spin"></div>
          )}
          <button
            onClick={() => setStatsVisible(false)}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded hover:bg-white/10"
            title="Hide Stats (S)"
          >
            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-2 sm:space-y-3 text-xs">
        {/* CPU Temperature */}
        <div className="flex items-center justify-between">
          <span className="text-gray-300">CPU Temp</span>
          <span
            className={`font-mono ${systemInfo.cpuTemp > 65 ? "text-red-400" : systemInfo.cpuTemp > 55 ? "text-yellow-400" : "text-green-400"
              }`}
          >
            {systemInfo.cpuTemp.toFixed(1)}°C
          </span>
        </div>

        {/* Memory */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-gray-300">Memory</span>
            <span className="font-mono text-white text-xs">
              {((systemInfo.memoryUsage.used / systemInfo.memoryUsage.total) * 100).toFixed(1)}%
            </span>
          </div>
          <Progress
            value={(systemInfo.memoryUsage.used / systemInfo.memoryUsage.total) * 100}
            className="h-1.5 sm:h-2"
          />
          <div className="text-gray-400 text-xs mt-1">
            {systemInfo.memoryUsage.used} / {systemInfo.memoryUsage.total} GB
          </div>
        </div>

        {/* Disk */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-gray-300">Disk</span>
            <span className="font-mono text-white text-xs">
              {((systemInfo.diskUsage.used / systemInfo.diskUsage.total) * 100).toFixed(1)}%
            </span>
          </div>
          <Progress value={(systemInfo.diskUsage.used / systemInfo.diskUsage.total) * 100} className="h-1.5 sm:h-2" />
          <div className="text-gray-400 text-xs mt-1">{systemInfo.diskUsage.free} GB free</div>
        </div>

        {/* CPU cores */}
        <div>
          <div className="text-gray-300 mb-2">CPU Cores</div>
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            {systemInfo.cpuUsage.map((u, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-400 text-xs">C{i}</span>
                  <span className="font-mono text-white text-xs">{u}%</span>
                </div>
                <Progress value={parseFloat(u)} className="h-1" />
              </div>
            ))}
          </div>
        </div>

        {/* Network & system */}
        <div className="pt-2 border-t border-gray-600">
          <div className="flex justify-between mb-1">
            <span className="text-gray-300">Network</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">↓ {systemInfo.networkInfo.download} Mbps</span>
            <span className="text-gray-400">↑ {systemInfo.networkInfo.upload} Mbps</span>
          </div>
        </div>

        <div className="pt-2 border-t border-gray-600 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">Uptime</span>
            <span className="font-mono text-white text-xs">{systemInfo.uptime}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">Processes</span>
            <span className="font-mono text-white text-xs">{systemInfo.processCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DistributedStats({ systemInfo, statsVisible, statsLoading, setStatsVisible }) {
  if (!statsVisible || !systemInfo) return null;
  return (
    <>
      {/* CPU Temp - Top Left - Mobile responsive */}
      <div className="absolute top-2 sm:top-4 left-2 sm:left-4 bg-black/70 backdrop-blur-sm rounded-lg p-2 sm:p-3 min-w-28 sm:min-w-32 z-50">
        <div className="flex items-center justify-between mb-1 sm:mb-2">
          <h4 className="text-xs font-semibold text-gray-300">CPU Temp</h4>
          {statsLoading && <div className="w-2 h-2 border border-gray-400 border-t-white rounded-full animate-spin"></div>}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
          <span
            className={`text-sm sm:text-lg font-mono ${systemInfo.cpuTemp > 65 ? "text-red-400" : systemInfo.cpuTemp > 55 ? "text-yellow-400" : "text-green-400"
              }`}
          >
            {systemInfo.cpuTemp.toFixed(1)}°C
          </span>
          <span
            className={`text-xs px-1 py-0.5 rounded ${systemInfo.cpuTemp > 65
                ? "bg-red-500/20 text-red-300"
                : systemInfo.cpuTemp > 55
                  ? "bg-yellow-500/20 text-yellow-300"
                  : "bg-green-500/20 text-green-300"
              }`}
          >
            {systemInfo.cpuTemp > 65 ? "HOT" : systemInfo.cpuTemp > 55 ? "WARM" : "OK"}
          </span>
        </div>
      </div>

      {/* Memory - Top Center - Mobile responsive */}
      <div className="absolute top-2 sm:top-4 left-32 sm:left-44 bg-black/70 backdrop-blur-sm rounded-lg p-2 sm:p-3 min-w-32 sm:min-w-40 z-50">
        <div className="text-xs font-semibold text-gray-300 mb-1 sm:mb-2">Memory</div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-mono">
              {((systemInfo.memoryUsage.used / systemInfo.memoryUsage.total) * 100).toFixed(1)}%
            </span>
            <span className="text-gray-400 text-xs">
              {systemInfo.memoryUsage.used}/{systemInfo.memoryUsage.total}GB
            </span>
          </div>
          <Progress value={(systemInfo.memoryUsage.used / systemInfo.memoryUsage.total) * 100} className="h-1.5 sm:h-2" />
        </div>
      </div>

      {/* Disk - Hidden on very small screens, visible on larger */}
      <div className="hidden sm:block absolute top-2 sm:top-4 left-96 bg-black/70 backdrop-blur-sm rounded-lg p-2 sm:p-3 min-w-32 sm:min-w-40 z-50">
        <div className="text-xs font-semibold text-gray-300 mb-1 sm:mb-2">Storage</div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-mono">
              {((systemInfo.diskUsage.used / systemInfo.diskUsage.total) * 100).toFixed(1)}%
            </span>
            <span className="text-gray-400 text-xs">{systemInfo.diskUsage.free}GB free</span>
          </div>
          <Progress value={(systemInfo.diskUsage.used / systemInfo.diskUsage.total) * 100} className="h-1.5 sm:h-2" />
        </div>
      </div>

      {/* CPU cores - Bottom Left - Mobile responsive */}
      <div className="absolute bottom-16 sm:bottom-20 left-2 sm:left-4 bg-black/70 backdrop-blur-sm rounded-lg p-2 sm:p-3 min-w-40 sm:min-w-48 z-50">
        <div className="text-xs font-semibold text-gray-300 mb-1 sm:mb-2">CPU Cores</div>
        <div className="grid grid-cols-2 gap-1 sm:gap-2">
          {systemInfo.cpuUsage.map((usage, index) => (
            <div key={index} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">C{index}</span>
                <span className="font-mono text-white">{usage}%</span>
              </div>
              <Progress value={parseFloat(usage)} className="h-1" />
            </div>
          ))}
        </div>
        <div className="mt-1 sm:mt-2 pt-1 border-t border-gray-600 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-400">Avg:</span>
            <span className="text-white font-mono">
              {(
                systemInfo.cpuUsage.reduce((s, u) => s + parseFloat(u), 0) / systemInfo.cpuUsage.length
              ).toFixed(1)}
              %
            </span>
          </div>
        </div>
      </div>

      {/* Network & System - Bottom Center - Mobile responsive */}
      <div className="absolute bottom-16 sm:bottom-20 left-44 sm:left-64 bg-black/70 backdrop-blur-sm rounded-lg p-2 sm:p-3 min-w-36 sm:min-w-44 z-50">
        <div className="text-xs font-semibold text-gray-300 mb-1 sm:mb-2">Network & System</div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-400">Download:</span>
            <span className="text-green-400 font-mono">{systemInfo.networkInfo.download} Mbps</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Upload:</span>
            <span className="text-blue-400 font-mono">{systemInfo.networkInfo.upload} Mbps</span>
          </div>
          <div className="border-t border-gray-600 pt-1 mt-1">
            <div className="flex justify-between">
              <span className="text-gray-400">Uptime:</span>
              <span className="text-white font-mono text-xs">{systemInfo.uptime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Processes:</span>
              <span className="text-white font-mono">{systemInfo.processCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Control - Top Right - Mobile responsive */}
      <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-black/70 backdrop-blur-sm rounded-lg p-2 sm:p-3 min-w-28 sm:min-w-32 z-50">
        <div className="flex items-center justify-between mb-1 sm:mb-2">
          <h4 className="text-xs font-semibold text-gray-300">Stats Control</h4>
          <button
            onClick={() => setStatsVisible(false)}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded hover:bg-white/10"
            title="Hide All Stats (S)"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-gray-300">Live Stats</span>
          </div>
          <div className="text-gray-400">Press S to toggle</div>
          <div className="text-gray-400">5s refresh</div>
        </div>
      </div>
    </>
  );
}

// ---------- Page ----------
export default function LiveStream() {
  // ======= Video state =======
  const [connected, setConnected] = useState(false);
  const [imgSrc, setImgSrc] = useState("");
  const [lastError, setLastError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const imgRef = useRef(null);
  const containerRef = useRef(null);

  // ======= System stats state =======
  const [systemInfo, setSystemInfo] = useState(null);
  const [statsVisible, setStatsVisible] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);

  // ======= Mode toggle (Consolidated / Distributed) =======
  const [mode, setMode] = useState("consolidated"); // "consolidated" | "distributed"

  // Load persisted mode once
  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("plabs_mode") : null;
    if (saved === "distributed" || saved === "consolidated") setMode(saved);
  }, []);
  // Persist on change
  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("plabs_mode", mode);
  }, [mode]);

  // Set stream URL only on the client (video)
  useEffect(() => {
    setImgSrc(`/api/stream-mjpeg?t=${Date.now()}`);
  }, []);

  // Connection state management (video)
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

  // Auto-reconnect (video)
  useEffect(() => {
    if (!imgSrc) return;
    const id = setInterval(() => {
      if (!connected) {
        setImgSrc(`/api/stream-mjpeg?t=${Date.now()}`);
      }
    }, 5000);
    return () => clearInterval(id);
  }, [imgSrc, connected]);

  // Fetch system data
  const fetchSystemData = async () => {
    try {
      setStatsLoading(true);
      const response = await fetch("/api/system");
      if (!response.ok) throw new Error("Failed to fetch system data");
      const data = await response.json();
      setSystemInfo(data);
    } catch (err) {
      console.error("Failed to fetch system data:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  // System stats auto-refresh
  useEffect(() => {
    fetchSystemData();
    const interval = setInterval(fetchSystemData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fullscreen handlers (video)
  const toggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      console.log("Fullscreen not supported");
    }
  };

  // Listen for fullscreen changes (video)
  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Keyboard shortcuts (video + stats + mode)
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === "f" || e.key === "F") toggleFullscreen();
      if (e.key === "s" || e.key === "S") setStatsVisible((v) => !v);
      if (e.key === "m" || e.key === "M")
        setMode((m) => (m === "consolidated" ? "distributed" : "consolidated"));
      if (e.key === "Escape" && isFullscreen) document.exitFullscreen();
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isFullscreen]);

  // ======= Audio state =======
  const [src, setSrc] = useState(""); // client-only
  const [status, setStatus] = useState("idle"); // idle | connecting | playing | error
  const [msg, setMsg] = useState("");
  const audioRef = useRef(null);

  // Set stream URL only on the client (audio)
  useEffect(() => {
    setSrc(`/api/stream-audio?t=${Date.now()}`);
    setStatus("connecting");
  }, []);

  // Attach basic listeners (audio)
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onPlaying = () => {
      setStatus("playing");
      setMsg("");
    };
    const onStalled = () => {
      setStatus("connecting");
      setMsg("Buffering…");
    };
    const onError = () => {
      setStatus("error");
      setMsg("Stream error. Click Play to retry.");
    };
    const onWaiting = () => {
      setStatus("connecting");
      setMsg("Connecting…");
    };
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

  // Gentle auto-reconnect if not playing (audio)
  useEffect(() => {
    if (!src) return;
    const id = setInterval(() => {
      if (status !== "playing") {
        setSrc(`/api/stream-audio?t=${Date.now()}`);
        audioRef.current?.play().catch(() => { });
      }
    }, 5000);
    return () => clearInterval(id);
  }, [src, status]);

  // Click-to-play helper (audio)
  const handlePlayClick = () => {
    audioRef.current?.play().catch(() => setMsg("Autoplay blocked. Press Play again."));
  };

  const dot =
    status === "playing"
      ? "bg-green-400 animate-pulse"
      : status === "connecting"
        ? "bg-yellow-500"
        : status === "error"
          ? "bg-red-500"
          : "bg-gray-500";

  const statusText =
    status === "playing" ? "Playing" : status === "connecting" ? "Connecting…" : status === "error" ? "Error" : "Idle";

  // ======= Render =======
  return (
    <div className={`${geistSans.className} ${geistMono.className} min-h-screen bg-black text-white`}>
      {/* Header - Hidden in fullscreen - Mobile responsive */}
      {/* {!isFullscreen && ( */}
      {false && (
        <header className="bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50 p-3 sm:p-4">
          <div className="max-w-7xl mx-auto">
            {/* Mobile layout - stacked */}
            <div className="flex flex-col gap-3 sm:hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <h1 className="text-lg font-bold">Pravartak Labs Live</h1>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-400" : "bg-gray-500"}`} />
                  {connected ? "Connected" : "Connecting..."}
                </div>
              </div>
              
              <div className="flex items-center justify-between gap-2">
                {/* Mode segmented control - smaller on mobile */}
                <div className="flex items-center gap-1 border border-gray-700 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setMode("consolidated")}
                    className={`px-2 py-1 text-xs transition-colors ${mode === "consolidated" ? "bg-gray-700 text-white" : "bg-gray-800 text-gray-300 hover:text-white"
                      }`}
                    title="Press M to toggle"
                  >
                    Consolidated
                  </button>
                  <button
                    onClick={() => setMode("distributed")}
                    className={`px-2 py-1 text-xs transition-colors ${mode === "distributed" ? "bg-gray-700 text-white" : "bg-gray-800 text-gray-300 hover:text-white"
                      }`}
                    title="Press M to toggle"
                  >
                    Distributed
                  </button>
                </div>

                <button
                  onClick={() => setStatsVisible((v) => !v)}
                  className="px-2 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-xs transition-colors"
                >
                  {statsVisible ? "Hide Stats" : "Show Stats"}
                </button>
                
                <a
                  href="/"
                  className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-xs transition-colors"
                >
                  ← Dashboard
                </a>
              </div>
            </div>

            {/* Desktop layout */}
            <div className="hidden sm:flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <h1 className="text-xl font-bold">Pravartak Labs Live</h1>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-400" : "bg-gray-500"}`} />
                  {connected ? "Connected" : "Connecting..."}
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* Mode segmented control */}
                <div className="flex items-center gap-1 border border-gray-700 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setMode("consolidated")}
                    className={`px-3 py-1 text-sm transition-colors ${mode === "consolidated" ? "bg-gray-700 text-white" : "bg-gray-800 text-gray-300 hover:text-white"
                      }`}
                    title="Press M to toggle"
                  >
                    Consolidated
                  </button>
                  <button
                    onClick={() => setMode("distributed")}
                    className={`px-3 py-1 text-sm transition-colors ${mode === "distributed" ? "bg-gray-700 text-white" : "bg-gray-800 text-gray-300 hover:text-white"
                      }`}
                    title="Press M to toggle"
                  >
                    Distributed
                  </button>
                </div>

                <button
                  onClick={() => setStatsVisible((v) => !v)}
                  className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-sm transition-colors"
                >
                  {statsVisible ? "Hide Stats" : "Show Stats"}
                </button>
                <span className="text-sm text-gray-400 font-mono hidden lg:block">{new Date().toLocaleString()}</span>
                <a
                  href="/"
                  className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-sm transition-colors"
                >
                  ← Dashboard
                </a>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Video Player - Mobile responsive */}
      <main className={`${isFullscreen ? "h-screen" : "flex-1"} relative`}>
        <div
          ref={containerRef}
          className={`${isFullscreen ? "h-full" : "h-[calc(100vh-180px)] sm:h-[calc(100vh-200px)]"} bg-black relative group`}
        >
          {/* Video Stream */}
          {imgSrc ? (
            <img
              ref={imgRef}
              src={imgSrc}
              alt="Live MJPEG Stream"
              className="w-full h-full object-contain select-none"
              draggable={false}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-gray-600 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
                <div className="text-gray-400 text-sm sm:text-base">Preparing stream…</div>
              </div>
            </div>
          )}

          {/* Stats Overlay (mode-aware) */}
          {mode === "consolidated" ? (
            <ConsolidatedStats
              systemInfo={systemInfo}
              statsVisible={statsVisible}
              statsLoading={statsLoading}
              setStatsVisible={setStatsVisible}
            />
          ) : (
            <DistributedStats
              systemInfo={systemInfo}
              statsVisible={statsVisible}
              statsLoading={statsLoading}
              setStatsVisible={setStatsVisible}
            />
          )}

          {/* Video Controls Overlay - Mobile responsive */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {/* Top Controls - Mobile responsive */}
            <div className="absolute top-2 sm:top-4 left-2 sm:left-4 right-2 sm:right-4 flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-2 px-2 sm:px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm">
                  <div className={`w-2 h-2 rounded-full ${connected ? "bg-red-500 animate-pulse" : "bg-gray-500"}`}></div>
                  <span className="text-xs sm:text-sm font-medium">{connected ? "LIVE" : "OFFLINE"}</span>
                </div>
                {lastError && (
                  <div className="px-2 sm:px-3 py-1 rounded-full bg-red-500/20 border border-red-500/50 text-red-300 text-xs sm:text-sm">
                    {lastError}
                  </div>
                )}
                {/* Small mode pill - hidden on mobile */}
                <div className="hidden sm:block px-2 py-0.5 rounded-full bg-black/40 text-xs border border-gray-700/70">
                  Mode: <span className="font-semibold capitalize ml-1">{mode}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                {/* Stats Toggle for Fullscreen */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setStatsVisible((v) => !v);
                  }}
                  className="p-1.5 sm:p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                  title={`${statsVisible ? "Hide" : "Show"} Stats (S)`}
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </button>
                
                {/* Exit Fullscreen */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    document.exitFullscreen();
                  }}
                  className="p-1.5 sm:p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                  title="Exit Fullscreen (ESC)"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Bottom Controls - Mobile responsive */}
            <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 right-2 sm:right-4 flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgSrc(`/api/stream-mjpeg?t=${Date.now()}`);
                  }}
                  className="p-1.5 sm:p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors cursor-pointer"
                  title="Refresh Stream"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </button>

                {/* Mode change button - responsive */}
                <button
                  onClick={() => {
                    if(mode === "distributed"){
                      setMode("consolidated")
                    }else{
                      setMode("distributed")
                    }
                  }}
                  className="px-2 sm:px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-xs sm:text-sm transition-colors capitalize"
                  title="Toggle Mode (M)"
                >
                 {mode}
                </button>
                {!isFullscreen && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setStatsVisible((v) => !v);
                    }}
                    className="p-1.5 sm:p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors cursor-pointer"
                    title="Toggle Stats (S)"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden sm:block px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-sm">
                  <code>/api/stream-mjpeg</code>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFullscreen();
                  }}
                  className="p-1.5 sm:p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors cursor-pointer"
                  title="Toggle Fullscreen (F)"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Fullscreen Instructions - Mobile responsive */}
          {!isFullscreen && (
            <div className="absolute bottom-2 sm:bottom-4 left-1/2 transform -translate-x-1/2 text-center text-gray-400 text-xs sm:text-sm opacity-70">
              <div className="hidden sm:block">F for fullscreen • S for stats • M to switch mode • ESC to exit</div>
              <div className="sm:hidden">Tap for controls</div>
            </div>
          )}
        </div>

        {/* Integrated Audio Player - Hidden in fullscreen - Mobile responsive */}
        {!isFullscreen && (
          <div className="bg-gray-900/95 backdrop-blur-sm border-t border-gray-700/50">
            <div className="max-w-7xl mx-auto p-3 sm:p-6">
              {/* Audio Section Header - Mobile responsive */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-3 sm:mb-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 14.142M6.343 6.343a8 8 0 000 11.314m2.829-2.829a4 4 0 000-5.656"
                      />
                    </svg>
                    <h3 className="text-base sm:text-lg font-semibold text-white">Audio Stream</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${dot}`} />
                    <span className="text-xs sm:text-sm font-medium text-gray-300">{statusText}</span>
                  </div>
                </div>

                {/* Audio Status Messages - Mobile responsive */}
                <div className="flex items-center gap-2 sm:gap-3">
                  {msg && (
                    <div className="px-2 sm:px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 text-xs sm:text-sm font-medium">
                      {msg}
                    </div>
                  )}
                  <div className="hidden sm:block text-xs text-gray-500 font-mono">/api/stream-audio</div>
                </div>
              </div>

              {/* Audio Player Controls - Mobile responsive */}
              <div className="bg-gray-800/50 rounded-lg border border-gray-700/50 p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                  {/* Status Indicator - Mobile responsive */}
                  <div className="flex items-center gap-2 min-w-0 sm:min-w-0">
                    <div className={`w-2 h-2 rounded-full ${dot} flex-shrink-0`} />
                    <span className="text-xs sm:text-sm text-gray-400 truncate">{statusText}</span>
                  </div>

                  {/* Audio Element - Mobile responsive */}
                  <div className="flex-1 flex items-center">
                    {src ? (
                      <audio
                        ref={audioRef}
                        src={src}
                        controls
                        autoPlay
                        onPlay={() => setStatus("playing")}
                        onPause={() => setStatus("idle")}
                        className="w-full h-8 sm:h-10"
                        style={{ filter: "invert(1) hue-rotate(180deg)", borderRadius: "8px" }}
                      />
                    ) : (
                      <div className="flex items-center justify-center py-2 w-full">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-gray-600 border-t-white rounded-full animate-spin"></div>
                          <span className="text-gray-400 text-xs sm:text-sm">Preparing audio stream…</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Control Buttons - Mobile responsive */}
                  <div className="flex items-center gap-2 flex-shrink-0 justify-center sm:justify-start">
                    <button
                      onClick={handlePlayClick}
                      className="px-3 sm:px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 border border-green-500 text-white transition-colors text-xs sm:text-sm font-medium flex items-center gap-1 sm:gap-2"
                      title="Play/Resume Audio"
                    >
                      <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293H15a2 2 0 002-2V9a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293L10.293 4.293A1 1 0 009.586 4H8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span className="hidden sm:inline">Play / Reconnect</span>
                      <span className="sm:hidden">Play</span>
                    </button>
                    <button
                      onClick={() => {
                        setSrc(`/api/stream-audio?t=${Date.now()}`);
                        audioRef.current?.play().catch(() => { });
                      }}
                      className="px-2 sm:px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 border border-gray-600 text-white transition-colors text-xs sm:text-sm flex items-center gap-1 sm:gap-2"
                      title="Refresh Audio Stream"
                    >
                      <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                      <span className="hidden sm:inline">Refresh</span>
                    </button>
                  </div>
                </div>

                {/* Audio Stream Info - Mobile responsive */}
                <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-700/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 text-xs text-gray-500">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                    <span>Format: Audio Stream</span>
                    <span className="hidden sm:inline">Auto-reconnect: Enabled</span>
                    <span>Refresh: 5s interval</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Last updated:</span>
                    <span className="font-mono">{new Date().toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}