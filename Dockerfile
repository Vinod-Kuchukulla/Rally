FROM nginx
EXPOSE 80
MAINTAINER Vinod
LABEL this is the Indoor Game Booking Platform
COPY . /usr/share/nginx/html
