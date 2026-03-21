# E2E Test Checklist

## Pre-Test Setup

### Environment Setup
- [ ] Node.js 20+ installed
- [ ] pnpm 8+ installed
- [ ] PostgreSQL running
- [ ] Environment variables configured

### Service Status
- [ ] Backend server running on port 3000
- [ ] Database migrations applied
- [ ] Frontend dev server accessible on port 5173

### Dependencies
- [ ] `pnpm install` completed
- [ ] Playwright browsers installed (`npx playwright install`)

## Test Execution

### Quick Validation
- [ ] Smoke tests pass (`pnpm test:e2e smoke.spec.ts`)
- [ ] No console errors in browser
- [ ] API connectivity verified

### Core Functionality
- [ ] Authentication tests pass
- [ ] Server management tests pass
- [ ] Channel management tests pass
- [ ] Messaging tests pass

### Extended Testing
- [ ] Voice channel tests pass
- [ ] Settings tests pass
- [ ] Integration tests pass
- [ ] Visual regression tests pass
- [ ] Performance tests pass
- [ ] Accessibility tests pass
- [ ] Error handling tests pass

### Cross-Browser Testing
- [ ] Tests pass in Chromium
- [ ] Tests pass in Firefox
- [ ] Tests pass in WebKit
- [ ] Tests pass on mobile viewports

## Post-Test Validation

### Test Results
- [ ] All tests passed
- [ ] No flaky tests detected
- [ ] Performance benchmarks met
- [ ] Visual snapshots match

### Artifacts
- [ ] HTML report generated
- [ ] Screenshots captured (if failures)
- [ ] Videos recorded (if failures)
- [ ] Trace files available (if retries)

### CI/CD
- [ ] GitHub Actions workflow configured
- [ ] Tests run on push to main/develop
- [ ] Tests run on pull requests
- [ ] Artifacts uploaded correctly

## Maintenance

### Regular Tasks
- [ ] Update snapshots when UI changes
- [ ] Review and update test data
- [ ] Check for deprecated Playwright APIs
- [ ] Update browser versions

### When Adding Features
- [ ] Add corresponding E2E tests
- [ ] Update helper functions if needed
- [ ] Update documentation
- [ ] Update test coverage document

### When Tests Fail
- [ ] Review HTML report
- [ ] Check screenshots/videos
- [ ] Review trace files
- [ ] Run in debug mode
- [ ] Check service logs

## Documentation

- [ ] README.md is up to date
- [ ] Quick start guide is accurate
- [ ] Test coverage document reflects current tests
- [ ] Helper functions are documented
- [ ] CI/CD workflow is documented

## Best Practices

- [ ] Tests are independent
- [ ] Tests use helper functions
- [ ] Test data is generated uniquely
- [ ] Tests clean up after themselves
- [ ] Tests have descriptive names
- [ ] Tests are organized by feature
- [ ] Tests run in reasonable time

## Troubleshooting

### Common Issues Checked
- [ ] Backend connection issues resolved
- [ ] Database connection issues resolved
- [ ] Port conflicts resolved
- [ ] Timeout issues addressed
- [ ] Flaky tests identified and fixed

### Performance
- [ ] Tests complete in reasonable time
- [ ] No memory leaks detected
- [ ] Browser resources cleaned up
- [ ] Network requests optimized

## Sign-off

- [ ] All tests passing locally
- [ ] All tests passing in CI
- [ ] Documentation complete
- [ ] Team trained on running tests
- [ ] Maintenance plan in place

---

**Date**: ___________
**Tester**: ___________
**Version**: ___________
**Notes**: ___________
