FROM node:20-alpine

WORKDIR /app

# package fajlok
COPY package*.json ./

# fuggosegek
RUN npm install

# Forráskód másolása
COPY . .

# backend port
EXPOSE 3000

# run (docker-compose.yml-ben definialva)
CMD ["npm", "run", "dev"]
