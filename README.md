# Swagger UI with Auto-Discovery System

**A customized Swagger UI setup that automatically discovers and displays API documentation from all your sibling repositories.**

This is a fork of [swagger-api/swagger-ui](https://github.com/swagger-api/swagger-ui) enhanced with an **automated discovery system** that eliminates manual API configuration.

> ⚡ **What makes this special?** No more copying swagger.json files around or manually updating configuration. Just clone your API repositories as siblings and they appear automatically!

## Quick Start

```bash
# 1. Clone this repo and all API repos as siblings
git clone <this-repo> ~/code/swagger-ui
cd ~/code/swagger-ui

# 2. Load Node version
source ~/.nvm/nvm.sh && nvm use 20.3.0

# 3. Update all API repos to latest
npm run pull-all-repos

# 4. Start the dev server
node .simple-server.js

# 5. Open http://localhost:3200
```

For detailed setup instructions, see [README-AUTO-DISCOVERY.md](./dev-helpers/README-AUTO-DISCOVERY.md).

## Key Features

✨ **Automatic API Discovery** - Scans all sibling repositories for swagger.json files automatically
🔄 **Two Discovery Modes** - Auto-discovery or curated list, choose what works for your team
📦 **Monorepo-Friendly** - Perfect for teams managing multiple API services in separate repos
🚀 **Zero Configuration** - No manual API registration needed (but optional if you want control)
⚡ **API Proxying** - Seamlessly serves APIs from sibling repos through `/api/*` paths
📋 **Team Ready** - Comprehensive docs and troubleshooting for team onboarding

## What This Provides

This project is a **customized Swagger UI** that adds:

- **Auto-Discovery System** (`dev-helpers/discover-swagger-apis.js`) - Recursively scans all sibling repositories for `*.swagger.json` files
- **Dynamic URL Generation** (`dev-helpers/generate-swagger-urls.js`) - Converts discovered files into Swagger UI format
- **Dev Server** (`.simple-server.js`) - Lightweight Node.js server with API proxying and 5-second re-scan interval
- **Configuration Toggle** (`dev-helpers/api-repos.js`) - Switch between auto-discovery and curated modes instantly
- **Team Scripts** (`npm run pull-all-repos`) - Update all API repos at once
- **Comprehensive Docs** (`dev-helpers/README-AUTO-DISCOVERY.md`) - Complete setup and troubleshooting guide

## Directory Structure

```
~/code/
├── swagger-ui/                    ← This project
│   ├── .simple-server.js          ← Dev server with auto-discovery
│   ├── dev-helpers/
│   │   ├── discover-swagger-apis.js
│   │   ├── generate-swagger-urls.js
│   │   ├── api-repos.js           ← Edit to toggle modes
│   │   └── README-AUTO-DISCOVERY.md
│   └── dist/                      ← Swagger UI bundle (v5.36.0)
├── secure-runtime/                ← Auto-discovered
├── cloud-email/                   ← Auto-discovered
├── cloud-iam/                     ← Auto-discovered
└── ... (all API repos auto-discovered!)
```

## Discovery Modes

### Mode 1: Auto-Discovery (Default) ⚡
Automatically finds all `swagger.json` files in all sibling repositories. Perfect for:
- Dynamic environments with new APIs constantly being added
- Small to medium teams that want zero configuration
- Monorepos with many microservices

**Result:** Discovers 43+ APIs automatically

### Mode 2: Curated List 📋
Explicitly list which repositories to scan. Perfect for:
- Ensuring all team members see consistent APIs
- Hiding APIs that aren't ready for general use
- Large teams that want controlled rollout

**To use:**
```javascript
// In dev-helpers/api-repos.js
const USE_AUTO_DISCOVERY = false
const API_REPOS = ["secure-runtime", "cloud-email", "cloud-iam"]
```

Then restart the server - done!

## Development

### Available Scripts

```bash
# Start dev server on port 3200
node .simple-server.js

# Update all sibling repositories
npm run pull-all-repos

# Test API discovery
node dev-helpers/discover-swagger-apis.js

# Test URL generation
node dev-helpers/generate-swagger-urls.js
```

### Technology Stack

- **Swagger UI** v5.36.0 (latest)
- **Node.js** 20.3.0
- **React** (from Swagger UI)
- **OpenAPI** 2.0, 3.0.0-3.1.0 compatible

## Based On

This is a customized fork of [swagger-api/swagger-ui](https://github.com/swagger-api/swagger-ui). For general Swagger UI documentation, see the upstream repository.

## Documentation

- **[README-AUTO-DISCOVERY.md](./dev-helpers/README-AUTO-DISCOVERY.md)** - Complete guide to the auto-discovery system (read this first!)
- **[Original Swagger UI Docs](https://github.com/swagger-api/swagger-ui)** - For standard Swagger UI features

## Browser Support

Works in the latest versions of Chrome, Safari, Firefox, and Edge.

## License

This project maintains the same Apache 2.0 license as the original Swagger UI.

---

**Have questions?** Check [README-AUTO-DISCOVERY.md](./dev-helpers/README-AUTO-DISCOVERY.md) for comprehensive troubleshooting and team setup guides.
