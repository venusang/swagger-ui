/**
 * Configuration for API repositories to scan for swagger.json files.
 * These repositories are expected to be sibling directories in the parent folder.
 */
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

module.exports = { API_REPOS };
