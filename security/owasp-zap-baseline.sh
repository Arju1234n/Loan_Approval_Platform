#!/usr/bin/env bash
set -euo pipefail

# OWASP ZAP Baseline Scan for CreditWise Frontend and Backend API
# Requires Docker (`ghcr.io/zaproxy/zaproxy:stable`) and running target services.

TARGET_API_URL="${TARGET_API_URL:-http://host.docker.internal:5000}"
TARGET_WEB_URL="${TARGET_WEB_URL:-http://host.docker.internal:5173}"
REPORT_DIR="${REPORT_DIR:-./security/reports}"

mkdir -p "${REPORT_DIR}"

echo "Running OWASP ZAP baseline scan against API: ${TARGET_API_URL}"
docker run --rm -v "$(pwd)/${REPORT_DIR}:/zap/wrk:rw" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t "${TARGET_API_URL}/health" \
  -r zap-api-report.html || true

echo "Running OWASP ZAP baseline scan against Frontend: ${TARGET_WEB_URL}"
docker run --rm -v "$(pwd)/${REPORT_DIR}:/zap/wrk:rw" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t "${TARGET_WEB_URL}" \
  -r zap-web-report.html || true

echo "Reports written to ${REPORT_DIR}"
