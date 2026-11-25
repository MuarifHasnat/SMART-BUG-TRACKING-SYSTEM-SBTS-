# Multi-stage production build for SBTS Laravel Backend
FROM composer:2.7 AS builder
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --ignore-platform-reqs

COPY . .
RUN mkdir -p bootstrap/cache storage/framework/cache storage/framework/sessions storage/framework/views storage/logs \
    && chmod -R 775 bootstrap/cache storage
RUN composer dump-autoload --optimize --no-dev

# Production image
FROM php:8.2-cli-alpine

WORKDIR /var/www/html

# Install required system packages and PHP extensions
RUN apk add --no-cache \
    postgresql-dev \
    libpng-dev \
    libzip-dev \
    zip \
    unzip \
    git \
    && docker-php-ext-install pdo pdo_pgsql pdo_mysql gd zip bcmath

# Copy application from builder
COPY --from=builder /app /var/www/html

# Setup storage and cache permissions
RUN mkdir -p \
    storage/app/public/avatars \
    storage/app/public/issue-attachments \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache \
    && rm -rf public/storage \
    && php artisan storage:link \
    && chmod -R 775 storage bootstrap/cache public/storage

EXPOSE 8000

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
