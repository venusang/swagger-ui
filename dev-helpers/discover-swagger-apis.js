/**
 * Discovers swagger.json files in sibling repositories
 * Supports two modes:
 *   1. Auto-discovery: Recursively scans all sibling directories
 *   2. Curated: Uses explicit API_REPOS list from api-repos.js
 */
const fs = require("fs")
const path = require("path")

function normalizeRepoName(name) {
  // Convert kebab-case to Title Case
  // e.g., "cloud-email" => "Cloud Email", "secure-runtime" => "Secure Runtime"
  return name
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function discoverSwaggerFiles(parentDir = null) {
  if (!parentDir) {
    // Default to parent of dev-helpers
    parentDir = path.resolve(__dirname, "..")
  }

  // Check config for discovery mode
  let useAutoDiscovery = true
  try {
    // eslint-disable-next-line global-require
    const { USE_AUTO_DISCOVERY } = require("./api-repos")
    useAutoDiscovery = USE_AUTO_DISCOVERY
  } catch (e) {
    // If api-repos.js doesn't exist, default to auto-discovery
    useAutoDiscovery = true
  }

  const baseDir = path.resolve(parentDir, "..")
  const swaggerUrls = []
  const foundRepos = new Set()

  if (useAutoDiscovery) {
    // Auto-discovery mode: scan all directories
    // eslint-disable-next-line no-console
    console.log("🔍 Mode: Auto-discovery (scanning all repos)")

    const scanDirectory = (dir, maxDepth = 4, currentDepth = 0) => {
      if (currentDepth >= maxDepth || !fs.existsSync(dir)) return

      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true })

        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name)

          if (entry.isDirectory()) {
            // Skip common non-essential directories
            if (
              ![
                "node_modules",
                ".git",
                "dist",
                "build",
                ".next",
                ".tmp",
                ".vscode",
                ".idea",
                "coverage",
                "vendor",
              ].includes(entry.name)
            ) {
              scanDirectory(fullPath, maxDepth, currentDepth + 1)
            }
          } else if (entry.name.endsWith(".swagger.json")) {
            // Extract repo name from path
            const relativePath = path.relative(baseDir, fullPath)
            const pathParts = relativePath.split(path.sep)
            const repoName = pathParts[0]

            // Track this repo
            foundRepos.add(repoName)

            // Get relative path from swagger-ui project root (parent dir)
            const parentDirPath = path.resolve(baseDir, "swagger-ui")
            const relativeToSwaggerUI = path.relative(parentDirPath, fullPath)

            const fileName = path.basename(fullPath, ".swagger.json")

            // Generate display name
            let displayName = normalizeRepoName(repoName)

            // If this repo has multiple swagger files, add the specific API name
            const repoSwaggerFiles = entries.filter(e =>
              e.name.endsWith(".swagger.json")
            ).length

            if (repoSwaggerFiles > 1) {
              const apiName = normalizeRepoName(fileName)
              if (apiName !== displayName) {
                displayName = `${displayName} - ${apiName}`
              }
            }

            swaggerUrls.push({
              url: relativeToSwaggerUI,
              name: displayName,
              repo: repoName,
              file: fileName,
            })

            // eslint-disable-next-line no-console
            console.log(`✅ Found: ${relativeToSwaggerUI} => "${displayName}"`)
          }
        }
      } catch (e) {
        // Silently skip directories we can't read
      }
    }

    scanDirectory(baseDir)
  } else {
    // Curated mode: use API_REPOS list
    // eslint-disable-next-line global-require
    const { API_REPOS } = require("./api-repos")

    // eslint-disable-next-line no-console
    console.log("📋 Mode: Curated list (using API_REPOS)")
    // eslint-disable-next-line no-console
    console.log(`   Scanning ${API_REPOS.length} repos: ${API_REPOS.join(", ")}`)

    API_REPOS.forEach((repoName) => {
      const repoPath = path.resolve(baseDir, repoName)

      if (!fs.existsSync(repoPath)) {
        // eslint-disable-next-line no-console
        console.log(`⚠️  Repo not found: ${repoName}`)
        return
      }

      // Recursively find swagger.json files in this repo
      const scanRepoDirectory = (dir, maxDepth = 4, currentDepth = 0) => {
        if (currentDepth >= maxDepth || !fs.existsSync(dir)) return

        try {
          const entries = fs.readdirSync(dir, { withFileTypes: true })

          for (const entry of entries) {
            const fullPath = path.join(dir, entry.name)

            if (entry.isDirectory()) {
              // Skip common non-essential directories
              if (
                ![
                  "node_modules",
                  ".git",
                  "dist",
                  "build",
                  ".next",
                  ".tmp",
                  ".vscode",
                  ".idea",
                  "coverage",
                  "vendor",
                ].includes(entry.name)
              ) {
                scanRepoDirectory(fullPath, maxDepth, currentDepth + 1)
              }
            } else if (entry.name.endsWith(".swagger.json")) {
              const parentDirPath = path.resolve(baseDir, "swagger-ui")
              const relativeToSwaggerUI = path.relative(parentDirPath, fullPath)

              const fileName = path.basename(fullPath, ".swagger.json")
              let displayName = normalizeRepoName(repoName)

              const repoSwaggerFiles = entries.filter(e =>
                e.name.endsWith(".swagger.json")
              ).length

              if (repoSwaggerFiles > 1) {
                const apiName = normalizeRepoName(fileName)
                if (apiName !== displayName) {
                  displayName = `${displayName} - ${apiName}`
                }
              }

              swaggerUrls.push({
                url: relativeToSwaggerUI,
                name: displayName,
                repo: repoName,
                file: fileName,
              })

              // eslint-disable-next-line no-console
              console.log(
                `✅ Found: ${relativeToSwaggerUI} => "${displayName}"`
              )
            }
          }
        } catch (e) {
          // Silently skip directories we can't read
        }
      }

      scanRepoDirectory(repoPath)
    })
  }

  if (swaggerUrls.length === 0) {
    // eslint-disable-next-line no-console
    console.log("⚠️  No swagger.json files found in sibling repositories")
  } else {
    // eslint-disable-next-line no-console
    console.log(`\n📦 Discovered ${swaggerUrls.length} swagger API(s)`)
  }

  return swaggerUrls
}

module.exports = { discoverSwaggerFiles }

// If run directly, print discovered files
if (require.main === module) {
  const files = discoverSwaggerFiles()
  // eslint-disable-next-line no-console
  console.log("\n📋 Discovered swagger files:")
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(files, null, 2))
}
