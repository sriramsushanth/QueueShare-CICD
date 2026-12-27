
FROM nginx:alpine

COPY index.html styles.css app.js local-auth.js /usr/share/nginx/html/

