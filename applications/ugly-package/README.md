# Ugly Package

Ported as a plain application with four lazy pages under /ugly-package and GET /api/ugly-package/raw-request-response. It appears in the main navigation. Pages are public in this development shell.

HTTP API routes and lazy-loaded handlers live in the application's top-level api folder. Handlers call services in modules/ugly/server/lib. Composition generates API Explorer documentation from the existing routing and documentation contracts.

The application declares cat-names ^4.0.0 in its own package.json. Run npm install --legacy-peer-deps here to install application dependencies into its own node_modules. Shared framework peers resolve from my-project/node_modules; legacy-peer-deps prevents npm trying to fetch the unpublished Voyzu peers. package-lock.json pins this application's dependency tree. No workspace symlink or shared dependency hoisting is needed.

The cat image is copied from public-assets/dofle.jpg to ../../public/@voyzu/ugly-package/dofle.jpg, preserving the original asset URL. Composition refreshes this asset automatically and cleans up stale owned assets. Page and HTTP contracts are composed through the host's voyzu.project.json.
