pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        DEPLOY_BRANCH = "${env.GIT_BRANCH?.replaceFirst('^origin/', '')}"
        DEPLOY_DIR = "/home/ec2-user/tockertick-${env.GIT_BRANCH?.replaceFirst('^origin/', '')}"
    }

    stages {
        stage('Check for changes') {
            steps {
                script {
                    def latestSha = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
                    def deployedSha = sh(
                        script: "cd ${env.DEPLOY_DIR} && git rev-parse HEAD 2>/dev/null || echo none",
                        returnStdout: true
                    ).trim()
                    env.HAS_NEW_COMMIT = (latestSha != deployedSha) ? 'true' : 'false'
                    echo "Branch: ${env.DEPLOY_BRANCH} | Latest commit: ${latestSha} | Currently deployed: ${deployedSha} | New commit: ${env.HAS_NEW_COMMIT}"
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

        stage('Deploy') {
            when { environment name: 'HAS_NEW_COMMIT', value: 'true' }
            steps {
                withCredentials([usernamePassword(credentialsId: 'github-pat', usernameVariable: 'GIT_USER', passwordVariable: 'GIT_TOKEN')]) {
                    sh '''
                        cd ${DEPLOY_DIR}
                        git fetch https://${GIT_USER}:${GIT_TOKEN}@github.com/cs691-Capstone/TokerTik.git ${DEPLOY_BRANCH}
                        git reset --hard FETCH_HEAD
                        docker compose up -d --build -V server client
                    '''
                }
            }
        }
    }
}
