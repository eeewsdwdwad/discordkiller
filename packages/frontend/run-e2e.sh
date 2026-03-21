#!/bin/bash

# E2E Test Runner Script
# This script helps run E2E tests with various configurations

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if backend is running
check_backend() {
    print_info "Checking if backend is running..."
    if curl -s http://localhost:3000/health > /dev/null 2>&1; then
        print_info "Backend is running ✓"
        return 0
    else
        print_warning "Backend is not running on port 3000"
        print_info "Please start the backend server: cd packages/backend && pnpm dev"
        return 1
    fi
}

# Check if frontend is running
check_frontend() {
    print_info "Checking if frontend is running..."
    if curl -s http://localhost:5173 > /dev/null 2>&1; then
        print_info "Frontend is running ✓"
        return 0
    else
        print_warning "Frontend is not running on port 5173"
        print_info "The test runner will start it automatically"
        return 1
    fi
}

# Run smoke tests
run_smoke() {
    print_info "Running smoke tests..."
    npx playwright test smoke.spec.ts "$@"
}

# Run all tests
run_all() {
    print_info "Running all E2E tests..."
    npx playwright test "$@"
}

# Run specific test file
run_file() {
    local file=$1
    shift
    print_info "Running test file: $file"
    npx playwright test "$file" "$@"
}

# Run tests in UI mode
run_ui() {
    print_info "Opening Playwright UI..."
    npx playwright test --ui "$@"
}

# Run tests in debug mode
run_debug() {
    print_info "Running tests in debug mode..."
    npx playwright test --debug "$@"
}

# Show test report
show_report() {
    print_info "Opening test report..."
    npx playwright show-report
}

# Install browsers
install_browsers() {
    print_info "Installing Playwright browsers..."
    npx playwright install
}

# Main script
main() {
    cd "$(dirname "$0")"

    case "${1:-all}" in
        smoke)
            shift
            run_smoke "$@"
            ;;
        all)
            shift
            run_all "$@"
            ;;
        ui)
            shift
            run_ui "$@"
            ;;
        debug)
            shift
            run_debug "$@"
            ;;
        report)
            show_report
            ;;
        install)
            install_browsers
            ;;
        check)
            check_backend
            check_frontend
            ;;
        *)
            if [[ -f "e2e/$1" ]]; then
                run_file "$@"
            else
                print_error "Unknown command: $1"
                echo ""
                echo "Usage: $0 [command] [options]"
                echo ""
                echo "Commands:"
                echo "  smoke          Run smoke tests only"
                echo "  all            Run all tests (default)"
                echo "  ui             Open Playwright UI"
                echo "  debug          Run tests in debug mode"
                echo "  report         Show test report"
                echo "  install        Install Playwright browsers"
                echo "  check          Check if services are running"
                echo "  <file>         Run specific test file"
                echo ""
                echo "Examples:"
                echo "  $0 smoke"
                echo "  $0 auth.spec.ts"
                echo "  $0 all --headed"
                echo "  $0 ui"
                exit 1
            fi
            ;;
    esac
}

main "$@"
