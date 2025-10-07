#!/bin/bash

# Setup Script for Blog Platform
# Usage: ./scripts/setup.sh [options]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
SKIP_DEPS=false
SKIP_ENV=false
VERBOSE=false
DEV_MODE=true

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show help
show_help() {
    cat << EOF
Blog Platform Setup Script

Usage: $0 [OPTIONS]

Options:
    -d, --skip-deps        Skip dependency installation
    -e, --skip-env         Skip environment file creation
    -v, --verbose          Enable verbose output
    -p, --production       Setup for production (no dev dependencies)
    -h, --help             Show this help message

Examples:
    $0                     Full setup for development
    $0 -p                  Setup for production
    $0 -d -e               Skip dependencies and env file

EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -d|--skip-deps)
            SKIP_DEPS=true
            shift
            ;;
        -e|--skip-env)
            SKIP_ENV=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -p|--production)
            DEV_MODE=false
            shift
            ;;
        -h|--help)
            show_help
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

print_status "Setting up Blog Platform..."

# Check if we're in the right directory
if [[ ! -f "package.json" ]]; then
    print_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version)
REQUIRED_VERSION="v16.0.0"

if [[ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]]; then
    print_error "Node.js version $REQUIRED_VERSION or higher is required. Current version: $NODE_VERSION"
    exit 1
fi

print_success "Node.js version check passed: $NODE_VERSION"

# Check npm version
NPM_VERSION=$(npm --version)
print_status "Using npm version: $NPM_VERSION"

# Create environment file
if [[ "$SKIP_ENV" != "true" ]]; then
    print_status "Creating environment file..."
    
    if [[ ! -f ".env" ]]; then
        cat > .env << EOF
# Blog Platform Environment Configuration
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_ENVIRONMENT=$([ "$DEV_MODE" == "true" ] && echo "development" || echo "production")
REACT_APP_VERSION=1.2.0
REACT_APP_DEBUG=$([ "$DEV_MODE" == "true" ] && echo "true" || echo "false")

# Optional: Analytics and Monitoring
# REACT_APP_GOOGLE_ANALYTICS_ID=your_ga_id
# REACT_APP_SENTRY_DSN=your_sentry_dsn

# Optional: Feature Flags
# REACT_APP_ENABLE_PWA=true
# REACT_APP_ENABLE_OFFLINE=true
EOF
        print_success "Environment file created"
    else
        print_warning "Environment file already exists, skipping creation"
    fi
else
    print_warning "Skipping environment file creation"
fi

# Install dependencies
if [[ "$SKIP_DEPS" != "true" ]]; then
    print_status "Installing dependencies..."
    
    if [[ "$DEV_MODE" == "true" ]]; then
        if [[ "$VERBOSE" == "true" ]]; then
            npm install
        else
            npm install --silent
        fi
        print_success "Dependencies installed successfully"
    else
        if [[ "$VERBOSE" == "true" ]]; then
            npm ci --only=production
        else
            npm ci --only=production --silent
        fi
        print_success "Production dependencies installed successfully"
    fi
else
    print_warning "Skipping dependency installation"
fi

# Create necessary directories
print_status "Creating necessary directories..."
mkdir -p build
mkdir -p logs
mkdir -p temp
print_success "Directories created"

# Run security audit
print_status "Running security audit..."
if [[ "$VERBOSE" == "true" ]]; then
    npm audit
else
    npm audit --silent || true
fi

# Check for high severity vulnerabilities
if npm audit --audit-level=high --json | jq '.vulnerabilities | length' | grep -q '[1-9]'; then
    print_warning "High severity vulnerabilities found. Run 'npm audit fix' to resolve them."
else
    print_success "No high severity vulnerabilities found"
fi

# Run linting
print_status "Running ESLint..."
if [[ "$VERBOSE" == "true" ]]; then
    npm run lint
else
    npm run lint --silent || true
fi

# Build application (if not in dev mode)
if [[ "$DEV_MODE" != "true" ]]; then
    print_status "Building application..."
    if [[ "$VERBOSE" == "true" ]]; then
        npm run build
    else
        npm run build --silent
    fi
    print_success "Application built successfully"
fi

# Display setup summary
echo ""
print_success "Setup completed successfully!"
echo ""
print_status "Setup Summary:"
echo "  Node.js Version: $NODE_VERSION"
echo "  npm Version: $NPM_VERSION"
echo "  Mode: $([ "$DEV_MODE" == "true" ] && echo "Development" || echo "Production")"
echo "  Dependencies: $([ "$SKIP_DEPS" == "true" ] && echo "Skipped" || echo "Installed")"
echo "  Environment: $([ "$SKIP_ENV" == "true" ] && echo "Skipped" || echo "Created")"
echo ""

# Display next steps
if [[ "$DEV_MODE" == "true" ]]; then
    print_status "Next steps for development:"
    echo "  1. Start the development server: npm start"
    echo "  2. Run tests: npm test"
    echo "  3. Build for production: npm run build"
    echo "  4. Deploy: ./scripts/deploy.sh"
else
    print_status "Production setup complete!"
    echo "  Ready for deployment"
    echo "  Run: ./scripts/deploy.sh -e production"
fi

echo ""
print_status "For more information, see DOCUMENTATION.md"
