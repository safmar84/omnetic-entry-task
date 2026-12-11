#!/bin/sh
set -e

# The source is mounted from the host. On a fresh clone vendor/ does not exist,
# and after a pull it may not match composer.lock. When nothing changed this takes a second.
composer install --no-interaction --no-progress

# Hand over to the base image's entrypoint, which starts FrankenPHP.
exec docker-php-entrypoint "$@"
