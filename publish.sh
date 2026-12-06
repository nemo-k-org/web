#!/bin/bash

REMOTE_SERVER=$1
REMOTE_PATH=$2
REMOTE_DIR=$3

if [ -f build-temp.zip ]; then rm build-temp.zip; fi
cd build
if [ -L build ]; then rm build; fi
zip -ry9q ../build-temp.zip *                                                          || { echo "Creating build-temp.zip"; exit 1; }
cd ..

ssh ${REMOTE_SERVER} rm -fR ${REMOTE_PATH}/${REMOTE_DIR}.new/
ssh ${REMOTE_SERVER} mkdir -p ${REMOTE_PATH}/${REMOTE_DIR}.new/cgi-bin/                || { echo "Creating new remote directory ${REMOTE_DIR}.new/cgi-bin/ failed"; exit 1; }
scp build-temp.zip ${REMOTE_SERVER}:${REMOTE_PATH}                                     || { echo "Copying build-temp.zip to remote directory failed"; exit 1; }
ssh ${REMOTE_SERVER} unzip -q ${REMOTE_PATH}/build-temp.zip -d ${REMOTE_PATH}/${REMOTE_DIR}.new/          || { echo "Unzipping build-temp.zip"; exit 1; }
ssh ${REMOTE_SERVER} rm ${REMOTE_PATH}/build-temp.zip
rm build-temp.zip
ssh ${REMOTE_SERVER} rm -fR ${REMOTE_PATH}/${REMOTE_DIR}.old/
ssh ${REMOTE_SERVER} mv ${REMOTE_PATH}/${REMOTE_DIR}/ ${REMOTE_PATH}/${REMOTE_DIR}.old/   || { echo "Moving remote ${REMOTE_DIR}/ to ${REMOTE_DIR}.old/ failed"; exit 1; }
ssh ${REMOTE_SERVER} mv ${REMOTE_PATH}/${REMOTE_DIR}.new/ ${REMOTE_PATH}/${REMOTE_DIR}    || { echo "Moving remote ${REMOTE_DIR}.new/ to ${REMOTE_DIR}/ failed"; exit 1; }
