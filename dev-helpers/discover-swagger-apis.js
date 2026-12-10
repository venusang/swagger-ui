/**
 * Discovers swagger.json files in sibling API repositories
 * and generates the swaggerUrls array for dev-helper-initializer.js
 */
const fs = require('fs');
const path = require('path');
const { API_REPOS } = require('./api-repos');

function normalizeRepoName(name) {
  // Convert kebab-case to Title Case
  // e.g., "cloud-email" => "Cloud Email", "secure-runtime" => "Secure Runtime"
  return name
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function discoverSwaggerFiles() {
  const swaggerUrls = [];
  const parentDir = path.resolve(__dirname, '..');
  const baseDir = path.resolve(parentDir, '..');

  for (const repo of API_REPOS) {
    const repoPath = path.join(baseDir, repo);

    // Skip if repo doesn't exist
    if (!fs.existsSync(repoPath)) {
      console.log(`⚠️  Skipping ${repo}: directory not found`);
      continue;
    }

    // Look for swagger.json files in common locations
    const searchPatterns = [
      path.join(repoPath, 'proto/swagger/hcp.swagger.json'),
      path.join(repoPath, 'proto/swagger/*.swagger.json'),
      path.join(repoPath, 'internal/gen/controller.swagger.json'),
      path.join(repoPath, 'internal/gen/**/*.swagger.json'),
    ];

    let foundFiles = [];

    // Check for exact file paths
    for (const pattern of [0, 1]) {
      const filePath = searchPatterns[pattern];
      if (fs.existsSync(filePath)) {
        foundFiles.push(filePath);
      }
    }

    // If no exact matches, do a recursive search
    if (foundFiles.length === 0) {
      const findSwaggerFiles = (dir, maxDepth = 3, currentDepth = 0) => {
        if (currentDepth >= maxDepth || !fs.existsSync(dir)) return [];
        
        const files = [];
        try {
          const entries = fs.readdirSync(dir, { withFileTypes: true });
          for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            
            // Skip common non-essential directories
            if (entry.isDirectory()) {
              if (!['node_modules', '.git', 'dist', 'build', '.next'].includes(entry.name)) {
                files.push(...findSwaggerFiles(fullPath, maxDepth, currentDepth + 1));
              }
            } else if (entry.name.endsWith('.swagger.json')) {
              files.push(fullPath);
            }
          }
        } catch (e) {
          // Silently skip directories we can't read
        }
        return files;
      };

      foundFiles = findSwaggerFiles(repoPath);
    }

    // Add found files to swaggerUrls
    for (const filePath of foundFiles) {
      // Get relative path from swagger-ui project root
      const relativePath = path.relative(parentDir, filePath);
      const fileName = path.basename(filePath, '.swagger.json');
      
      // Generate display name
      let displayName = normalizeRepoName(repo);
      
      // If multiple files, add the specific API name
      if (foundFiles.length > 1) {
        const apiName = normalizeRepoName(fileName);
        if (apiName !== displayName) {
          displayName = `${displayName} - ${apiName}`;
        }
      }

      swaggerUrls.push({
        url: relativePath,
        name: displayName,
        repo: repo,
        file: fileName
      });

      console.log(`✅ Found: ${relativePath} => "${displayName}"`);
    }
  }

  return swaggerUrls;
}

module.exports = { discoverSwaggerFiles };

// If run directly, print discovered files
if (require.main === module) {
  const files = discoverSwaggerFiles();
  console.log('\n📋 Discovered swagger files:');
  console.log(JSON.stringify(files, null, 2));
}
