#!/usr/bin/env node

/**
 * NeuroHabit PWA - Verification Script
 * Verifies that all PWA files are present and properly configured
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filename, description) {
  const filepath = path.join(__dirname, filename);
  const exists = fs.existsSync(filepath);
  const status = exists ? '✓' : '✗';
  const color = exists ? 'green' : 'red';
  log(`  ${status} ${filename.padEnd(30)} - ${description}`, color);
  return exists;
}

function validateJSON(filename) {
  try {
    const filepath = path.join(__dirname, filename);
    const content = fs.readFileSync(filepath, 'utf-8');
    JSON.parse(content);
    return true;
  } catch (e) {
    return false;
  }
}

function getFileSize(filename) {
  try {
    const filepath = path.join(__dirname, filename);
    const stats = fs.statSync(filepath);
    return (stats.size / 1024).toFixed(2);
  } catch {
    return 'N/A';
  }
}

// Main verification
log('\n╔════════════════════════════════════════╗', 'cyan');
log('║  NeuroHabit PWA - Verification Tool    ║', 'cyan');
log('╚════════════════════════════════════════╝', 'cyan');

log('\n📁 Core Files:', 'cyan');
const coreFiles = [
  ['manifest.json', 'Web App Manifest'],
  ['service-worker.js', 'Service Worker'],
  ['pwa-server.js', 'PWA Server'],
  ['offline.html', 'Offline Page'],
  ['.htaccess', 'Apache Config'],
];

let coreOk = 0;
coreFiles.forEach(([file, desc]) => {
  if (checkFile(file, desc)) coreOk++;
});

log('\n📚 Documentation Files:', 'cyan');
const docFiles = [
  ['PWA-README.md', 'Full Guide'],
  ['PWA-SETUP.md', 'Setup Guide'],
  ['PWA-CHECKLIST.md', 'Checklist'],
  ['PWA-QUICK-START.md', 'Quick Reference'],
  ['PWA-ARCHITECTURE.md', 'Architecture'],
  ['IMPLEMENTATION-SUMMARY.md', 'Summary'],
  ['PWA-STATUS.txt', 'Status Report'],
];

let docOk = 0;
docFiles.forEach(([file, desc]) => {
  if (checkFile(file, desc)) docOk++;
});

log('\n🧪 Validation:', 'cyan');

// Check manifest.json
const manifestValid = validateJSON('manifest.json');
log(`  ${manifestValid ? '✓' : '✗'} manifest.json is valid JSON`.padEnd(35), manifestValid ? 'green' : 'red');

// Check service-worker.js
const swExists = fs.existsSync(path.join(__dirname, 'service-worker.js'));
log(`  ${swExists ? '✓' : '✗'} service-worker.js exists`.padEnd(35), swExists ? 'green' : 'red');

// Check package.json scripts
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf-8'));
  const hasPwaScript = packageJson.scripts && packageJson.scripts.pwa;
  log(`  ${hasPwaScript ? '✓' : '✗'} package.json has pwa script`.padEnd(35), hasPwaScript ? 'green' : 'red');
} catch {
  log(`  ✗ package.json has pwa script`.padEnd(35), 'red');
}

// Check neurohabit.html
try {
  const htmlContent = fs.readFileSync(path.join(__dirname, 'neurohabit.html'), 'utf-8');
  const hasManifest = htmlContent.includes('manifest.json');
  const hasServiceWorker = htmlContent.includes('service-worker.js');
  const hasMeta = htmlContent.includes('theme-color');
  
  log(`  ${hasManifest ? '✓' : '✗'} neurohabit.html has manifest link`.padEnd(35), hasManifest ? 'green' : 'red');
  log(`  ${hasServiceWorker ? '✓' : '✗'} neurohabit.html has SW registration`.padEnd(35), hasServiceWorker ? 'green' : 'red');
  log(`  ${hasMeta ? '✓' : '✗'} neurohabit.html has PWA meta tags`.padEnd(35), hasMeta ? 'green' : 'red');
} catch {
  log(`  ✗ Could not validate neurohabit.html`.padEnd(35), 'red');
}

log('\n📊 File Sizes:', 'cyan');
const fileInfo = [
  'manifest.json',
  'service-worker.js',
  'pwa-server.js',
  'offline.html',
];

fileInfo.forEach(file => {
  const size = getFileSize(file);
  log(`  ${file.padEnd(30)} ${size} KB`);
});

log('\n✨ Summary:', 'cyan');
log(`  ✓ Core PWA Files: ${coreOk}/${coreFiles.length}`, coreOk === coreFiles.length ? 'green' : 'yellow');
log(`  ✓ Documentation: ${docOk}/${docFiles.length}`, docOk === docFiles.length ? 'green' : 'yellow');

const allGood = coreOk === coreFiles.length && docOk === docFiles.length;

if (allGood) {
  log('\n🎉 NeuroHabit PWA is ready!', 'green');
  log('\n📝 Next Steps:', 'cyan');
  log('  1. Run: npm run pwa');
  log('  2. Open: http://localhost:3000');
  log('  3. Test offline mode (DevTools → Network → Offline)');
  log('  4. Install PWA (click Install button in address bar)');
  log('  5. Deploy to production with HTTPS\n');
} else {
  log('\n⚠️  Some files are missing!', 'yellow');
  log('  Please check the list above and ensure all files are present.\n', 'yellow');
}

process.exit(allGood ? 0 : 1);
