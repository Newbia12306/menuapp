FROM nginx:alpine

# 复制所有静态文件到 nginx 目录
COPY . /usr/share/nginx/html

# 如果需要，可以复制自定义 nginx 配置
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动 nginx
CMD ["nginx", "-g", "daemon off;"]
