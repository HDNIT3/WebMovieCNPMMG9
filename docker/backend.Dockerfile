FROM node:20-alpine

WORKDIR /app

# Copy package manifest files
COPY Express/package*.json ./

# Install dependencies (including devDependencies like babel and nodemon)
RUN npm install

# Copy backend source files
COPY Express/ ./

# Expose backend port
EXPOSE 3000

# Start backend application
CMD ["npm", "run", "start"]
