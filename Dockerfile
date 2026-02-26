FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
# Install dependencies with specific order to handle ajv dependency
RUN npm install --legacy-peer-deps --force ajv && \
    npm install --legacy-peer-deps --force && \
    npm install --legacy-peer-deps --force @craco/craco

COPY . .
ARG REACT_APP_BACKEND_URL
ARG WDS_SOCKET_PORT
ENV REACT_APP_BACKEND_URL=$REACT_APP_BACKEND_URL
ENV WDS_SOCKET_PORT=$WDS_SOCKET_PORT
RUN CI=true npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
