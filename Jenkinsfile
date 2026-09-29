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

        stage('Deploy to dev') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'github-pat', usernameVariable: 'GIT_USER', passwordVariable: 'GIT_TOKEN')]) {
                    sh '''
                        cd /home/ec2-user/tockertick-dev
                        git fetch https://${GIT_USER}:${GIT_TOKEN}@github.com/cs691-Capstone/TokerTik.git dev
                        git reset --hard FETCH_HEAD
                        docker compose up -d --build -V server client
                    '''
                }
            }
        }
    }
}
