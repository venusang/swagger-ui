/**
 * Configuration for API repositories to scan for swagger.json files.
 * These repositories are expected to be sibling directories in the parent folder.
 *
 * Set USE_AUTO_DISCOVERY to:
 *   - true  = Auto-discover all repos with swagger.json files (zero-config, finds 43+ APIs)
 *   - false = Use only the repos listed in API_REPOS (curated, predictable)
 */

// Toggle between auto-discovery and curated list
const USE_AUTO_DISCOVERY = true

// Curated list of repositories to scan (only used if USE_AUTO_DISCOVERY is false)
const API_REPOS = [
  "secure-runtime",
  "secure-hub",
  "cloud-email",
  "cloud-iam",
  "cloud-idp",
  "cloud-network",
  "cloud-resource-manager",
  "cloud-tfc-synchronization",
  "cloud-infragraph"
]

module.exports = { USE_AUTO_DISCOVERY, API_REPOS }
