#!/bin/sh
# Creates ZARF Akustik buckets (idempotent). See ADR-0004.
#  - zarf-public : site media (blog images etc.), anonymous read
#  - zarf-private: customer uploads; quarantine/ prefix expires after 1 day
set -eu
export PATH="/opt/bitnami/minio-client/bin:$PATH"
export MC_CONFIG_DIR=/tmp/mc

mc alias set local http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null

mc mb --ignore-existing local/zarf-public
mc mb --ignore-existing local/zarf-private

mc anonymous set download local/zarf-public
mc anonymous set none local/zarf-private

# Unscanned uploads never live longer than a day.
if ! mc ilm rule ls local/zarf-private 2>/dev/null | grep -q "quarantine/"; then
  mc ilm rule add --prefix "quarantine/" --expire-days 1 local/zarf-private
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
mc cors set local/zarf-private /tmp/cors.xml 2>/dev/null || echo "cors: not supported by this MinIO build, set MINIO_API_CORS_ALLOW_ORIGIN instead"

echo "minio-init: buckets ready"
