
#!/usr/bin/env bash
set -Eeuo pipefail

# ==========================================
# PRODUCTION CONFIGURATION
# ==========================================

REMOTE_USER="ubuntu"
REMOTE_HOST="54.252.241.162"
REMOTE_DIR="/home/ubuntu/dm-tech-server"

APP_NAME="DM-TECH-SERVER"
ENTRY_FILE="dist/server.js"

# SSH PRIVATE KEY
SSH_KEY_PATH="$HOME/Downloads/LightsailDefaultKey-ap-southeast-2.pem"

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

SSH_OPTS=(
    -i "$SSH_KEY_PATH"
    -o IdentitiesOnly=yes
    -o BatchMode=yes
    -o ConnectTimeout=15
    -o StrictHostKeyChecking=accept-new
)

SSH_TARGET="$REMOTE_USER@$REMOTE_HOST"

echo "======================================"
echo " MLM_SERVER PRODUCTION DEPLOYMENT"
echo "======================================"

# ==========================================
# 1. CHECK REQUIREMENTS
# ==========================================

for cmd in ssh rsync; do
    command -v "$cmd" >/dev/null 2>&1 || {
        echo "ERROR: $cmd is not installed."
        exit 1
    }
done

[ -f "$SSH_KEY_PATH" ] || {
    echo "ERROR: SSH private key not found: $SSH_KEY_PATH"
    exit 1
}

[ -f "$PROJECT_DIR/package.json" ] || {
    echo "ERROR: package.json not found."
    exit 1
}

if node -e "process.exit(require('$PROJECT_DIR/package.json').scripts?.build ? 0 : 1)"; then
    echo "Building local dist bundle..."
    npm --prefix "$PROJECT_DIR" run build
fi

[ -f "$PROJECT_DIR/$ENTRY_FILE" ] || {
    echo "ERROR: $ENTRY_FILE not found."

    exit 1
}

# ==========================================
# 2. TEST SSH CONNECTION
# ==========================================
echo "[1/5] Connecting using SSH key..."

ssh "${SSH_OPTS[@]}" "$SSH_TARGET" \
    "echo 'SSH key authentication successful'"

# ==========================================
# 3. PREPARE SERVER
# ==========================================

echo "[2/5] Preparing production directory..."

ssh "${SSH_OPTS[@]}" "$SSH_TARGET" \
    "mkdir -p '$REMOTE_DIR'"

# ==========================================
# 4. UPLOAD BACKEND
# ==========================================

echo "[3/5] Uploading backend files..."

rsync -avz \
    --exclude='.git/' \
    --exclude='node_modules/' \
    --exclude='.env' \
    --exclude='.env.*' \
    --exclude='*.log' \
    --exclude='coverage/' \
    -e "ssh -i $SSH_KEY_PATH -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=accept-new" \
    "$PROJECT_DIR/" \
    "$SSH_TARGET:$REMOTE_DIR/"

# ==========================================
# COPY NOTIFICATION KEYS TO THE SERVER .env
# ==========================================
# Only these names are copied, and only when the server has no value for them yet.
# Everything else in the server .env (database, Cashfree, ...) is never touched.
# To change a key later, edit the .env on the server itself.

ENV_NAMES="VAPID_PUBLIC_KEY|VAPID_PRIVATE_KEY|VAPID_SUBJECT"
ENV_NAMES="$ENV_NAMES|TELEGRAM_BOT_TOKEN|TELEGRAM_CHAT_ID|NOTIFICATION_CHANNEL"
ENV_NAMES="$ENV_NAMES|WHATSAPP_TOKEN|WHATSAPP_PHONE_NUMBER_ID|WHATSAPP_TEMPLATE|WHATSAPP_TEMPLATE_LANG|NOTIFY_PHONE"

if [ -f "$PROJECT_DIR/.env" ]; then
    echo "Copying new notification keys to the server .env..."
    # The values go through the encrypted connection's input, so they are not shown in any command.
    { grep -E "^($ENV_NAMES)=.+" "$PROJECT_DIR/.env" || true; } |
        ssh "${SSH_OPTS[@]}" "$SSH_TARGET" "
            set -eu
            cd '$REMOTE_DIR'
            touch .env
            saved=no
            while IFS= read -r line; do
                name=\${line%%=*}
                if grep -qE \"^\$name=.+\" .env; then continue; fi
                if [ \$saved = no ]; then (umask 077; cp .env .env.before-deploy); saved=yes; fi
                printf '\n%s\n' \"\$line\" >> .env
                echo \"  added \$name\"
            done
        "
fi

# ==========================================
# 5. INSTALL AND RESTART APPLICATION
# ==========================================

echo "[4/5] Installing dependencies and restarting PM2..."

ssh "${SSH_OPTS[@]}" "$SSH_TARGET" bash -s -- \
    "$REMOTE_DIR" "$APP_NAME" "$ENTRY_FILE" <<'REMOTE_SCRIPT'

set -Eeuo pipefail

REMOTE_DIR="$1"
APP_NAME="$2"
ENTRY_FILE="$3"

cd "$REMOTE_DIR"

# Load NVM
export NVM_DIR="$HOME/.nvm"

if [ -s "$NVM_DIR/nvm.sh" ]; then
    source "$NVM_DIR/nvm.sh"
fi

echo "Node: $(node -v)"
echo "NPM: $(npm -v)"

# Install dependencies
if [ -f package-lock.json ]; then
    npm ci
else
    npm install
fi

# Build if build script exists
if node -e "process.exit(require('./package.json').scripts?.build ? 0 : 1)"; then
    npm run build
fi

# Remove development dependencies
npm prune --omit=dev

# Check PM2
command -v pm2 >/dev/null 2>&1 || {
    echo "ERROR: PM2 is not installed."
    exit 1
}

# Start or restart application
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
    pm2 restart "$APP_NAME" --update-env
else
    pm2 start "$ENTRY_FILE" --name "$APP_NAME"
fi

pm2 save

echo "Deployment completed on production server."

REMOTE_SCRIPT

# ==========================================
# 6. FINAL STATUS
# ==========================================

echo "[5/5] Checking application status..."

ssh "${SSH_OPTS[@]}" "$SSH_TARGET" \
    'export NVM_DIR="$HOME/.nvm"; source "$NVM_DIR/nvm.sh"; pm2 status'

echo "======================================"
echo " DEPLOYMENT SUCCESSFUL!"
echo "======================================"
