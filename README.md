# DebugPad

Free developer tools that run in your browser: **[debugpad.dev](https://debugpad.dev)**

Your input is processed client-side and is not sent to a server.

## Tools

| Tool | What it does |
| --- | --- |
| [Base64 Encode/Decode](https://debugpad.dev/tools/base64) | Encode and decode Base64 strings, with optional gzip compression. Supports UTF-8. |
| [JWT Inspector](https://debugpad.dev/tools/jwt) | Decode JSON Web Tokens. View header, payload, and claims with readable timestamps. |
| [TOTP Generator](https://debugpad.dev/tools/totp) | Generate time-based one-time passwords from a Base32 secret or `otpauth` URI. |
| [JSON / XML Inspector](https://debugpad.dev/tools/data-inspector) | Run JSONPath or XPath queries against JSON and XML. Also formats, minifies, and validates both. |
| [JSON Formatter & Validator](https://debugpad.dev/tools/json) | Validate, pretty-print, and minify JSON with readable error messages. |

## Development

Requires Node.js 26.

```sh
npm install
npm run dev
```

The dev server runs at <http://localhost:3000>.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm test` | Run the Vitest suite |
| `npm run build` | Build the static export into `out/` |

## Stack

Next.js (static export), React, TypeScript, and Tailwind CSS.

To add a tool, register it in [`src/lib/tools/registry.ts`](src/lib/tools/registry.ts) and add its page under `src/app/tools/`.

## License

[MIT](LICENSE)
