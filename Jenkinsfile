
pipeline {
    agent any

    environment {
        IMAGE_NAME = 'playwright-automation'
        APP_IMAGE_NAME = 'shopease-app'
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
                    set +e

                    CONTAINER_NAME="playwright-tests-${BUILD_NUMBER}"

                    mkdir -p "$WORKSPACE/playwright-report"

                    docker create \
                      --name "$CONTAINER_NAME" \
                      --ipc=host \
                      --init \
                      -e CI=true \
                      ${IMAGE_NAME}:${BUILD_NUMBER}

                    CREATE_EXIT_CODE=$?

                    if [ "$CREATE_EXIT_CODE" -ne 0 ]; then
                        exit "$CREATE_EXIT_CODE"
                    fi

                    docker start -a "$CONTAINER_NAME"
                    TEST_EXIT_CODE=$?

                    docker cp \
                      "$CONTAINER_NAME:/app/playwright-report/." \
                      "$WORKSPACE/playwright-report/"

                    COPY_EXIT_CODE=$?

                    docker rm "$CONTAINER_NAME"

                    if [ "$TEST_EXIT_CODE" -ne 0 ]; then
                        exit "$TEST_EXIT_CODE"
                    fi

                    exit "$COPY_EXIT_CODE"
                '''
            }
        }

        stage('Build Application Image') {
            steps {
                sh 'docker build -f Dockerfile.app -t ${APP_IMAGE_NAME}:${BUILD_NUMBER} .'
            }
        }

        stage('Deploy Application') {
            steps {
                sh '''
                    docker rm -f shopease-app || true

                    docker run -d \
                      --restart unless-stopped \
                      --name shopease-app \
                      -p 8081:80 \
                      ${APP_IMAGE_NAME}:${BUILD_NUMBER}
                '''
            }
        }

        stage('Verify Deployment') {
            steps {
                sh 'docker exec shopease-app wget -q -O - http://127.0.0.1/'
                echo 'ShopEase application deployed and verified!'
            }
        }
    }

    post {
        always {
            publishHTML(target: [
                reportDir: 'playwright-report',
                reportFiles: 'index.html',
                reportName: 'Playwright HTML Report',
                keepAll: true,
                alwaysLinkToLastBuild: true,
                allowMissing: true
            ])
        }

        success {
            echo 'CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the test logs and HTML report.'
        }
    }
}
