# -------------------------------
# Base image
# -------------------------------
FROM node:18-alpine

# -------------------------------
# Set working directory
# -------------------------------
WORKDIR /app

# -------------------------------
# Copy package files first (to use Docker layer caching)
# -------------------------------
COPY package*.json ./

# -------------------------------
# Install dependencies
# -------------------------------
RUN npm install

# -------------------------------
# Copy the entire project
# -------------------------------
COPY . .

# -------------------------------
# Compile contracts
# -------------------------------
RUN npx hardhat compile

# -------------------------------
# Default command: run test suite
# -------------------------------
CMD ["npx", "hardhat", "test"]
