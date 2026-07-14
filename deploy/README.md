# EC2 deployment

## Runtime layout

- Repository: `/opt/aira/codebase/aira-panel`
- Isolated Node runtime: `/opt/aira/runtime/node` (Node 20.9+)
- Service: `aira-panel.service`
- Listen address: `127.0.0.1:3000`
- Public path: `/email-analyzer/` on `dev-aira.novacommunicate.com`
- Upstream ML service: `http://127.0.0.1:8000`

## Build

```bash
cd /opt/aira/codebase/aira-panel
/opt/aira/runtime/node/bin/npm ci
/opt/aira/runtime/node/bin/npm run build
cp -r public .next/standalone/
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/
```

## Install service

```bash
sudo cp deploy/aira-panel.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now aira-panel
sudo systemctl status aira-panel --no-pager
```

Install the complete reviewed nginx configuration, then validate before reloading:

```bash
sudo cp deploy/aira-ui.conf /etc/nginx/conf.d/aira-ui.conf
sudo nginx -t
sudo systemctl reload nginx
```

`deploy/nginx-email-analyzer.conf` is also provided as a location-only snippet
when the target environment maintains its nginx server block elsewhere.

## Verification

```bash
curl -fsS http://127.0.0.1:3000/ >/dev/null
curl -fsS -H 'Host: dev-aira.novacommunicate.com' \
  http://127.0.0.1/email-analyzer/ >/dev/null
journalctl -u aira-panel -n 100 --no-pager
```

## Rollback

Check out the previous known-good commit, rebuild, and restart only this service:

```bash
cd /opt/aira/codebase/aira-panel
git checkout <known-good-commit>
/opt/aira/runtime/node/bin/npm ci
/opt/aira/runtime/node/bin/npm run build
cp -r public .next/standalone/
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/
sudo systemctl restart aira-panel
```
