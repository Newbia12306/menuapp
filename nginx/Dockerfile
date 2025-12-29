# nginx/Dockerfile
FROM nginx:alpine

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/nginx.conf

# 复制前端静态文件（关键修改！）
COPY front-end /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]