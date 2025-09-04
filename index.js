import http from "http";
import path from "path";
import { spawn } from "child_process";
import cors from "cors";
import express from "express";
import { Server as SocketIO } from "socket.io";

const app = express();
app.use(
  cors({
    origin: "http://127.0.0.1:3001",
    methods: ["GET", "POST"],
  })
);
const server = http.createServer(app);
const io = new SocketIO(server, {
  cors: {
    origin: "http://127.0.0.1:3001",
    methods: ["GET", "POST"],
  },
});

const options = [
  "-f",
  "matroska", // Use matroska instead of webm to handle chunks better
  "-i",
  "pipe:0",
  "-c:v",
  "libx264",
  "-preset",
  "ultrafast",
  "-tune",
  "zerolatency",
  "-r",
  "25",
  "-g",
  "50",
  "-keyint_min",
  "25",
  "-crf",
  "25",
  "-pix_fmt",
  "yuv420p",
  "-sc_threshold",
  "0",
  "-profile:v",
  "main",
  "-level",
  "3.1",
  "-c:a",
  "aac",
  "-b:a",
  "128k",
  "-ar",
  "44100",
  "-f",
  "flv",
  "rtmp://127.0.0.1:1935/live/test",
];

let ffmpegProcess = null;

function startFFmpeg() {
  if (ffmpegProcess) {
    ffmpegProcess.kill();
  }

  console.log("Starting FFmpeg with options:", options);
  ffmpegProcess = spawn("ffmpeg", options);

  ffmpegProcess.stdout.on("data", (data) => {
    console.log(`ffmpeg stdout: ${data}`);
  });

  ffmpegProcess.stderr.on("data", (data) => {
    console.error(`ffmpeg stderr: ${data}`);
  });

  ffmpegProcess.on("close", (code) => {
    console.log(`ffmpeg process exited with code ${code}`);
    if (code !== 0) {
      console.log("Restarting FFmpeg...");
      setTimeout(startFFmpeg, 1000);
    }
  });

  ffmpegProcess.on("error", (err) => {
    console.error("FFmpeg error:", err);
  });
}

app.use(express.static(path.resolve("./public")));

io.on("connection", (socket) => {
  console.log("Socket Connected", socket.id);

  socket.on("start-stream", () => {
    console.log("Starting stream...");
    startFFmpeg();
  });

  socket.on("binarystream", (stream) => {
    console.log("Binary Stream Incoming...", `Size: ${stream.length} bytes`);

    if (
      ffmpegProcess &&
      ffmpegProcess.stdin &&
      !ffmpegProcess.stdin.destroyed
    ) {
      ffmpegProcess.stdin.write(Buffer.from(stream), (err) => {
        if (err) {
          console.log("Error writing to FFmpeg:", err);
        }
      });
    } else {
      console.log("FFmpeg process not ready, starting...");
      startFFmpeg();
    }
  });

  socket.on("stop-stream", () => {
    console.log("Stopping stream...");
    if (ffmpegProcess) {
      ffmpegProcess.kill();
      ffmpegProcess = null;
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected", socket.id);
    if (ffmpegProcess) {
      ffmpegProcess.kill();
      ffmpegProcess = null;
    }
  });
});

server.listen(3000, () => console.log(`HTTP Server is running on PORT 3000`));
