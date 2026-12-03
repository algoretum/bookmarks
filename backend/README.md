# Bookmarks backend app

Requires MongoDB container. To run it:
docker run -d  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=root \
  -e MONGO_INITDB_ROOT_PASSWORD=topsekret \
  --name mongodb mongodb/mongodb-community-server:latest

To connect Compass locally : mongodb://root:XXXXXX@localhost:27017/&authSource=admin  



Also requires node:26-alpine image.
To create container:
 docker build -t backend .
 docker run -d -p 3001:3001 --name backend backend

Following environment variables are used:
* FRONTEND_URI
* MONGODB_URI
* PORT
* SECRET



