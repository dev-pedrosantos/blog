#!/bin/bash

# Deploy Script for Blog Platform
# Usage: ./scripts/deploy.sh [environment] [options]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
ENVIRONMENT="staging"
BUILD_DIR="build"
VERBOSE=false
SKIP_TESTS=false
SKIP_BUILD=false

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
Blog Platform Deploy Script

Usage: $0 [OPTIONS]

Options:
    -e, --environment ENV    Deployment environment (staging|production)
    -v, --verbose           Enable verbose output
    -t, --skip-tests        Skip running tests
    -b, --skip-build        Skip building the application
    -h, --help              Show this help message

Examples:
    $0 -e production        Deploy to production
    $0 -e staging -v        Deploy to staging with verbose output
    $0 -t                   Skip tests and deploy to staging

EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -t|--skip-tests)
            SKIP_TESTS=true
            shift
            ;;
        -b|--skip-build)
            SKIP_BUILD=true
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

# Validate environment
if [[ "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "production" ]]; then
    print_error "Invalid environment: $ENVIRONMENT"
    print_error "Valid environments: staging, production"
    exit 1
fi

print_status "Starting deployment to $ENVIRONMENT environment"

# Check if we're in the right directory
if [[ ! -f "package.json" ]]; then
    print_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version)
print_status "Using Node.js version: $NODE_VERSION"

# Install dependencies
print_status "Installing dependencies..."
if [[ "$VERBOSE" == "true" ]]; then
    npm ci
else
    npm ci --silent
fi

# Run tests
if [[ "$SKIP_TESTS" != "true" ]]; then
    print_status "Running tests..."
    if [[ "$VERBOSE" == "true" ]]; then
        npm test -- --coverage --watchAll=false
    else
        npm test -- --coverage --watchAll=false --silent
    fi
    print_success "Tests completed successfully"
else
    print_warning "Skipping tests"
fi

# Run linting
print_status "Running ESLint..."
if [[ "$VERBOSE" == "true" ]]; then
    npm run lint
else
    npm run lint --silent
fi
print_success "Linting completed successfully"

# Build application
if [[ "$SKIP_BUILD" != "true" ]]; then
    print_status "Building application..."
    if [[ "$VERBOSE" == "true" ]]; then
        npm run build
    else
        npm run build --silent
    fi
    print_success "Build completed successfully"
else
    print_warning "Skipping build"
fi

# Check if build directory exists
if [[ ! -d "$BUILD_DIR" ]]; then
    print_error "Build directory '$BUILD_DIR' not found"
    exit 1
fi

# Deploy based on environment
case $ENVIRONMENT in
    "staging")
        print_status "Deploying to staging..."
        
        # Deploy to Vercel (staging)
        if command -v vercel &> /dev/null; then
            print_status "Deploying to Vercel (staging)..."
            vercel --prod=false
            print_success "Vercel staging deployment completed"
        else
            print_warning "Vercel CLI not found, skipping Vercel deployment"
        fi
        
        # Deploy to Netlify (staging)
        if command -v netlify &> /dev/null; then
            print_status "Deploying to Netlify (staging)..."
            netlify deploy --dir="$BUILD_DIR" --message="Staging deploy"
            print_success "Netlify staging deployment completed"
        else
            print_warning "Netlify CLI not found, skipping Netlify deployment"
        fi
        ;;
        
    "production")
        print_status "Deploying to production..."
        
        # Deploy to Vercel (production)
        if command -v vercel &> /dev/null; then
            print_status "Deploying to Vercel (production)..."
            vercel --prod
            print_success "Vercel production deployment completed"
        else
            print_warning "Vercel CLI not found, skipping Vercel deployment"
        fi
        
        # Deploy to Netlify (production)
        if command -v netlify &> /dev/null; then
            print_status "Deploying to Netlify (production)..."
            netlify deploy --dir="$BUILD_DIR" --prod --message="Production deploy"
            print_success "Netlify production deployment completed"
        else
            print_warning "Netlify CLI not found, skipping Netlify deployment"
        fi
        
        # Deploy to AWS S3 (if configured)
        if [[ -n "$AWS_ACCESS_KEY_ID" && -n "$S3_BUCKET_NAME" ]]; then
            print_status "Deploying to AWS S3..."
            aws s3 sync "$BUILD_DIR/" "s3://$S3_BUCKET_NAME" --delete
            print_success "AWS S3 deployment completed"
            
            # Invalidate CloudFront (if configured)
            if [[ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]]; then
                print_status "Invalidating CloudFront cache..."
                aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --paths "/*"
                print_success "CloudFront cache invalidation completed"
            fi
        else
            print_warning "AWS credentials not configured, skipping S3 deployment"
        fi
        ;;
esac

print_success "Deployment to $ENVIRONMENT completed successfully!"

# Show deployment summary
echo ""
print_status "Deployment Summary:"
echo "  Environment: $ENVIRONMENT"
echo "  Build Directory: $BUILD_DIR"
echo "  Tests: $([ "$SKIP_TESTS" == "true" ] && echo "Skipped" || echo "Completed")"
echo "  Build: $([ "$SKIP_BUILD" == "true" ] && echo "Skipped" || echo "Completed")"
echo "  Timestamp: $(date)"
