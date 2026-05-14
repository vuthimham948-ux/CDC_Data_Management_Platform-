#!/bin/bash
# CDC Platform - PostgreSQL Restore Script
# Usage: ./scripts/restore.sh <backup-file>

set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <backup-file>"
  echo "Example: $0 ./backups/cdc_cdc_platform_20250101_120000.sql.gz"
  exit 1
fi

BACKUP_FILE="$1"
DB_NAME="${POSTGRES_DB:-cdc_platform}"
DB_USER="${POSTGRES_USER:-cdc_user}"
DB_PASSWORD="${POSTGRES_PASSWORD:-cdc_password}"
DB_HOST="${POSTGRES_HOST:-localhost}"
DB_PORT="${POSTGRES_PORT:-5432}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "ERROR: Backup file not found: $BACKUP_FILE"
  exit 1
fi

echo "WARNING: This will OVERWRITE the database $DB_NAME@$DB_HOST:$DB_PORT"
read -p "Are you sure? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Restore cancelled."
  exit 1
fi

export PGPASSWORD="$DB_PASSWORD"

echo "Starting restore from: $BACKUP_FILE"
pg_restore -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
  --clean \
  --if-exists \
  --verbose \
  "$BACKUP_FILE"

if [ $? -eq 0 ]; then
  echo "Restore completed successfully"
else
  echo "ERROR: Restore failed!"
  exit 1
fi

unset PGPASSWORD
