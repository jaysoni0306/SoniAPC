#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$PROJECT_ROOT/.journeo-logs"
mkdir -p "$LOG_DIR"

ENV_FILE="$PROJECT_ROOT/.env"
if [[ -f "$ENV_FILE" ]]; then
  # Export variables defined in .env so all child services pick them up
  set -a
  source "$ENV_FILE"
  set +a
else
  echo "Warning: $ENV_FILE not found. Services expect MONGODB_URI to be set." >&2
fi

command -v mvn >/dev/null 2>&1 || {
  echo "mvn (Maven) is required on your PATH" >&2
  exit 1
}

command -v npm >/dev/null 2>&1 || {
  echo "npm is required on your PATH" >&2
  exit 1
}

if ! command -v bash >/dev/null 2>&1; then
  echo "bash is required to launch commands" >&2
  exit 1
fi

declare -A SERVICE_DIRS=(
  [tourism-core-service]="$PROJECT_ROOT/backend/tourism-core-service"
  [itinerary-service]="$PROJECT_ROOT/backend/itinerary-service"
  [api-gateway]="$PROJECT_ROOT/backend/api-gateway"
  [frontend]="$PROJECT_ROOT/frontend"
)

declare -A SERVICE_COMMANDS=(
  [tourism-core-service]="mvn spring-boot:run"
  [itinerary-service]="mvn spring-boot:run"
  [api-gateway]="mvn spring-boot:run"
  [frontend]="npm run dev -- --host"
)

SERVICE_ORDER=(tourism-core-service itinerary-service api-gateway frontend)
PIDS=()
declare -A PID_NAMES=()

cleanup() {
  if [[ ${#PIDS[@]} -gt 0 ]]; then
    echo -e "\nShutting down Journeo services..."
  fi
  for pid in "${PIDS[@]}"; do
    if kill -0 "$pid" >/dev/null 2>&1; then
      kill "$pid" >/dev/null 2>&1 || true
      wait "$pid" 2>/dev/null || true
    fi
  done
}

trap cleanup EXIT INT TERM

start_service() {
  local name="$1"
  local workdir="${SERVICE_DIRS[$name]}"
  local command="${SERVICE_COMMANDS[$name]}"
  local log_file="$LOG_DIR/$name.log"

  if [[ ! -d "$workdir" ]]; then
    echo "Skipping $name. Directory $workdir not found." >&2
    return
  fi

  echo "→ Starting $name (logs: $log_file)"
  (
    cd "$workdir"
    printf "[%s] Starting %s with '%s'\n" "$(date -Is)" "$name" "$command" >> "$log_file"
    exec bash -lc "$command"
  ) >> "$log_file" 2>&1 &

  local pid=$!
  PIDS+=("$pid")
  PID_NAMES["$pid"]="$name"
}

for service in "${SERVICE_ORDER[@]}"; do
  start_service "$service"
  sleep 1
done

echo "\nAll services launched. Tail logs with 'tail -f $LOG_DIR/<service>.log'."
echo "Frontend runs at http://localhost:5173"
echo "Press Ctrl+C to stop everything."

while ((${#PIDS[@]} > 0)); do
  wait -n || true
  for idx in "${!PIDS[@]}"; do
    pid="${PIDS[$idx]}"
    if ! kill -0 "$pid" >/dev/null 2>&1; then
      name="${PID_NAMES[$pid]:-unknown}"
      echo "\n$name exited. Check $LOG_DIR/$name.log"
      unset 'PID_NAMES[$pid]'
      unset 'PIDS[idx]'
    fi
  done
  # Re-index array to avoid sparse indexes
  if ((${#PIDS[@]} > 0)); then
    PIDS=(${PIDS[@]})
  else
    PIDS=()
  fi
done
