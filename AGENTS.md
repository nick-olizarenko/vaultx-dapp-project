# VaultX proof of concept

[ReadMe.md](ReadMe.md) documents the product and its PoC limits. [TESTING.md](TESTING.md) covers local contract verification. Use [src/](src/) for the Vite frontend, [server/](server/) for the API and [contracts/](contracts/) for Solidity. Follow the tracked [package.json](package.json) for scripts. `npm run dev:local` binds the Vite server to loopback.

Use local test networks and fixtures for verification. Use [.env.default](.env.default) to identify configuration names and keep private keys out of tracked files.

See [research guidance](docs/research.md).
