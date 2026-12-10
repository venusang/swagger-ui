const http = require('http');
const fs = require('fs');
const path = require('path');
const { generateSwaggerUrlsModule } = require('./dev-helpers/generate-swagger-urls');

const PORT = 3200;
const PROJECT_ROOT = __dirname;
const DIST_DIR = path.join(PROJECT_ROOT, 'dist');
const DEV_HELPERS_DIR = path.join(PROJECT_ROOT, 'dev-helpers');
const PARENT_DIR = path.resolve(PROJECT_ROOT, '..');
const API_REPOS_PATH = path.join(DEV_HELPERS_DIR, 'api-repos.js');

let lastDiscoveryTime = Date.now();

// Watch for changes to api-repos.js
fs.watchFile(API_REPOS_PATH, (curr, prev) => {
  if (curr.mtime !== prev.mtime) {
    console.log('\n🔄 Detected changes to api-repos.js, re-discovering APIs...');
    lastDiscoveryTime = Date.now();
    
    // Clear caches and re-generate
    const swaggerUrlsModule = generateSwaggerUrlsModule();
    console.log('✅ APIs re-discovered:\n' + swaggerUrlsModule);
  }
});

// Initial discovery at startup
const swaggerUrlsModule = generateSwaggerUrlsModule();
console.log('\n📋 Auto-discovered swagger APIs:\n' + swaggerUrlsModule);

const server = http.createServer((req, res) => {
  // Special route: /dev-helpers/swagger-urls.js returns the generated swagger URLs
  // Re-generate on each request to pick up any changes
  if (req.url === '/dev-helpers/swagger-urls.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript' });
    res.end(generateSwaggerUrlsModule());
    return;
  }

  let filePath = req.url === '/' ? '/index.html' : req.url;
  
  let fullPath;
  
  // Handle requests for sibling repository files (e.g., /api/cloud-email/proto/swagger/hcp.swagger.json)
  // This allows the browser to fetch swagger.json files from sibling repos
  if (filePath.startsWith('/api/')) {
    const apiPath = filePath.substring(5); // Remove /api/ prefix
    fullPath = path.join(PARENT_DIR, apiPath);
  }
  // If requesting /dist/* serve from root
  else if (filePath.startsWith('/dist/')) {
    fullPath = path.join(PROJECT_ROOT, filePath);
  }
  // If requesting /dev-helpers/* serve from root
  else if (filePath.startsWith('/dev-helpers/')) {
    fullPath = path.join(PROJECT_ROOT, filePath);
  }
  // Otherwise serve from dev-helpers (for index.html, initializer.js, etc.)
  else {
    fullPath = path.join(DEV_HELPERS_DIR, filePath);
  }
  
  if (!fs.existsSync(fullPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found: ' + filePath);
    return;
  }
  
  const ext = path.extname(fullPath);
  const contentTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.css': 'text/css',
  };
  
  const contentType = contentTypes[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`\n✅ Server running at http://localhost:${PORT}/`);
  console.log(`👀 Watching api-repos.js for changes...\n`);
});
