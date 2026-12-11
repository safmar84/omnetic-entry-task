FROM dunglas/frankenphp:1-php8.5-trixie

# intl for Symfony, pdo_pgsql for PostgreSQL, zip for Composer.
# OPcache is built into PHP 8.5.
RUN install-php-extensions intl pdo_pgsql zip

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

# Serve plain HTTP on port 8000. A bare port means no host name,
# so Caddy does not try to set up HTTPS.
ENV SERVER_NAME=:8000 \
    COMPOSER_ALLOW_SUPERUSER=1

WORKDIR /app

COPY docker/entrypoint.sh /usr/local/bin/app-entrypoint
RUN chmod +x /usr/local/bin/app-entrypoint

# Setting ENTRYPOINT clears the CMD inherited from the base image, so it is repeated here.
ENTRYPOINT ["app-entrypoint"]
CMD ["--config", "/etc/frankenphp/Caddyfile", "--adapter", "caddyfile"]
