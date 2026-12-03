FROM node:26-alpine

#ARG NODE_VERSION=16.17.0

#######################################################################

RUN mkdir /app
WORKDIR /app

# NPM will not install any package listed in "devDependencies" when NODE_ENV is set to "production",
# to install all modules: "npm install --production=false".
# Ref: https://docs.npmjs.com/cli/v9/commands/npm-install#description

ENV NODE_ENV production

COPY . .

RUN sh -c "npm install && npm install -g serve && npm run build"

LABEL fly_launch_runtime="nodejs"


EXPOSE 80/tcp

CMD [ "serve", "-s", "build" ]
