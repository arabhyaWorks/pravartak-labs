// src/pages/api/stream-audio.js
import { spawn } from "child_process";

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
};

export default function handler(req, res) {
  // Basic headers for a continuous MP3 stream
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  // Let Node stream until client disconnects
  req.socket.setTimeout(0);

  // Tune via env if needed
  const ALSA_DEVICE = process.env.ALSA_DEVICE || "plughw:2,0"; // your W200 mic
  const SAMPLE_RATE = process.env.SAMPLE_RATE || "44100";
  const BITRATE = process.env.BITRATE || "128k";
  const CHANNELS = process.env.CHANNELS || "2";

  // ffmpeg reads ALSA input and outputs MP3 to stdout
  const ffmpegArgs = [
    "-hide_banner",
    "-loglevel", "error",
    "-f", "alsa",
    "-ac", CHANNELS,
    "-ar", SAMPLE_RATE,
    "-i", ALSA_DEVICE,
    "-acodec", "libmp3lame",
    "-b:a", BITRATE,
    "-content_type", "audio/mpeg", // helpful for some players
    "-f", "mp3",
    "pipe:1",
  ];

  const ffmpeg = spawn("ffmpeg", ffmpegArgs);

  const end = () => {
    try { ffmpeg.kill("SIGINT"); } catch {}
    if (!res.writableEnded) res.end();
  };

  ffmpeg.stdout.pipe(res);

  ffmpeg.stderr.on("data", (d) => {
    // Uncomment to debug: console.error("[ffmpeg]", d.toString());
  });

  ffmpeg.on("error", end);
  ffmpeg.on("close", end);

  // If client closes the connection, stop ffmpeg
  req.on("close", end);
}
