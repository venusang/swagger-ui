# Swagger UI Auto-Discovery System

This Swagger UI setup includes a **fully automated discovery system** that scans ALL sibling repositories for `swagger.json` files and displays them in the UI without any configuration needed!

## For Teams 👥

**Before you start:** This project requires all API repositories to be cloned as siblings in the same parent directory. Coordinate with your team to ensure everyone has the same directory structure.

### Recommended Team Setup

1. **Create a shared parent directory** (e.g., `/Users/yourname/code/` or `/home/username/projects/`)
2. **Clone all repositories there:**
   ```bash
   mkdir -p ~/code
   cd ~/code
   git clone <swagger-ui-repo-url> swagger-ui
   git clone <api-1-repo-url> secure-runtime
   git clone <api-2-repo-url> cloud-email
   # ... clone all other API repos
   ```
3. **Everyone uses the same directory structure** to avoid conflicts in `api-repos.js`

### Team Decision: Which Mode?

Discuss with your team and pick one:

| Mode | Best For | Setup |
|------|----------|-------|
| **Auto-Discovery** ⚡ | Small teams, frequent repo additions | No coordination needed |
| **Curated List** 📋 | Larger teams, consistent API set | Edit `api-repos.js` once, everyone benefits |

**Recommendation:** Use **Curated List** mode if you want all teammates to see the same APIs and avoid confusion.

## Requirements

**Important:** The auto-discovery system requires that API repositories are available as **sibling folders** to the `swagger-ui` project.

### Prerequisites

- **Node.js 20.3.0** (specified in `.nvmrc`)
  - If you don't have nvm: [Install nvm](https://github.com/nvm-sh/nvm#installing-and-updating)
  - Then: `nvm install 20.3.0 && nvm use 20.3.0`
- **Git** (for pulling all repos)
- **All API repositories cloned** as sibling directories

### Expected Directory Structure

```
~/code/                               ← Your parent directory
├── swagger-ui/                       ← This project
│   ├── .simple-server.js
│   ├── dev-helpers/
│   │   ├── api-repos.js              ← Edit this to change mode
│   │   ├── discover-swagger-apis.js
│   │   └── README-AUTO-DISCOVERY.md  ← This file
│   └── dist/
├── secure-runtime/                   ← Auto-discovered
├── secure-hub/                       ← Auto-discovered
├── cloud-email/                      ← Auto-discovered
├── cloud-iam/                        ← Auto-discovered
├── cloud-idp/                        ← Auto-discovered
├── cloud-network/                    ← Auto-discovered
├── cloud-resource-manager/           ← Auto-discovered
├── cloud-tfc-synchronization/        ← Auto-discovered
├── cloud-infragraph/                 ← Auto-discovered
├── cloud-admin/                      ← Auto-discovered (31+ APIs!)
├── cloud-billing/                    ← Auto-discovered
├── cloud-vault-service/              ← Auto-discovered
├── boundary/                         ← Auto-discovered
└── ... (any other repos with swagger.json files)
```

## Discovery Modes

The system supports **two flexible modes** - choose what works best for you:

### Mode 1: Auto-Discovery (Default) ⚡
Automatically scans ALL sibling repositories for swagger.json files. Zero configuration needed!

**Use this when:**
- You want to discover all APIs automatically
- You're adding/removing repositories frequently
- You want the system to "just work"

**To enable:** Set `USE_AUTO_DISCOVERY = true` in `api-repos.js`

**Result:** Discovers 43+ APIs across all repositories

### Mode 2: Curated List 📋
Only scan repositories you explicitly list. Full control over which APIs appear.

**Use this when:**
- You want a predictable, curated set of APIs
- You're sharing this with teammates and want consistency
- You want to hide APIs that aren't ready yet

**To enable:** Set `USE_AUTO_DISCOVERY = false` in `api-repos.js` and edit the `API_REPOS` array

**Example - only show critical APIs:**
```javascript
const API_REPOS = [
  "secure-runtime",
  "cloud-email",
  "cloud-iam",
  "cloud-idp"
]
```

### Switching Modes

**Important:** Config changes require a server restart.

1. Edit `api-repos.js` - change `USE_AUTO_DISCOVERY = false`
2. Stop the server - Ctrl+C
3. Start the server again - see Quick Start below
4. Hard refresh browser - Cmd+Shift+R
5. APIs list updates! ✅

## Quick Start

### First Time Setup (Everyone Does This Once)

```bash
# 1. Clone swagger-ui
git clone <swagger-ui-repo> ~/code/swagger-ui
cd ~/code/swagger-ui

# 2. Load nvm and use correct Node version
source ~/.nvm/nvm.sh
nvm use 20.3.0  # Uses version from .nvmrc

# 3. Make sure all API repos are cloned as siblings
# (Ask your team lead or check the team wiki)
# They should be in ~/code/secure-runtime, ~/code/cloud-email, etc.

# 4. Update all repos to latest (one-time or periodic)
npm run pull-all-repos

# 5. Start the dev server
node .simple-server.js

# 6. Open in browser
# http://localhost:3200
```

✅ Done! You should see the Swagger UI with all discovered APIs.

### Daily Usage

```bash
# Start the server (from swagger-ui directory)
source ~/.nvm/nvm.sh && nvm use 20.3.0 && node .simple-server.js

# In another terminal, optionally update all repos
npm run pull-all-repos

# Open http://localhost:3200
```

### Updating All Repositories

To pull the latest changes from all sibling repositories:

```bash
npm run pull-all-repos
```

This script will scan your parent directory for all git repositories and pull the latest updates from each one. Output will show which repos were updated and which had no changes or failed.

**Example output:**
```
📦 Scanning for git repositories in: /Users/username/code

⬇️  Pulling cloud-email...
   ✅ cloud-email updated
⬇️  Pulling cloud-iam...
   ✅ cloud-iam updated
⬇️  Pulling cloud-network...
   ✅ cloud-network updated

✨ Done! Pulled 33 repos, skipped/failed 14
```

### Adding or Removing APIs

The system automatically discovers all swagger.json files in sibling repositories. **There's no configuration to edit!**

Just add or remove repositories in `/Users/vang/code/` and the system will automatically pick them up:

```bash
# To add a new API, clone a repository in /Users/vang/code/
git clone <repo-url> /Users/vang/code/my-new-api

# Then refresh your browser - the new APIs will appear in the dropdown!
```

That's it! No configuration files to edit, no server restarts needed. The discovery runs every 5 seconds and picks up any new repositories automatically.

## How It Works

The auto-discovery system now supports **TWO MODES** (you choose which one):

### Mode Selection: `api-repos.js`
A lightweight configuration file that controls whether the system auto-discovers or uses a curated list:

```javascript
const USE_AUTO_DISCOVERY = true  // Set to false for curated mode
const API_REPOS = [
  "secure-runtime",
  "cloud-email",
  // ... only used when USE_AUTO_DISCOVERY = false
]
```

### Discovery: `discover-swagger-apis.js`
Recursively scans **all sibling directories** in `/Users/vang/code/` (up to 4 levels deep) for `*.swagger.json` files. It automatically finds APIs regardless of directory structure.

No configuration needed - it just finds everything!

**Usage:**
```bash
# Test the discovery manually
node dev-helpers/discover-swagger-apis.js
```

### URL Generation: `generate-swagger-urls.js`
Converts all discovered swagger files into URL objects with display names:
- Clears Node's require cache on each call to pick up new repositories
- Converts kebab-case names to Title Case (e.g., `cloud-email` → `Cloud Email`)
- Transforms relative paths to `/api/*` paths that the server can proxy
- **No configuration file needed!**

**Usage:**
```bash
# Test URL generation manually
node dev-helpers/generate-swagger-urls.js
```

### Server: `.simple-server.js`
A lightweight Node.js HTTP server that:
- Serves the Swagger UI files from `/dist/`
- Serves dev helpers from `/dev-helpers/`
- **Proxies `/api/*` requests** to sibling repositories (e.g., `/api/cloud-email/proto/swagger/hcp.swagger.json`)
- **Re-scans for new APIs every 5 seconds** (automatically picks up new repositories)
- Regenerates the swagger URLs dynamically on each request to `/dev-helpers/swagger-urls.js`

## Architecture

```
swagger-ui (this project)
├── .simple-server.js              # Dev server with API proxy
├── dev-helpers/
│   ├── discover-swagger-apis.js  # Discovery logic (scans all sibling repos)
│   ├── generate-swagger-urls.js  # URL generation
│   ├── dev-helper-initializer.js # Initialize Swagger UI
│   └── index.html                # Main HTML file
└── dist/                         # Pre-built Swagger UI bundle

Sibling repositories (automatically discovered - 43+ APIs!):
├── secure-runtime/
├── secure-hub/
├── cloud-email/
├── cloud-iam/
├── cloud-idp/
├── cloud-network/
├── cloud-resource-manager/
├── cloud-tfc-synchronization/
├── cloud-infragraph/
├── cloud-admin/                  # 31+ APIs automatically discovered!
├── cloud-billing/
├── cloud-vault-service/
├── boundary/
└── ... (any other repos with swagger.json files)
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

✅ **Fully Automatic Discovery** - Scans all sibling repositories - zero configuration!
✅ **No Configuration Files** - Removed the need for `api-repos.js` entirely
✅ **Auto-Refresh** - Server re-scans every 5 seconds for new repositories
✅ **Smart Naming** - Converts repository names to readable display names
✅ **Flexible File Locations** - Finds swagger.json files in any directory structure (up to 4 levels deep)
✅ **API Proxying** - Serves APIs from sibling repos through `/api/*` paths
✅ **Clear Logging** - Server logs discovery progress during startup
✅ **Incredible Scale** - Automatically discovered 43+ APIs across all your repositories!

## Troubleshooting

### Common Setup Issues

#### "Cannot find module 'nvm' or Node version error"

**Solution:**
```bash
# Install nvm if you don't have it
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Then restart your terminal and try:
source ~/.nvm/nvm.sh
nvm use 20.3.0
```

#### "Port 3200 already in use"

**Solution:**
```bash
# Find what's using port 3200
lsof -i :3200

# Kill the process (replace PID with the actual process ID)
kill -9 <PID>

# Or use a different port - edit .simple-server.js line 5:
const PORT = 3201; // Change to any free port
```

#### "API repositories not found"

**Check:**
1. Run `ls ~/code/` and verify all repos are there
2. If repos are elsewhere, ask your team for the correct path
3. If using different directory, update `.simple-server.js` line 10 to your path

### Runtime Issues

#### "No APIs appear in dropdown"

**Cause:** Repositories not found or no swagger.json files present

**Solution:**
1. Verify repositories exist in `/Users/username/code/`
2. Run `node dev-helpers/discover-swagger-apis.js` to debug and see what's found
3. Refresh the browser with Cmd+Shift+R to clear cache
4. Check server logs for discovery progress (look for ✅ Found messages)

#### "Failed to load API definition"

**Cause:** The swagger file exists in a location the discovery script doesn't check

**Solution:** 
1. Verify the file exists: `find /path/to/repo -name "*.swagger.json"`
2. The script searches up to 4 levels deep and skips common directories (node_modules, .git, dist, build, etc.)
3. If still not found, the file might be in a very deep directory - update `discover-swagger-apis.js` to increase `maxDepth` from 4 to 5 or higher

#### "API list hasn't changed after editing api-repos.js"

**Cause:** Browser cache or config not reloaded

**Solution:**
1. **Restart the server** - Ctrl+C then restart with `node .simple-server.js`
2. Hard refresh browser - Cmd+Shift+R (not just Cmd+R)
3. Wait 5 seconds for auto-scan to complete
4. If still not working, check server logs for mode messages (🔍 or 📋)

### Team Issues

#### "Everyone sees different APIs"

**Cause:** Some teammates in auto-discovery, some in curated mode

**Solution:** 
1. Team lead edits `dev-helpers/api-repos.js`
2. Sets `USE_AUTO_DISCOVERY = false` and curates the `API_REPOS` list
3. Commits and pushes the change
4. All teammates restart their servers
5. Now everyone sees the same APIs! ✅

#### "New API repos not showing up for the team"

**Solution (auto-discovery mode):**
1. New repo should be auto-discovered within 5 seconds
2. If not: restart the server
3. If still not: run `node dev-helpers/discover-swagger-apis.js` to debug

**Solution (curated mode):**
1. Team lead adds the repo to `API_REPOS` in `api-repos.js`
2. Commits and pushes
3. All teammates pull latest
4. All teammates restart their servers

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
| `api-repos.js` | Configuration file - toggle between auto-discovery and curated list modes |
| `.simple-server.js` | Main dev server with API proxy and auto-scanning (re-reads config every 5 seconds!) |
| `dev-helpers/pull-all-repos.js` | Updates all sibling repositories with latest changes from git |
| `dev-helpers/discover-swagger-apis.js` | Finds swagger.json files (supports both auto-discovery and curated modes) |
| `dev-helpers/generate-swagger-urls.js` | Converts discovered files to Swagger UI URL format |
| `dev-helpers/dev-helper-initializer.js` | Initializes Swagger UI with discovered APIs |
| `dev-helpers/index.html` | Main HTML file that loads Swagger UI and auto-discovered APIs |

## Performance Notes

- **Discovery runs on each request** to `/dev-helpers/swagger-urls.js` (sub-second performance)
- **File watching is efficient** (uses Node.js fs.watchFile)
- **Caching is cleared per-request** to ensure fresh data
- **Recursive search is limited** to 3 levels deep to avoid scanning large directories

## References

- [Swagger UI Documentation](https://swagger.io/tools/swagger-ui/)
- [Node.js fs.watchFile](https://nodejs.org/api/fs.html#fs_fs_watchfile_filename_options_listener)
