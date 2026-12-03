FROM node:26-alpine

RUN mkdir /app
WORKDIR /app

# NPM will not install any package listed in "devDependencies" when NODE_ENV is set to "production",
# to install all modules: "npm install --production=false".
# Ref: https://docs.npmjs.com/cli/v9/commands/npm-install#description

ENV NODE_ENV=test

COPY . .

RUN npm install --production=false

#LABEL fly_launch_runtime="nodejs"
EXPOSE 3001/tcp

CMD [ "npm", "run", "start" ]
