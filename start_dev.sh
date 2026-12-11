#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
cd /home/subhash/mahi/frontend
npm run dev -- --host 0.0.0.0 --port 5173
