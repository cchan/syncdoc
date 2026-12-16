upstream syncdoc_clive_io_upstream {
  server 127.0.0.1:3001;
  keepalive 8; # will this prevent more than 8 users simultaneously?
}

# Per-visitor limits (keyed on the real client IP, see set_real_ip_from below).
limit_conn_zone $binary_remote_addr zone=syncdoc_conn:1m;
limit_conn_zone $server_name zone=syncdoc_total:64k;
limit_req_zone $binary_remote_addr zone=syncdoc_req:1m rate=10r/s;

map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}

server {
    listen 443 http2 ssl;
    listen [::]:443 http2 ssl;
    listen 127.0.0.1:8080; # cloudflared

    server_name syncdoc.clive.io;

    # Visitors arrive via cloudflared on 127.0.0.1; take their IP from Cloudflare's header.
    set_real_ip_from 127.0.0.1;
    real_ip_header CF-Connecting-IP;

    limit_req zone=syncdoc_req burst=40 nodelay;

    add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' https: data:; connect-src 'self' wss://syncdoc.clive.io; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'none'" always;
    add_header X-Frame-Options DENY always;
    add_header Referrer-Policy no-referrer always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    add_header Cross-Origin-Opener-Policy same-origin always;

    sendfile on;

    root /home/clive/code/syncdoc/static;

    error_page 404 /404.html;

    location = / {
    }
    location /static/ {
        root /home/clive/code/syncdoc/;
        expires 1d;
    }

    location /ws/ {
        # Only the syncdoc page itself may open the websocket (blocks cross-site websocket use).
        if ($http_origin != "https://syncdoc.clive.io") {
            return 403;
        }
        limit_conn syncdoc_conn 20;
        limit_conn syncdoc_total 300;
        proxy_pass http://syncdoc_clive_io_upstream/ws/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }

    location ~ ^/[a-zA-Z0-9\_\-]+$ {
        proxy_pass http://syncdoc_clive_io_upstream;
    }

    #client_max_body_size 100k; # or does this interfere with long ws sessions?
    #client_body_timeout 120s;
}
