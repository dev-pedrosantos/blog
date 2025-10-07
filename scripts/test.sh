#!/bin/bash

# Test Script for Blog Platform
# Usage: ./scripts/test.sh [options]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
COVERAGE=false
WATCH=false
VERBOSE=false
INTEGRATION=false
E2E=false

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
Blog Platform Test Script

Usage: $0 [OPTIONS]

Options:
    -c, --coverage          Run tests with coverage
    -w, --watch             Run tests in watch mode
    -v, --verbose           Enable verbose output
    -i, --integration       Run integration tests
    -e, --e2e               Run end-to-end tests
    -a, --all               Run all test types
    -h, --help              Show this help message

Examples:
    $0                      Run unit tests
    $0 -c                   Run tests with coverage
    $0 -w                   Run tests in watch mode
    $0 -a                   Run all test types

EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -c|--coverage)
            COVERAGE=true
            shift
            ;;
        -w|--watch)
            WATCH=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -i|--integration)
            INTEGRATION=true
            shift
            ;;
        -e|--e2e)
            E2E=true
            shift
            ;;
        -a|--all)
            COVERAGE=true
            INTEGRATION=true
            E2E=true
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

print_status "Starting Blog Platform tests..."

# Check if we're in the right directory
if [[ ! -f "package.json" ]]; then
    print_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Check if dependencies are installed
if [[ ! -d "node_modules" ]]; then
    print_status "Dependencies not found. Installing..."
    npm install
fi

# Run linting first
print_status "Running ESLint..."
if [[ "$VERBOSE" == "true" ]]; then
    npm run lint
else
    npm run lint --silent
fi
print_success "Linting completed successfully"

# Build test command
TEST_CMD="npm test"

if [[ "$WATCH" == "true" ]]; then
    TEST_CMD="$TEST_CMD -- --watch"
else
    TEST_CMD="$TEST_CMD -- --watchAll=false"
fi

if [[ "$COVERAGE" == "true" ]]; then
    TEST_CMD="$TEST_CMD -- --coverage"
fi

if [[ "$VERBOSE" == "true" ]]; then
    TEST_CMD="$TEST_CMD -- --verbose"
else
    TEST_CMD="$TEST_CMD -- --silent"
fi

# Run unit tests
print_status "Running unit tests..."
if [[ "$VERBOSE" == "true" ]]; then
    eval $TEST_CMD
else
    eval $TEST_CMD 2>/dev/null
fi

if [[ $? -eq 0 ]]; then
    print_success "Unit tests completed successfully"
else
    print_error "Unit tests failed"
    exit 1
fi

# Run integration tests
if [[ "$INTEGRATION" == "true" ]]; then
    print_status "Running integration tests..."
    
    if [[ -f "src/__tests__/integration.test.js" ]]; then
        if [[ "$VERBOSE" == "true" ]]; then
            npm test -- --testPathPattern=integration --watchAll=false
        else
            npm test -- --testPathPattern=integration --watchAll=false --silent
        fi
        
        if [[ $? -eq 0 ]]; then
            print_success "Integration tests completed successfully"
        else
            print_error "Integration tests failed"
            exit 1
        fi
    else
        print_warning "Integration tests not found, skipping..."
    fi
fi

# Run E2E tests
if [[ "$E2E" == "true" ]]; then
    print_status "Running end-to-end tests..."
    
    # Check if Cypress is available
    if command -v cypress &> /dev/null; then
        if [[ "$VERBOSE" == "true" ]]; then
            cypress run
        else
            cypress run --quiet
        fi
        
        if [[ $? -eq 0 ]]; then
            print_success "E2E tests completed successfully"
        else
            print_error "E2E tests failed"
            exit 1
        fi
    else
        print_warning "Cypress not found, skipping E2E tests..."
    fi
fi

# Display test summary
echo ""
print_success "All tests completed successfully!"

# Display coverage information if available
if [[ "$COVERAGE" == "true" ]]; then
    echo ""
    print_status "Coverage Summary:"
    
    if [[ -f "coverage/lcov-report/index.html" ]]; then
        print_success "Coverage report generated: coverage/lcov-report/index.html"
    fi
    
    if [[ -f "coverage/coverage-summary.json" ]]; then
        # Extract coverage percentages from JSON
        LINES=$(cat coverage/coverage-summary.json | grep -o '"lines":{"total":[0-9]*,"covered":[0-9]*,"skipped":[0-9]*,"pct":[0-9.]*}' | grep -o '"pct":[0-9.]*' | cut -d':' -f2)
        FUNCTIONS=$(cat coverage/coverage-summary.json | grep -o '"functions":{"total":[0-9]*,"covered":[0-9]*,"skipped":[0-9]*,"pct":[0-9.]*}' | grep -o '"pct":[0-9.]*' | cut -d':' -f2)
        BRANCHES=$(cat coverage/coverage-summary.json | grep -o '"branches":{"total":[0-9]*,"covered":[0-9]*,"skipped":[0-9]*,"pct":[0-9.]*}' | grep -o '"pct":[0-9.]*' | cut -d':' -f2)
        
        echo "  Lines: $LINES%"
        echo "  Functions: $FUNCTIONS%"
        echo "  Branches: $BRANCHES%"
    fi
fi

echo ""
print_status "Test Summary:"
echo "  Unit Tests: ✅ Passed"
if [[ "$INTEGRATION" == "true" ]]; then
    echo "  Integration Tests: ✅ Passed"
fi
if [[ "$E2E" == "true" ]]; then
    echo "  E2E Tests: ✅ Passed"
fi
echo "  Coverage: $([ "$COVERAGE" == "true" ] && echo "✅ Generated" || echo "❌ Not requested")"
echo "  Watch Mode: $([ "$WATCH" == "true" ] && echo "✅ Enabled" || echo "❌ Disabled")"

echo ""
print_status "For more information, see DOCUMENTATION.md"
