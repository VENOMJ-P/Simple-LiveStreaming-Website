const userVideo = document.getElementById("user-video");
const startButton = document.getElementById("start-btn");
const stopButton = document.getElementById("stop-btn");

const state = {
  media: null,
  mediaRecorder: null,
  isStreaming: false,
};
const socket = io("http://127.0.0.1:3000");

startButton.addEventListener("click", () => {
  if (!state.media) {
    alert("Camera not ready. Please wait...");
    return;
  }

  // Use WebM format with VP8/VP9 codec for better RTMP compatibility
  const options = {
    mimeType: "video/webm; codecs=vp8,opus",
    audioBitsPerSecond: 128000,
    videoBitsPerSecond: 1000000, // Reduced for better stability
    framerate: 25,
  };

  // Fallback for browsers that don't support VP8
  if (!MediaRecorder.isTypeSupported(options.mimeType)) {
    options.mimeType = "video/webm";
  }

  state.mediaRecorder = new MediaRecorder(state.media, options);

  state.mediaRecorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      console.log("Sending binary data:", ev.data.size, "bytes");
      socket.emit("binarystream", ev.data);
    }
  };

  state.mediaRecorder.onstart = () => {
    console.log("MediaRecorder started");
    state.isStreaming = true;
    startButton.disabled = true;
    stopButton.disabled = false;
    socket.emit("start-stream");
  };

  state.mediaRecorder.onstop = () => {
    console.log("MediaRecorder stopped");
    state.isStreaming = false;
    startButton.disabled = false;
    stopButton.disabled = true;
    socket.emit("stop-stream");
  };

  // Start recording with smaller time slices for real-time streaming
  state.mediaRecorder.start(100); // 100ms chunks
});

stopButton.addEventListener("click", () => {
  if (state.mediaRecorder && state.isStreaming) {
    state.mediaRecorder.stop();
  }
});

window.addEventListener("load", async (e) => {
  try {
    const media = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 44100,
      },
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 25 },
      },
    });

    state.media = media;
    userVideo.srcObject = media;

    console.log("Camera and microphone ready");
  } catch (error) {
    console.error("Error accessing media devices:", error);
    alert("Error accessing camera/microphone: " + error.message);
  }
});

// Handle socket connection
socket.on("connect", () => {
  console.log("Connected to server");
});

socket.on("disconnect", () => {
  console.log("Disconnected from server");
});
