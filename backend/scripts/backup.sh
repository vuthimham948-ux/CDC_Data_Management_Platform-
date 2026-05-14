#!/bin/bash
# CDC Platform - Automated PostgreSQL Backup Script
# Usage: ./scripts/backup.sh [backup-dir] [retention-days]

set -euo pipefail

BACKUP_DIR="${1:-./backups}"
RETENTION_DAYS="${2:-30}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="${POSTGRES_DB:-cdc_platform}"
DB_USER="${POSTGRES_USER:-cdc_user}"
DB_PASSWORD="${POSTGRES_PASSWORD:-cdc_password}"
DB_HOST="${POSTGRES_HOST:-localhost}"
DB_PORT="${POSTGRES_PORT:-5432}"

mkdir -p "$BACKUP_DIR"

DUMP_FILE="${BACKUP_DIR}/cdc_${DB_NAME}_${TIMESTAMP}.sql.gz"
LOG_FILE="${BACKUP_DIR}/backup.log"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"
}

log "Starting backup of $DB_NAME@$DB_HOST:$DB_PORT"

export PGPASSWORD="$DB_PASSWORD"
pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
  --format=custom \
  --verbose \
  --no-owner \
  --compress=9 \
  -f "$DUMP_FILE" 2>> "$LOG_FILE"

if [ $? -eq 0 ]; then
  FILESIZE=$(du -h "$DUMP_FILE" | cut -f1)
  log "Backup completed: $DUMP_FILE ($FILESIZE)"
else
  log "ERROR: Backup failed!"
  exit 1
fi

# Retention: remove files older than RETENTION_DAYS
log "Cleaning up backups older than $RETENTION_DAYS days"
find "$BACKUP_DIR" -name "cdc_${DB_NAME}_*.sql.gz" -type f -mtime "+$RETENTION_DAYS" -delete

# Keep latest backup outside retention for safety
LATEST_COUNT=$(find "$BACKUP_DIR" -name "cdc_${DB_NAME}_*.sql.gz" -type f | wc -l)
log "Current backups: $LATEST_COUNT files in $BACKUP_DIR"
log "Backup process completed successfully"

unset PGPASSWORD
