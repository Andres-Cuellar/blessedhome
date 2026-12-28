#!/usr/bin/env node
// Compatibility shim for hosting setups whose deploy command is still `npx wrangler deploy`.
// This project builds with @astrojs/cloudflare v15, which outputs Build Output for the
// Cloudflare CLI (`cf`) in .cloudflare/output/v1. Wrangler refuses to deploy that format,
// so `wrangler deploy` is delegated to `cf deploy --prebuilt` (deploys the existing build).
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
if (args[0] !== 'deploy') {
  console.error('This project builds with the Cloudflare CLI. Use `npm run deploy` (astro build && cf deploy --prebuilt).');
  process.exit(1);
}

const result = spawnSync('npx', ['cf', 'deploy', '--prebuilt', ...args.slice(1)], { stdio: 'inherit' });
if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
