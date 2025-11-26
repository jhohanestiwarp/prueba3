FROM node:lts-bullseye as build
ARG NPM_TOKEN
ENV TZ=America/Santo_Domingo
WORKDIR /app
COPY . .
RUN npm install --force
RUN npm run build && npm cache clean --force

FROM node:22-alpine3.18
COPY --from=build /app/node_modules /node_modules
COPY --from=build /app/dist /dist
COPY --from=build /app/package*.json ./
COPY --from=build /app/scripts /scripts
RUN ls -ltrs /dist


RUN adduser -D usr-bpm-backend-nest && chown -R usr-bpm-backend-nest /node_modules && chown -R usr-bpm-backend-nest /dist && chown -R usr-bpm-backend-nest /package*.json && chown -R usr-bpm-backend-nest /scripts
USER usr-bpm-backend-nest

EXPOSE 3432

CMD ["node", "dist/main"]
HEALTHCHECK CMD curl --fail http://localhost:3432/api/ || exit 1