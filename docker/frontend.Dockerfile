# Step 1: Build the React application
FROM node:20-alpine AS build

WORKDIR /app

# Copy package manifests
COPY Reactjs/package*.json ./

# Install dependencies
RUN npm install

# Copy frontend source code (including configurations and components)
COPY Reactjs/ ./

# Build the project (generates /app/dist)
RUN npm run build

# Step 2: Serve the application using Nginx
FROM nginx:alpine

# Copy built assets from build stage to Nginx default html folder
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration to support SPA routing
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
