FROM ubuntu:jammy

RUN /usr/bin/apt-get update && \
    /usr/bin/apt-get install -y curl && \
    curl -sL https://deb.nodesource.com/setup_20.x | bash - && \
    /usr/bin/apt-get update && \
    /usr/bin/apt-get upgrade -y && \
    /usr/bin/apt-get install -y nodejs ffmpeg

WORKDIR /home/app

# Install pnpm, nodemon, and concurrently globally
RUN npm i -g pnpm@10.15.0 nodemon concurrently

# Copy package.json and pnpm-lock.yaml
COPY package.json pnpm-lock.yaml* ./

# Install dependencies using pnpm
RUN pnpm install

# Copy the application source code
COPY index.js rtmp-server.js ./
COPY public/ ./public/

# Run both the Node.js app and RTMP server
CMD ["concurrently", "nodemon index.js", "node rtmp-server.js"]