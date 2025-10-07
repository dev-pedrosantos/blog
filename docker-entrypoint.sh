#!/bin/sh

# Docker entrypoint script for Blog Platform

set -e

# Function to print colored output
print_status() {
    echo "[INFO] $1"
}

print_success() {
    echo "[SUCCESS] $1"
}

print_warning() {
    echo "[WARNING] $1"
}

print_error() {
    echo "[ERROR] $1"
}

# Wait for backend to be ready (optional)
if [ -n "$BACKEND_HOST" ]; then
    print_status "Waiting for backend to be ready..."
    
    timeout=30
    while ! nc -z "$BACKEND_HOST" "${BACKEND_PORT:-3001}" 2>/dev/null; do
        timeout=$((timeout - 1))
        if [ $timeout -eq 0 ]; then
            print_warning "Backend not ready, continuing without backend connection"
            break
        fi
        sleep 1
    done
    
    if [ $timeout -gt 0 ]; then
        print_success "Backend is ready"
    fi
fi

# Generate environment file for runtime
if [ ! -f /usr/share/nginx/html/env.js ]; then
    print_status "Generating runtime environment configuration..."
    
    cat > /usr/share/nginx/html/env.js << EOF
window.env = {
  REACT_APP_API_URL: '${REACT_APP_API_URL:-/api}',
  REACT_APP_ENVIRONMENT: '${REACT_APP_ENVIRONMENT:-production}',
  REACT_APP_VERSION: '${REACT_APP_VERSION:-1.2.0}',
  REACT_APP_DEBUG: '${REACT_APP_DEBUG:-false}'
};
EOF
    
    print_success "Environment configuration generated"
fi

# Set proper permissions
chown -R nginx:nginx /usr/share/nginx/html
chmod -R 755 /usr/share/nginx/html

# Test nginx configuration
print_status "Testing nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    print_success "Nginx configuration is valid"
else
    print_error "Nginx configuration is invalid"
    exit 1
fi

# Start nginx
print_status "Starting nginx..."
print_success "Blog Platform is ready!"

# Execute the main command
exec "$@"
