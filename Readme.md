# Live Streaming

This project enables live video streaming from a web browser to an RTMP server using WebRTC, Socket.IO, and FFmpeg. The application captures video and audio from the user's webcam and microphone, streams it to a Node.js server, and transcodes it to an RTMP stream using FFmpeg. The RTMP stream is served by `node-media-server` and can be viewed in media players like VLC or FFplay.

Both the Node.js application and the RTMP server run within a single Docker container for easy setup and deployment.

## Features

- Capture video and audio from the browser using `MediaRecorder`.
- Stream WebM chunks to a Node.js server via Socket.IO.
- Transcode WebM to FLV using FFmpeg for RTMP streaming.
- Serve the RTMP stream using `node-media-server`.
- View the live stream in VLC, FFplay, or other RTMP-compatible players.
- Dockerized setup for simplified deployment.

## Prerequisites

- **Docker**: Install Docker and Docker Compose to run the application.
  - [Docker Installation Guide](https://docs.docker.com/get-docker/)
  - [Docker Compose Installation Guide](https://docs.docker.com/compose/install/)
- **Node.js**: Only required if you need to modify or debug outside Docker (Node.js is installed in the container).
- **Web Browser**: A modern browser with WebRTC and `MediaRecorder` support (e.g., Chrome, Firefox).
- **Media Player**: VLC Media Player or FFmpeg (`ffplay`) to view the RTMP stream.
  - [VLC Download](https://www.videolan.org/vlc/)
  - FFmpeg (for `ffplay` and `ffprobe`) is included in the Docker container but can be installed locally for debugging.

## Installation Guide

### 1. Clone the Repository

Clone the project to your local machine:

```bash
git clone <repository-url>
cd <repository-folder>
```

### 2. Project Structure

Ensure your project directory contains the following files:

```
project/
├── Dockerfile
├── docker-compose.yml
├── index.js
├── rtmp-server.js
├── package.json
├── pnpm-lock.yaml (optional)
├── public/
│   ├── index.html
│   ├── script.js
```

#### docker-compose.yml

The `docker-compose.yml` configures the container to expose ports for the Node.js app (3000), RTMP server (1935), and RTMP HTTP server (8000):

### 4. Build and Run the Docker Container

Build and start the Docker container:

```bash
docker-compose up --build
```

This command:

- Builds the Docker image using the `Dockerfile`.
- Starts the container, running both the Node.js app (`nodemon index.js`) and the RTMP server (`node rtmp-server.js`).
- Maps ports 3000 (web interface), 1935 (RTMP), and 8000 (RTMP HTTP) to the host.

### 6. Verify the Services

Check the Docker logs to ensure both services are running:

```bash
docker-compose logs
```

Look for:

- `HTTP Server is running on PORT 3000` (Node.js app).
- `RTMP Server running on port 1935` (RTMP server).

## Usage

1. **Access the Web Interface**:

   - Open a browser and navigate to `http://127.0.0.1:3000`.
   - Allow camera and microphone access when prompted.
   - Click "Start Streaming" to begin capturing and streaming video/audio.

2. **View the Stream**:

   - Open VLC Media Player:
     1. Go to `Media > Open Network Stream`.
     2. Enter `rtmp://127.0.0.1:1935/live/test`.
     3. Click `Play`.
   - Alternatively, use FFplay:
     ```bash
     ffplay rtmp://127.0.0.1:1935/live/test
     ```
   - If the stream doesn't appear, increase VLC's network caching:
     - Go to `Tools > Preferences > All > Input/Codecs`.
     - Set `Network caching (ms)` to 2000ms or higher.

3. **Stop the Stream**:
   - Click "Stop Streaming" in the web interface to end the stream.

## Troubleshooting

- **Stream Not Visible in VLC**:

  - Verify the RTMP server is running (`RTMP Server running on port 1935` in logs).
  - Test with `ffplay rtmp://127.0.0.1:1935/live/test` to isolate VLC issues.
  - Check for port conflicts on 1935:
    ```bash
    sudo lsof -i :1935
    ```
  - Ensure no firewall is blocking port 1935:
    ```bash
    sudo ufw allow 1935
    ```

- **Browser Compatibility**:
  - Ensure you're using Chrome or Firefox, as Safari may have limited WebM support.
  - Check supported `MediaRecorder` MIME types in the browser console (see `script.js`).

## Notes

- The stream may have a 5–10 second delay due to RTMP buffering.
- Use the latest VLC version for best compatibility with H.264/AAC streams.
- If modifying the code, ensure changes are reflected in the Docker container by rebuilding (`docker-compose up --build`).

## License

This project is licensed under the ISC License.
