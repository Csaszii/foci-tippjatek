FROM node:20-alpine

WORKDIR /app

# package fajlok
COPY package*.json ./

# fuggosegek
RUN npm install

# forraskod
COPY . .

# port
EXPOSE 5173

# run (docker-compose.yml-ben definialva)
CMD ["npm", "run", "dev", "--", "--host"]
