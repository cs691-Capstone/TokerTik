pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    stages {
        stage('Server: Install') {
            steps {
                dir('server') {
                    sh 'npm install'
                }
            }
        }
        stage('Client: Install & Build') {
            steps {
                dir('client') {
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }
    }
}
