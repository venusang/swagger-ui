/* eslint-disable no-undef */
// Swagger URLs are auto-discovered and injected by the server via /dev-helpers/swagger-urls.js
// If not defined, fall back to empty array
if (typeof swaggerUrls === 'undefined') {
  const swaggerUrls = [];
}

function initSwaggerUI() {
  if (typeof window.SwaggerUIBundle === 'undefined' || typeof window.SwaggerUIStandalonePreset === 'undefined') {
    console.log('SwaggerUIBundle not loaded yet, retrying...');
    setTimeout(initSwaggerUI, 100);
    return;
  }

  // Build a system
  const ui = SwaggerUIBundle({
    url: "https://petstore.swagger.io/v2/swagger.json",
    dom_id: "#swagger-ui",
    presets: [
      SwaggerUIBundle.presets.apis,
      SwaggerUIStandalonePreset
    ],
    urls: swaggerUrls,
    plugins: [
      SwaggerUIBundle.plugins.DownloadUrl
    ],
    // requestSnippetsEnabled: true,
    layout: "StandaloneLayout"
  })

  window.ui = ui

  ui.initOAuth({
    clientId: "your-client-id",
    clientSecret: "your-client-secret-if-required",
    realm: "your-realms",
    appName: "your-app-name",
    scopeSeparator: " ",
    scopes: "openid profile email phone address",
    additionalQueryStringParams: {},
    useBasicAuthenticationWithAccessCodeGrant: false,
    usePkceWithAuthorizationCodeGrant: false
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSwaggerUI);
} else {
  initSwaggerUI();
}
