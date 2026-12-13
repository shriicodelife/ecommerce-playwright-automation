pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'GitHub repository checked out successfully!'
            }
        }

        stage('Verify Project') {
            steps {
                echo 'Playwright automation project is ready.'
            }
        }

        stage('Pipeline Complete') {
            steps {
                echo 'Jenkins CI pipeline completed successfully!'
            }
        }
    }
}
