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

                    if (env.HAS_NEW_COMMIT == 'true') {
                        env.RELEASE_NOTES = (deployedSha == 'none')
                            ? "• ${sh(script: "git log -1 --pretty=format:'%s'", returnStdout: true).trim()}"
                            : sh(script: "git log --pretty=format:'• %s' ${deployedSha}..${latestSha}", returnStdout: true).trim()
                    }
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

        stage('Run testRigor tests') {
            when {
                allOf {
                    environment name: 'HAS_NEW_COMMIT', value: 'true'
                    environment name: 'DEPLOY_BRANCH', value: 'qa'
                }
            }
            steps {
                withCredentials([string(credentialsId: 'testrigor-token', variable: 'TESTRIGOR_TOKEN')]) {
                    timeout(time: 20, unit: 'MINUTES') {
                        sh '''
                            curl -X POST \
                              -H "Content-type: application/json" \
                              -H "auth-token: ${TESTRIGOR_TOKEN}" \
                              --data '{"forceCancelPreviousTesting":true}' \
                              https://api.testrigor.com/api/v1/apps/g7oqDXirkmGwZYghQ/retest

                            sleep 10

                            while true
                            do
                              echo " "
                              echo "==================================="
                              echo " Checking testRigor run status"
                              echo "==================================="
                              response=$(curl -i -o - -s -X GET "https://api.testrigor.com/api/v1/apps/g7oqDXirkmGwZYghQ/status" -H "auth-token: ${TESTRIGOR_TOKEN}" -H "Accept: application/json")
                              code=$(echo "$response" | grep HTTP | awk '{print $2}')
                              body=$(echo "$response" | sed -n '/{/,/}/p')
                              echo "Status code: " $code
                              echo "Response: " $body
                              case $code in
                                4*|5*)
                                  echo "Error calling API"
                                  exit 1
                                  ;;
                                200)
                                  echo "Test finished successfully"
                                  exit 0
                                  ;;
                                227|228)
                                  echo "Test is not finished yet"
                                  ;;
                                229)
                                  echo "Test canceled"
                                  exit 1
                                  ;;
                                230)
                                  echo "Test finished but failed"
                                  exit 1
                                  ;;
                                *)
                                  echo "Unknown status"
                                  exit 1
                                esac
                              sleep 10
                            done
                        '''
                    }
                }
            }
        }
    }

    post {
        failure {
            slackSend(
                color: 'danger',
                message: "❌ *${env.DEPLOY_BRANCH}* build failed: ${env.JOB_NAME} #${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
            )
        }
        fixed {
            slackSend(
                color: 'good',
                message: "✅ *${env.DEPLOY_BRANCH}* back to normal: ${env.JOB_NAME} #${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
            )
        }
        success {
            script {
                if (env.DEPLOY_BRANCH == 'qa' && env.HAS_NEW_COMMIT == 'true') {
                    slackSend(
                        color: 'good',
                        message: ":clipboard: *Release Notes — ${env.JOB_NAME} #${env.BUILD_NUMBER}*\n*Story and Crosscuts to test in QA environment:*\n${env.RELEASE_NOTES}\n(<${env.BUILD_URL}|Open>)"
                    )
                }
            }
        }
    }
}
