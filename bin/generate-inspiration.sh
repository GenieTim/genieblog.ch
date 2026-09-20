#!/usr/bin/env bash
# Generate a short random string to use as inspiration
STRING=$(head -c 16 /dev/urandom | base64 | tr -dc 'a-zA-Z0-9' | head -c 8)
echo "$STRING"
