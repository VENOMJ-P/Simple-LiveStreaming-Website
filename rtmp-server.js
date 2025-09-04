import NodeMediaServer from "node-media-server";

const config = {
  rtmp: {
    port: 1935,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60,
  },
  http: {
    port: 8000,
    allow_origin: "*",
  },
};

const nms = new NodeMediaServer(config);
nms.run();

console.log("RTMP Server running on port 1935");
console.log("HTTP Server running on port 8000");
console.log("Stream URL: rtmp://127.0.0.1:1935/live/test");
console.log("View in VLC: rtmp://127.0.0.1:1935/live/test");
