# Production mixed Node.js 20 + Python 3 Scikit-learn image for Railway (Root Directory: backend)
FROM node:20-bookworm-slim

ENV NODE_ENV=production \
    PORT=5000 \
    ML_SERVICE_URL=embedded \
    PYTHON_BIN=/opt/venv/bin/python3 \
    UPLOAD_DIR=/app/uploads \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 \
      python3-venv \
      python3-pip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Node.js production dependencies first for Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Install Python ML dependencies into an isolated venv
COPY ml/requirements.txt ./ml/requirements.txt
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir --upgrade pip \
    && /opt/venv/bin/pip install --no-cache-dir -r ./ml/requirements.txt

# Copy backend source, seed script, and embedded ML module (including models/)
COPY src ./src
COPY ml ./ml
COPY seed.js ./seed.js

# Guarantee trained Scikit-learn model artifacts are present even if not pre-generated
RUN test -f ./ml/models/loan_pipeline.pkl -a -f ./ml/models/feature_columns.pkl \
    || (cd ./ml && /opt/venv/bin/python3 -m training.train)

# Ensure default upload directory exists cleanly (overridden when Railway Persistent Volume is mounted)
RUN mkdir -p /app/uploads

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/api/v1/system/health').then((r) => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1));"

CMD ["sh", "-c", "mkdir -p \"${UPLOAD_DIR:-/app/uploads}\" && exec node src/server.js"]
