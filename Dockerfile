# Lightweight Node Alpine Container
FROM node:20-alpine

WORKDIR /app

# Copy files
COPY package.json server.mjs index.html ./
COPY public ./public
COPY src ./src

ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.mjs"]
