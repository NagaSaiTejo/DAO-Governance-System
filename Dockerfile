# Use Node.js base image
FROM node:20

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose Hardhat node port
EXPOSE 8545

# Default command to run tests
CMD ["npx", "hardhat", "test"]
