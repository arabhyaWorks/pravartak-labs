// src/pages/api/stream-mjpeg.js
import { spawn } from "child_process";

export const config = {
  api: {
    bodyParser: false, // we stream
    responseLimit: false,
  },
};

export default function handler(req, res) {
  // Headers for MJPEG stream
  res.setHeader("Connection", "close");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  const BOUNDARY = "frame";
  res.setHeader("Content-Type", `multipart/x-mixed-replace; boundary=${BOUNDARY}`);

  // Tune these to your cam
  const VIDEO_DEVICE = process.env.VIDEO_DEVICE || "/dev/video0";
  const RESOLUTION = process.env.RESOLUTION || "640x480";
  const INPUT_FORMAT = process.env.INPUT_FORMAT || "mjpeg"; // W200 typically supports mjpeg

  // ffmpeg -> image2pipe (sequence of JPEGs)
  const ffmpeg = spawn("ffmpeg", [
    "-hide_banner",
    "-loglevel", "error",
    "-f", "video4linux2",
    "-input_format", INPUT_FORMAT,
    "-video_size", RESOLUTION,
    "-i", VIDEO_DEVICE,
    "-f", "image2pipe",
    "-qscale:v", "5",
    "-vcodec", "mjpeg",
    "pipe:1",
  ]);

  // Parse JPEG frames (find 0xFFD8 ... 0xFFD9)
  let buffer = Buffer.alloc(0);
  const SOI = Buffer.from([0xff, 0xd8]); // start of image
  const EOI = Buffer.from([0xff, 0xd9]); // end of image

  const writeFrame = (frame) => {
    res.write(`--${BOUNDARY}\r\n`);
    res.write("Content-Type: image/jpeg\r\n");
    res.write(`Content-Length: ${frame.length}\r\n\r\n`);
    res.write(frame);
    res.write("\r\n");
  };

  ffmpeg.stdout.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    // Extract all complete JPEGs currently in buffer
    for (;;) {
      const start = buffer.indexOf(SOI);
      if (start === -1) {
        // No start marker yet, keep buffering
        buffer = buffer.slice(Math.max(0, buffer.length - 1));
        break;
      }
      const end = buffer.indexOf(EOI, start + 2);
      if (end === -1) break; // wait for rest of frame

      const frame = buffer.slice(start, end + 2);
      writeFrame(frame);

      buffer = buffer.slice(end + 2); // consume the frame
    }
  });

  const endStream = (why = "") => {
    try {
      ffmpeg.kill("SIGINT");
    } catch {}
    if (!res.writableEnded) res.end();
  };

  ffmpeg.stderr.on("data", (d) => {
    // If you want to debug, log: console.error(d.toString())
  });

  ffmpeg.on("error", () => endStream("spawn_error"));
  ffmpeg.on("close", () => endStream("ffmpeg_closed"));

  req.on("close", () => endStream("client_closed"));
}
