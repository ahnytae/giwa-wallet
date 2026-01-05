FROM node:22-alpine AS build

WORKDIR /app

COPY package.json yarn.lock ./

RUN yarn install --frozen-lockfile

COPY . .

EXPOSE 5174

CMD ["yarn", "run", "dev", "--host", "0.0.0.0", "--port", "5174"]