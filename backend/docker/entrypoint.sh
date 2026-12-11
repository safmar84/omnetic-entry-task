#!/bin/sh
set -e

# The source is mounted from the host. On a fresh clone vendor/ does not exist,
# and after a pull it may not match composer.lock. When nothing changed this takes a second.
composer install --no-interaction --no-progress

# Bring the database schema up to date. Compose starts this container only once
# PostgreSQL reports ready.
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

# Tests use their own database (zentask_test) and build the schema themselves.
php bin/console doctrine:database:create --if-not-exists --no-interaction --env=test

# Hand over to the base image's entrypoint, which starts FrankenPHP.
exec docker-php-entrypoint "$@"
