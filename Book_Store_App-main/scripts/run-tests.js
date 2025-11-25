#!/usr/bin/env node

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'bright');
  log('='.repeat(60), 'cyan');
}

function logSubSection(title) {
  log(`\n${'-'.repeat(40)}`, 'blue');
  log(`  ${title}`, 'blue');
  log('-'.repeat(40), 'blue');
}

async function runCommand(command, description) {
  log(`\n🔄 ${description}...`, 'yellow');
  
  try {
    const output = execSync(command, { 
      encoding: 'utf8', 
      stdio: 'pipe',
      timeout: 300000 // 5 minutes timeout
    });
    log(`✅ ${description} completed successfully`, 'green');
    return { success: true, output };
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    log(`Error: ${error.message}`, 'red');
    return { success: false, error: error.message, output: error.stdout || '' };
  }
}

async function checkPrerequisites() {
  logSection('CHECKING PREREQUISITES');
  
  const checks = [
    { command: 'node --version', name: 'Node.js' },
    { command: 'npm --version', name: 'npm' },
  ];

  for (const check of checks) {
    const result = await runCommand(check.command, `Checking ${check.name}`);
    if (!result.success) {
      log(`❌ ${check.name} is not installed or not accessible`, 'red');
      process.exit(1);
    }
    log(`   Version: ${result.output.trim()}`, 'cyan');
  }
}

async function installDependencies() {
  logSection('INSTALLING DEPENDENCIES');
  
  // Check if node_modules exists
  if (!fs.existsSync('node_modules')) {
    await runCommand('npm install', 'Installing dependencies');
  } else {
    log('✅ Dependencies already installed', 'green');
  }
}

async function runUnitTests() {
  logSubSection('UNIT TESTS');
  
  const result = await runCommand('npm run test:run', 'Running unit tests');
  
  if (result.success) {
    log('✅ All unit tests passed', 'green');
  } else {
    log('❌ Some unit tests failed', 'red');
    log('Unit test output:', 'yellow');
    console.log(result.output);
  }
  
  return result;
}

async function runIntegrationTests() {
  logSubSection('INTEGRATION TESTS');
  
  const result = await runCommand('npm run test:run -- src/test/integration', 'Running integration tests');
  
  if (result.success) {
    log('✅ All integration tests passed', 'green');
  } else {
    log('❌ Some integration tests failed', 'red');
    log('Integration test output:', 'yellow');
    console.log(result.output);
  }
  
  return result;
}

async function runE2ETests() {
  logSubSection('END-TO-END TESTS');
  
  // First, check if the development server is running
  log('🔄 Checking if development server is running...', 'yellow');
  
  try {
    const response = await fetch('http://localhost:8083');
    if (response.ok) {
      log('✅ Development server is running', 'green');
    } else {
      throw new Error('Server not responding');
    }
  } catch (error) {
    log('❌ Development server is not running', 'red');
    log('Please start the development server with: npm run dev', 'yellow');
    return { success: false, error: 'Development server not running' };
  }
  
  const result = await runCommand('npx playwright test', 'Running E2E tests');
  
  if (result.success) {
    log('✅ All E2E tests passed', 'green');
  } else {
    log('❌ Some E2E tests failed', 'red');
    log('E2E test output:', 'yellow');
    console.log(result.output);
  }
  
  return result;
}

async function generateCoverageReport() {
  logSubSection('COVERAGE REPORT');
  
  const result = await runCommand('npm run test:coverage', 'Generating coverage report');
  
  if (result.success) {
    log('✅ Coverage report generated', 'green');
    log('📊 Coverage report available at: coverage/index.html', 'cyan');
  } else {
    log('❌ Failed to generate coverage report', 'red');
  }
  
  return result;
}

function analyzeResults(results) {
  logSection('TEST RESULTS ANALYSIS');
  
  const totalTests = results.length;
  const passedTests = results.filter(r => r.success).length;
  const failedTests = totalTests - passedTests;
  
  log(`📊 Test Summary:`, 'bright');
  log(`   Total test suites: ${totalTests}`, 'cyan');
  log(`   Passed: ${passedTests}`, 'green');
  log(`   Failed: ${failedTests}`, failedTests > 0 ? 'red' : 'green');
  log(`   Success rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`, 
      passedTests === totalTests ? 'green' : 'yellow');
  
  if (failedTests > 0) {
    log('\n🔍 Failed test suites:', 'red');
    results.forEach((result, index) => {
      if (!result.success) {
        log(`   ${index + 1}. ${result.name}: ${result.error}`, 'red');
      }
    });
  }
  
  return {
    total: totalTests,
    passed: passedTests,
    failed: failedTests,
    successRate: (passedTests / totalTests) * 100
  };
}

function generateRecommendations(analysis, results) {
  logSection('RECOMMENDATIONS');
  
  if (analysis.successRate === 100) {
    log('🎉 Excellent! All tests are passing.', 'green');
    log('💡 Consider adding more edge case tests and performance tests.', 'cyan');
    return;
  }
  
  log('🔧 Issues found. Here are recommendations:', 'yellow');
  
  results.forEach((result, index) => {
    if (!result.success) {
      log(`\n${index + 1}. ${result.name}:`, 'red');
      
      if (result.name.includes('Unit')) {
        log('   • Check component imports and mocks', 'yellow');
        log('   • Verify test setup and configuration', 'yellow');
        log('   • Review component logic and props', 'yellow');
      } else if (result.name.includes('Integration')) {
        log('   • Check API endpoints and responses', 'yellow');
        log('   • Verify database connections', 'yellow');
        log('   • Review authentication flows', 'yellow');
      } else if (result.name.includes('E2E')) {
        log('   • Ensure development server is running', 'yellow');
        log('   • Check browser compatibility', 'yellow');
        log('   • Verify UI elements and selectors', 'yellow');
      }
    }
  });
  
  log('\n🚀 Next steps:', 'cyan');
  log('   1. Fix failing tests one by one', 'cyan');
  log('   2. Run tests frequently during development', 'cyan');
  log('   3. Add tests for new features', 'cyan');
  log('   4. Monitor test coverage', 'cyan');
}

async function main() {
  log('🧪 KTABEK BOOKSTORE - COMPREHENSIVE TEST SUITE', 'bright');
  log('Starting comprehensive testing...', 'cyan');
  
  const startTime = Date.now();
  const results = [];
  
  try {
    // Prerequisites
    await checkPrerequisites();
    await installDependencies();
    
    logSection('RUNNING TEST SUITES');
    
    // Run all test suites
    const unitResult = await runUnitTests();
    results.push({ name: 'Unit Tests', ...unitResult });
    
    const integrationResult = await runIntegrationTests();
    results.push({ name: 'Integration Tests', ...integrationResult });
    
    const e2eResult = await runE2ETests();
    results.push({ name: 'E2E Tests', ...e2eResult });
    
    const coverageResult = await generateCoverageReport();
    results.push({ name: 'Coverage Report', ...coverageResult });
    
    // Analysis
    const analysis = analyzeResults(results);
    generateRecommendations(analysis, results);
    
    // Final summary
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(1);
    
    logSection('FINAL SUMMARY');
    log(`⏱️  Total execution time: ${duration} seconds`, 'cyan');
    log(`📈 Overall success rate: ${analysis.successRate.toFixed(1)}%`, 
        analysis.successRate >= 80 ? 'green' : 'yellow');
    
    if (analysis.successRate === 100) {
      log('🎉 All tests passed! Your application is ready for deployment.', 'green');
    } else if (analysis.successRate >= 80) {
      log('⚠️  Most tests passed, but some issues need attention.', 'yellow');
    } else {
      log('❌ Multiple test failures detected. Please review and fix issues.', 'red');
    }
    
  } catch (error) {
    log(`💥 Test execution failed: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Run the test suite
if (require.main === module) {
  main().catch(error => {
    log(`💥 Unexpected error: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { main, runCommand, analyzeResults };
