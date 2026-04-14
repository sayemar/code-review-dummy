# Use official Node.js runtime as the base image
FROM node:22

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json (if available) first for better caching
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Rebuild esbuild binary for the container's platform
RUN npm rebuild esbuild

# Copy the rest of the application files
COPY . .

# Build the React app
RUN npm run build

# Expose port 5007
EXPOSE 5007

# Start the app (adjust if you're using Vite dev server or serving static files)
CMD ["npm", "run", "dev"]
