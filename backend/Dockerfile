# Production image for the T&C Analyzer backend
FROM node:22-alpine

# Apply the latest Alpine security patches (e.g. OpenSSL) on top of the base image
RUN apk upgrade --no-cache

ENV NODE_ENV=production
WORKDIR /app

# Install only production dependencies, exactly as locked
COPY package.json package-lock.json ./
# then remove npm, npx and yarn, which the app doesn't need at runtime
# (their own bundled packages are a common source of CVE findings)
RUN npm ci --omit=dev \
 && npm cache clean --force \
 && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx \
           /usr/local/bin/corepack /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg

COPY . .

# Run as the unprivileged "node" user that ships with the image
RUN mkdir -p uploads chroma_db && chown -R node:node /app
USER node

EXPOSE 3000
CMD ["node", "server.js"]
