FROM nginx
EXPOSE 80
MAINTAINER Vinod
LABEL this is the Indoor Game Booking Platform
COPY index.html styles.css script.js assets /usr/share/nginx/html
