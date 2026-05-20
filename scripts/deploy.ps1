param(
  [string]$HostName = "168.107.61.208",
  [string]$User = "ubuntu",
  [string]$KeyPath = "$env:USERPROFILE\.ssh\ssh-key-2026-04-28.key"
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$archive = Join-Path $env:TEMP "dalnim-game-dist.tar.gz"
$remote = "$User@$HostName"
$sshOptions = @(
  "-i", $KeyPath,
  "-o", "BatchMode=yes",
  "-o", "StrictHostKeyChecking=accept-new",
  "-o", "ConnectTimeout=30",
  "-o", "ConnectionAttempts=1",
  "-o", "ServerAliveInterval=30",
  "-o", "ServerAliveCountMax=4"
)

function Write-Step {
  param([string]$Message)
  Write-Host "==> $Message"
}

function Invoke-CheckedSsh {
  param(
    [string]$Command
  )

  ssh @sshOptions $remote $Command
  if ($LASTEXITCODE -ne 0) {
    throw "Remote SSH command failed with exit code ${LASTEXITCODE}: $Command"
  }
}

Push-Location $root
try {
  Write-Step "Building production bundle"
  npm.cmd run build
  if (Test-Path -LiteralPath $archive) {
    Remove-Item -LiteralPath $archive -Force
  }
  Write-Step "Packing dist to $archive"
  tar -czf $archive -C dist .

  Write-Step "Checking SSH access to $remote"
  Invoke-CheckedSsh "echo ssh-ok"

  Write-Step "Installing nginx and Node.js if needed"
  Invoke-CheckedSsh "if ! command -v nginx >/dev/null 2>&1 || ! command -v node >/dev/null 2>&1; then sudo apt-get update && sudo DEBIAN_FRONTEND=noninteractive apt-get install -y nginx nodejs; fi"
  Write-Step "Preparing remote web root"
  Invoke-CheckedSsh "sudo mkdir -p /var/www/dalnim-game && sudo chown -R ${User}:${User} /var/www/dalnim-game"
  Write-Step "Preparing remote API directories"
  Invoke-CheckedSsh "sudo mkdir -p /opt/dalnim-game/server /var/lib/dalnim-game /etc/dalnim-game && sudo chown -R ${User}:${User} /opt/dalnim-game/server /var/lib/dalnim-game"
  Write-Step "Uploading bundle"
  scp @sshOptions $archive "${remote}:/tmp/dalnim-game-dist.tar.gz"
  Write-Step "Uploading rankings API"
  scp @sshOptions (Join-Path $root "server/rankings-api.mjs") "${remote}:/tmp/rankings-api.mjs"
  Write-Step "Extracting bundle"
  Invoke-CheckedSsh "rm -rf /var/www/dalnim-game/* && tar -xzf /tmp/dalnim-game-dist.tar.gz -C /var/www/dalnim-game && rm /tmp/dalnim-game-dist.tar.gz"
  Write-Step "Installing rankings API"
  Invoke-CheckedSsh "mv /tmp/rankings-api.mjs /opt/dalnim-game/server/rankings-api.mjs && if [ ! -f /etc/dalnim-game/rankings.env ]; then SECRET=`$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n'); sudo tee /etc/dalnim-game/rankings.env >/dev/null <<EOF
RANKINGS_PORT=4174
RANKINGS_DATA_PATH=/var/lib/dalnim-game/rankings.json
ANALYTICS_DATA_PATH=/var/lib/dalnim-game/analytics-events.ndjson
RANKINGS_SECRET=`$SECRET
EOF
sudo chmod 600 /etc/dalnim-game/rankings.env
fi
if ! sudo grep -q '^ANALYTICS_DATA_PATH=' /etc/dalnim-game/rankings.env; then echo 'ANALYTICS_DATA_PATH=/var/lib/dalnim-game/analytics-events.ndjson' | sudo tee -a /etc/dalnim-game/rankings.env >/dev/null; fi
sudo tee /etc/systemd/system/dalnim-rankings.service >/dev/null <<'EOF'
[Unit]
Description=Dalnim Game Rankings API
After=network.target

[Service]
EnvironmentFile=/etc/dalnim-game/rankings.env
ExecStart=/usr/bin/node /opt/dalnim-game/server/rankings-api.mjs
Restart=always
RestartSec=3
User=${User}
Group=${User}
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now dalnim-rankings && sudo systemctl restart dalnim-rankings"
  Write-Step "Writing nginx site config"
  Invoke-CheckedSsh "sudo tee /etc/nginx/conf.d/dalnim-game.conf >/dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name _;
    root /var/www/dalnim-game;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:4174/api/;
        proxy_http_version 1.1;
        proxy_set_header Host `$host;
        proxy_set_header X-Real-IP `$remote_addr;
        proxy_set_header X-Forwarded-For `$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto `$scheme;
    }

    location / {
        try_files `$uri `$uri/ /index.html;
    }
}
EOF
if [ -e /etc/nginx/sites-enabled/default ]; then sudo rm -f /etc/nginx/sites-enabled/default; fi
sudo nginx -t && sudo systemctl enable --now nginx && sudo systemctl restart nginx"
  Write-Step "Opening Ubuntu firewall for HTTP"
  Invoke-CheckedSsh "if command -v ufw >/dev/null 2>&1 && sudo ufw status | grep -q active; then sudo ufw allow 'Nginx HTTP'; fi; sudo iptables -C INPUT -p tcp -m state --state NEW -m tcp --dport 80 -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p tcp -m state --state NEW -m tcp --dport 80 -j ACCEPT; sudo DEBIAN_FRONTEND=noninteractive apt-get install -y iptables-persistent >/dev/null; sudo netfilter-persistent save"
  Write-Host "Deployed to http://$HostName/"
}
finally {
  Pop-Location
}
