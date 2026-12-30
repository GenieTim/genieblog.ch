#!/usr/bin/env bash
set -euo pipefail

BASEDIR=$(dirname "$0")

cd "$BASEDIR/.." || exit 1

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

FTP_HOST="${FTP_HOST:-sftp://lx3.hoststar.hosting:5544}"

if [ -z "${FTP_USER:-}" ] || [ -z "${FTP_PASSWORD:-}" ]; then
  echo "Error: FTP_USER and FTP_PASSWORD must be set (e.g. in .env)." >&2
  exit 1
fi

rm -rf ./build_production
yarn production || exit 1

lftp -u "$FTP_USER,$FTP_PASSWORD" "$FTP_HOST" -e '
  set net:timeout 5;
  set net:max-retries 5;
  set net:reconnect-interval-multiplier 1;
  set net:reconnect-interval-base 5;
  set ftp:ssl-force false;
  set sftp:auto-confirm yes;
  set sftp:connect-program ssh -a -x -o HostKeyAlgorithms=+ssh-rsa;
  set ssl:verify-certificate false;
  mirror -P --only-newer -R ./build_production/css/ /www.genieblog.ch/public_html/css/;
  mirror -P --only-newer -R ./build_production/js/ /www.genieblog.ch/public_html/js/;
  mirror -P --delete --only-newer -R ./build_production/ /www.genieblog.ch/public_html/;
  quit
'
