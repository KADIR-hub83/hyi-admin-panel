pipeline {
    agent any

    environment {
        AWS_REGION   = 'ap-south-1'
        ACCOUNT_ID   = '476114123187'
        REPO_NAME    = 'admin-ap'
        ECR_REGISTRY = "${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        ECR_REPO     = "${ECR_REGISTRY}/${REPO_NAME}"
        IMAGE_TAG    = "${params.ENVIRONMENT}-${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout Code') {
            steps {
                checkout scm
            }
        }

        stage('Build & Push Docker Image') {
            steps {
                withCredentials([
                    string(credentialsId: 'aws-access-key', variable: 'AWS_ACCESS_KEY_ID'),
                    string(credentialsId: 'aws-secret-key', variable: 'AWS_SECRET_ACCESS_KEY')
                ]) {
                    sh '''
                        export AWS_ACCESS_KEY_ID=$AWS_ACCESS_KEY_ID
                        export AWS_SECRET_ACCESS_KEY=$AWS_SECRET_ACCESS_KEY
                        export AWS_REGION=$AWS_REGION
    

                        aws ecr get-login-password --region $AWS_REGION | \
                        docker login --username AWS --password-stdin $ECR_REGISTRY

                        docker build -t $ECR_REPO:$IMAGE_TAG .
                        docker push $ECR_REPO:$IMAGE_TAG
                    '''
                }
            }
        }

        stage('Deploy to EC2 staging') {
            steps {
                sshagent(credentials: [params.SSH_CRED]) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${params.EC2_HOST} '
                        # Ensure Docker is authenticated to ECR
                            aws ecr get-login-password --region ap-south-1 | \
                            docker login --username AWS --password-stdin 476114123187.dkr.ecr.ap-south-1.amazonaws.com
                            sudo docker stop ${REPO_NAME} || true
                            sudo docker rm ${REPO_NAME} || true
                            sudo fuser -k 3003/tcp || true
                            sudo docker pull ${ECR_REPO}:${IMAGE_TAG}
                            sudo docker run -d --name ${REPO_NAME} -p 3003:3003 ${ECR_REPO}:${IMAGE_TAG}
                        '
                    """ 
                }
            }
        }
    }

    post {
        success {
            echo "Successfully deployed to ${params.ENVIRONMENT.toUpperCase()}"
        }
        failure {
            echo "Deployment failed for ${params.ENVIRONMENT}. Please check logs."
        }
    }
}
