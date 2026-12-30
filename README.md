# @pnpm/plugin-socket

Check dependencies with [Socket](https://socket.dev) before pnpm links them. Your project can keep running on Node.js.

**Preview.** This plugin requires [pnpm's experimental scanner API](https://github.com/pnpm/pnpm/pull/19417). Older versions of pnpm can install the plugin without running the scanner. The package is not yet published to npm.

## Setup

Once the package is published, run these commands at the workspace root with a compatible pnpm build.

```sh
pnpm add --config @pnpm/plugin-socket
pnpm install
```

Commit the workspace configuration and lockfile. No project pnpmfile or Bun installation is required. Keep `pnx` on your PATH.

To check the setup, run `pnpm ci` in a clean checkout with a committed lockfile. In free mode, look for the Socket Security Scanner message before pnpm removes `node_modules`. An up-to-date local install can skip scanning.

## What runs

The plugin runs [Socket's Bun scanner](https://github.com/SocketDev/bun-security-scanner) with `pnx --silent bun@1.5.0`. pnpm downloads and caches Bun on first use. The tool version is pinned in the plugin, outside the project lockfile. The scanner is an exact optional dependency because pnpm config plugins support that dependency format. If the scanner is missing, the scan fails.

Socket receives package names and versions, including transitive dependencies. For non-registry packages, versions can contain source identifiers. Check your organization's policy before scanning private dependencies. Socket provides a free mode. To use your organization's settings, supply `SOCKET_API_TOKEN` through your environment or CI secrets.

A fatal advisory or scanner failure stops installation. Warnings require confirmation and block installation in CI. The check runs before linking. Resolution may already have downloaded packages, and config dependencies load before scanning. Disabling pnpmfiles also disables this plugin.

## Development

Use Node.js 24 or newer and pnpm with support for `pnx bun@1.5.0`.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm test
pnpm pack
```

The tests run the published scanner under Bun with a simulated Socket response. The first run may download Bun. To test the packed plugin before release, publish the tarball to a temporary local registry, point a disposable project at that registry, and follow the setup steps with a pnpm build that includes the scanner API.

## License

MIT
