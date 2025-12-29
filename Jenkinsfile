pipeline {
    agent any
    
    parameters {
        choice(name: 'ENVIRONMENT', choices: ['dev', 'prod'], description: '部署环境')
        string(name: 'TAG_VERSION', defaultValue: 'latest', description: '镜像标签')
    }
    
    environment {
        // 从Jenkins凭据读取
        DOCKER_REGISTRY = credentials('docker-registry')
        SSH_SERVER = '192.168.1.100'  // 您的服务器IP
        SSH_USER = 'ubuntu'
    }
    
    stages {
        stage('检出代码') {
            steps {
                checkout scm  // 从GitHub拉取代码
                sh 'ls -la'   // 查看文件
            }
        }
        
        stage('构建后端镜像') {
            steps {
                dir('backend') {
                    sh '''
                        echo "构建Spring Boot后端..."
                        mvn clean package -DskipTests
                        docker build -t menuapp-backend:$TAG_VERSION .
                    '''
                }
            }
        }
        
        stage('构建Nginx镜像') {
            steps {
                sh '''
                    echo "构建Nginx（包含前端）..."
                    docker build -t menuapp-nginx:$TAG_VERSION -f nginx/Dockerfile .
                '''
            }
        }
        
        stage('推送镜像到仓库') {
            when {
                expression { params.ENVIRONMENT == 'prod' }
            }
            steps {
                sh '''
                    docker tag menuapp-backend:$TAG_VERSION $DOCKER_REGISTRY/menuapp-backend:$TAG_VERSION
                    docker tag menuapp-nginx:$TAG_VERSION $DOCKER_REGISTRY/menuapp-nginx:$TAG_VERSION
                    docker push $DOCKER_REGISTRY/menuapp-backend:$TAG_VERSION
                    docker push $DOCKER_REGISTRY/menuapp-nginx:$TAG_VERSION
                '''
            }
        }
        
        stage('部署到服务器') {
            steps {
                script {
                    // 复制必要文件到服务器
                    sshagent(['deploy-ssh-key']) {
                        sh """
                            scp docker-compose.yml $SSH_USER@$SSH_SERVER:/opt/menuapp/
                            scp backup.sql $SSH_USER@$SSH_SERVER:/opt/menuapp/
                            scp -r nginx/nginx.conf $SSH_USER@$SSH_SERVER:/opt/menuapp/nginx/
                            
                            ssh $SSH_USER@$SSH_SERVER "
                                cd /opt/menuapp
                                docker-compose down
                                docker-compose up -d
                                sleep 10
                                docker-compose ps
                            "
                        """
                    }
                }
            }
        }
        
        stage('健康检查') {
            steps {
                script {
                    timeout(time: 1, unit: 'MINUTES') {
                        waitUntil {
                            sh '''
                                curl -f http://$SSH_SERVER:8081/actuator/health && \
                                curl -f http://$SSH_SERVER/
                            '''
                        }
                    }
                }
            }
        }
    }
    
    post {
        success {
            echo '✅ 部署成功！'
            // 可以发送通知：邮件、钉钉、企业微信等
        }
        failure {
            echo '❌ 部署失败！'
        }
    }
}