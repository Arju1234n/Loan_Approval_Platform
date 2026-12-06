#!/usr/bin/env bash
set -euo pipefail

# Build, push to Amazon ECR, and roll out updated ECS Fargate services.
# Requires authenticated AWS CLI v2 and pre-created ECR repositories + ECS cluster.

AWS_REGION="${AWS_REGION:-ap-south-1}"
ENVIRONMENT="${ENVIRONMENT:-production}"
ECS_CLUSTER="${ECS_CLUSTER:-creditwise-${ENVIRONMENT}}"
IMAGE_TAG="${IMAGE_TAG:-$(git rev-parse --short HEAD 2>/dev/null || echo latest)}"

AWS_ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

aws ecr get-login-password --region "${AWS_REGION}" | \
  docker login --username AWS --password-stdin "${ECR_REGISTRY}"

for svc in frontend backend ml-service; do
  repo="creditwise-${ENVIRONMENT}-${svc}"
  if [ "${svc}" = "frontend" ]; then
    docker build --target production -t "${ECR_REGISTRY}/${repo}:${IMAGE_TAG}" "./${svc}"
  else
    docker build -t "${ECR_REGISTRY}/${repo}:${IMAGE_TAG}" "./${svc}"
  fi
  docker push "${ECR_REGISTRY}/${repo}:${IMAGE_TAG}"
done

for ecs_svc in ml-service backend frontend; do
  aws ecs update-service \
    --region "${AWS_REGION}" \
    --cluster "${ECS_CLUSTER}" \
    --service "${ecs_svc}" \
    --force-new-deployment >/dev/null
  echo "Triggered ECS rollout for ${ecs_svc}"
done
