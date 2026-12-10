# Swagger UI Auto-Discovery System

This Swagger UI setup includes an **automated discovery system** that scans your sibling repositories for `swagger.json` files and displays them in the UI without manual copying.

## Requirements

**Important:** The auto-discovery system requires that the API repositories are already downloaded and available as **sibling folders** to the `swagger-ui` project.

### Expected Directory Structure

```
/Users/vang/code/
├── swagger-ui/                    ← This project
├── secure-runtime/                ← Required for auto-discovery
├── secure-hub/                    ← Required for auto-discovery
├── cloud-email/                   ← Required for auto-discovery
├── cloud-iam/                     ← Required for auto-discovery
├── cloud-idp/                     ← Required for auto-discovery
├── cloud-network/                 ← Required for auto-discovery
├── cloud-resource-manager/        ← Required for auto-discovery
├── cloud-tfc-synchronization/     ← Required for auto-discovery
└── cloud-infragraph/              ← Required for auto-discovery
```

### Setup Instructions

Before using this Swagger UI, ensure all configured repositories are cloned in `/Users/vang/code/`:

```bash
cd /Users/vang/code

# Clone all required repositories (if not already present)
git clone <repo-url> secure-runtime
git clone <repo-url> secure-hub
git clone <repo-url> cloud-email
git clone <repo-url> cloud-iam
git clone <repo-url> cloud-idp
git clone <repo-url> cloud-network
git clone <repo-url> cloud-resource-manager
git clone <repo-url> cloud-tfc-synchronization
git clone <repo-url> cloud-infragraph
```

**Note:** If a repository listed in `api-repos.js` is not found, the auto-discovery system will skip it with a warning and continue discovering APIs from the available repositories.

## Quick Start

### Starting the Dev Server

```bash
cd /path/to/swagger-ui
source ~/.nvm/nvm.sh && nvm use 20.3.0
node .simple-server.js
```

Then open http://localhost:3200 in your browser.

### Adding or Removing APIs

Edit [`dev-helpers/api-repos.js`](./api-repos.js) to add or remove repository names:

```javascript
const API_REPOS = [
  'secure-runtime',
  'secure-hub',
  'cloud-email',
  'cloud-iam',
  'cloud-idp',
  'cloud-network',
  'cloud-resource-manager',
  'cloud-tfc-synchronization',
  'cloud-infragraph'
];
```

**No server restart needed!** The server watches for changes to `api-repos.js` and automatically re-discovers APIs. Just refresh your browser to see the new APIs in the dropdown.

## How It Works

The auto-discovery system consists of three main components:

### 1. Configuration: `api-repos.js`
Defines which repositories to scan for swagger.json files. Add or remove repository names here.

### 2. Discovery: `discover-swagger-apis.js`
Recursively searches each repository for `swagger.json` files. It looks in common locations:
- `proto/swagger/hcp.swagger.json`
- `proto-internal/swagger/hcp.swagger.json`
- `internal/gen/controller.swagger.json`
- `generated/openapi/*.swagger.json`

If your repository has swagger files in a different location, the script will still find them through recursive search (up to 3 levels deep).

**Usage:**
```bash
# Test the discovery manually
node dev-helpers/discover-swagger-apis.js
```

### 3. URL Generation: `generate-swagger-urls.js`
Converts discovered swagger files into URL objects with display names:
- Reads `api-repos.js` fresh on each call
- Clears Node's require cache to pick up changes
- Converts kebab-case names to Title Case (e.g., `cloud-email` → `Cloud Email`)
- Transforms relative paths to `/api/*` paths that the server can proxy

**Usage:**
```bash
# Test URL generation manually
node dev-helpers/generate-swagger-urls.js
```

### 4. Server: `.simple-server.js`
A lightweight Node.js HTTP server that:
- Serves the Swagger UI files from `/dist/`
- Serves dev helpers from `/dev-helpers/`
- **Proxies `/api/*` requests** to sibling repositories (e.g., `/api/cloud-email/proto/swagger/hcp.swagger.json`)
- **Watches `api-repos.js`** for changes and logs when it detects them
- Regenerates the swagger URLs dynamically on each request to `/dev-helpers/swagger-urls.js`

## Architecture

```
swagger-ui (this project)
├── .simple-server.js              # Dev server with API proxy
├── dev-helpers/
│   ├── api-repos.js              # Repository configuration
│   ├── discover-swagger-apis.js  # Discovery logic
│   ├── generate-swagger-urls.js  # URL generation
│   ├── dev-helper-initializer.js # Initialize Swagger UI
│   └── index.html                # Main HTML file
└── dist/                         # Pre-built Swagger UI bundle

Sibling repositories (auto-discovered):
├── secure-runtime/
├── secure-hub/
├── cloud-email/
├── cloud-iam/
├── cloud-idp/
├── cloud-network/
├── cloud-resource-manager/
├── cloud-tfc-synchronization/
└── cloud-infragraph/
```

## Request Flow

```
1. Browser requests http://localhost:3200/
   ↓
2. Server serves index.html
   ↓
3. index.html loads swagger-ui scripts from /dist/
   ↓
4. index.html loads /dev-helpers/swagger-urls.js
   ↓
5. swagger-urls.js contains auto-discovered APIs array
   ↓
6. User selects an API from dropdown
   ↓
7. Browser fetches /api/cloud-email/proto/swagger/hcp.swagger.json
   ↓
8. Server proxies to ../cloud-email/proto/swagger/hcp.swagger.json
   ↓
9. Swagger UI renders the API definition
```

## Features

✅ **Automatic Discovery** - No manual file copying needed
✅ **Dynamic Configuration** - Edit `api-repos.js` and refresh to see changes
✅ **Auto-Reload Watching** - Server watches for file changes (no restart needed)
✅ **Intelligent Naming** - Converts repository names to readable display names
✅ **Flexible File Locations** - Finds swagger.json files in various directory structures
✅ **API Proxying** - Serves APIs from sibling repos through `/api/*` paths
✅ **Clear Logging** - Server logs discovery progress and file change notifications

## Troubleshooting

### "Failed to load API definition"

**Cause:** The swagger file exists in a location the discovery script doesn't check

**Solution:** 
1. Verify the file exists: `find /path/to/repo -name "*.swagger.json"`
2. If it's in a custom location, update `discover-swagger-apis.js` to include that pattern

### No APIs appear in dropdown

**Cause:** Repository not in `api-repos.js` or repositories not found

**Solution:**
1. Check `api-repos.js` has the correct repository names
2. Verify repositories exist in `/Users/vang/code/`
3. Run `node dev-helpers/discover-swagger-apis.js` to debug
4. Refresh the browser with Cmd+Shift+R to clear cache

### Changes to `api-repos.js` not appearing

**Cause:** Browser cache or stale swagger-urls.js

**Solution:**
1. Hard refresh browser: Cmd+Shift+R
2. Check server console for "🔄 Detected changes to api-repos.js" message
3. If not seen, server may not be watching. Restart it.

## Customization

### Adding a New Repository

1. Create the repository in `/Users/vang/code/repository-name`
2. Add `'repository-name'` to `API_REPOS` in `dev-helpers/api-repos.js`
3. If the swagger file is in a non-standard location, update the search patterns in `discover-swagger-apis.js`
4. Refresh the browser - the new API will appear in the dropdown

### Changing Display Names

Currently, display names are auto-generated from repository names. To customize:

Edit `discover-swagger-apis.js` and modify the `normalizeRepoName()` function or add a custom mapping.

### Finding Non-Standard Swagger Files

If `discover-swagger-apis.js` doesn't find your swagger file, you can:

1. Check where it is:
   ```bash
   find /Users/vang/code/your-repo -name "*.swagger.json"
   ```

2. Add the pattern to `discover-swagger-apis.js` in the `searchPatterns` array

3. Or use the recursive search - it will eventually find it (up to 3 levels deep)

## Files Overview

| File | Purpose |
|------|---------|
| `.simple-server.js` | Main dev server with API proxy and file watching |
| `api-repos.js` | Configuration - list of repositories to scan |
| `discover-swagger-apis.js` | Recursively finds swagger.json files in repositories |
| `generate-swagger-urls.js` | Converts discovered files to Swagger UI URL format |
| `dev-helper-initializer.js` | Initializes Swagger UI with discovered APIs |
| `index.html` | Main HTML file that loads Swagger UI and auto-discovered APIs |

## Performance Notes

- **Discovery runs on each request** to `/dev-helpers/swagger-urls.js` (sub-second performance)
- **File watching is efficient** (uses Node.js fs.watchFile)
- **Caching is cleared per-request** to ensure fresh data
- **Recursive search is limited** to 3 levels deep to avoid scanning large directories

## References

- [Swagger UI Documentation](https://swagger.io/tools/swagger-ui/)
- [Node.js fs.watchFile](https://nodejs.org/api/fs.html#fs_fs_watchfile_filename_options_listener)
