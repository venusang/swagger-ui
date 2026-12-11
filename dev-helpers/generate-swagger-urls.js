/**
 * Generates a JavaScript module with discovered swagger URLs
 * Automatically scans all sibling repositories - no configuration needed!
 */

function generateSwaggerUrlsModule() {
  // Clear the require cache for both modules so we get fresh data on each call
  const apiReposPath = require.resolve("./api-repos")
  const discoveryPath = require.resolve("./discover-swagger-apis")
  delete require.cache[apiReposPath]
  delete require.cache[discoveryPath]

  // Now require the fresh versions and discover
  // eslint-disable-next-line global-require
  const { discoverSwaggerFiles } = require("./discover-swagger-apis")
  const swaggerUrls = discoverSwaggerFiles()

  // Convert relative paths to /api/ paths that the server can proxy
  const apiUrls = swaggerUrls.map(item => ({
    url: `/api/${item.url.replace(/^\.\.\//, "")}`, // Convert ../repo/path to /api/repo/path
    name: item.name,
  }))

  // Generate JavaScript code that defines the swaggerUrls array
  const jsCode = `/* Auto-generated: Discovered swagger APIs from all sibling repositories. Do not edit manually. */
const swaggerUrls = ${JSON.stringify(apiUrls, null, 2)}
`

  return jsCode
}

// If run directly, write the generated module
if (require.main === module) {
  const output = generateSwaggerUrlsModule()
  // eslint-disable-next-line no-console
  console.log(output)
}

module.exports = { generateSwaggerUrlsModule }

