#!/bin/sh
# Creates Revion buckets (idempotent). See ADR-0004.
#  - revion-public : site media (blog images etc.), anonymous read
#  - revion-private: customer uploads; quarantine/ prefix expires after 1 day
set -eu
export PATH="/opt/bitnami/minio-client/bin:$PATH"
export MC_CONFIG_DIR=/tmp/mc

mc alias set local http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null

mc mb --ignore-existing local/revion-public
mc mb --ignore-existing local/revion-private

mc anonymous set download local/revion-public
mc anonymous set none local/revion-private

# Unscanned uploads never live longer than a day.
if ! mc ilm rule ls local/revion-private 2>/dev/null | grep -q "quarantine/"; then
  mc ilm rule add --prefix "quarantine/" --expire-days 1 local/revion-private
fi

# Browser uploads (presigned POST) from the local web app.
cat > /tmp/cors.xml <<'XML'
<CORSConfiguration>
  <CORSRule>
    <AllowedOrigin>http://localhost:3500</AllowedOrigin>
    <AllowedMethod>POST</AllowedMethod>
    <AllowedHeader>*</AllowedHeader>
    <MaxAgeSeconds>600</MaxAgeSeconds>
  </CORSRule>
</CORSConfiguration>
XML
mc cors set local/revion-private /tmp/cors.xml 2>/dev/null || echo "cors: not supported by this MinIO build, set MINIO_API_CORS_ALLOW_ORIGIN instead"

echo "minio-init: buckets ready"
