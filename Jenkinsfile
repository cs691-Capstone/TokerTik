pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    stages {
        stage('Check for changes') {
            steps {
                script {
                    def latestSha = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
                    def deployedSha = sh(
                        script: 'cd /home/ec2-user/tockertick-dev && git rev-parse HEAD 2>/dev/null || echo none',
                        returnStdout: true
                    ).trim()
                    env.HAS_NEW_COMMIT = (latestSha != deployedSha) ? 'true' : 'false'
                    echo "Latest commit: ${latestSha} | Currently deployed: ${deployedSha} | New commit: ${env.HAS_NEW_COMMIT}"
                }
            }
        }

        stage('Server: Install') {
            when { environment name: 'HAS_NEW_COMMIT', value: 'true' }
            steps {
                dir('server') {
                    sh 'npm install'
                }
            }
        }
        stage('Client: Install & Build') {
            when { environment name: 'HAS_NEW_COMMIT', value: 'true' }
            steps {
                dir('client') {
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }

        stage('Deploy to dev') {
            when { environment name: 'HAS_NEW_COMMIT', value: 'true' }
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
