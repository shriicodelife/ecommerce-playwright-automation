
pipeline {
    agent any

    environment {
        IMAGE_NAME = 'playwright-automation'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'GitHub repository checked out!'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh 'docker build -t ${IMAGE_NAME}:${BUILD_NUMBER} .'
            }
        }

        stage('Run Playwright Tests') {
            steps {
                sh '''
                    docker run --rm \
                      --ipc=host \
                      --init \
                      -e CI=true \
                      ${IMAGE_NAME}:${BUILD_NUMBER}
                '''
            }
        }
    }

    post {
        success {
            echo 'All Playwright tests passed!'
        }
        failure {
            echo 'Pipeline failed. Check the test logs.'
        }
    }
}
