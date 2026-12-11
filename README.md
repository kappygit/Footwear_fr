# Karishma Footwear ERP frontend

The frontend is a React 19 and TypeScript application built with Vite. It uses
Frappe's REST and whitelisted-method endpoints and is designed to work through
the same-origin proxy in development and deployment.

## Project structure

```text
src/
  api/          HTTP transport, Frappe errors, and domain API modules
  assets/       Images and other imported static assets
  components/   Reusable UI, layout, and business-facing presentation
  config/       Validated runtime/build configuration
  context/      App-wide transient UI state (notifications)
  hooks/        Reusable React behavior and auth state
  pages/        Route-level screens grouped by business domain
  App.tsx       Routes and provider composition
  main.tsx      Browser entry point
```

## Configuration

Copy `.env.example` to `.env.local` and set values for the current environment.
Vite exposes only `VITE_` variables to frontend code; never place credentials or
private keys in these variables.

- `VITE_API_BASE_URL` sets the browser API base URL. Use `/` for the same-origin
  Frappe deployment.
- `VITE_API_PROXY_TARGET` sets the development server's Frappe proxy target.
  It defaults to `http://127.0.0.1:8000`.

The API base URL is validated at startup. The proxy setting is used only by
Vite's development server.

## Module and state conventions

- Keep route-specific rendering and interaction state in its page folder.
- Put shared presentation in `components/`; put reusable behavior in `hooks/`.
- Keep HTTP transport and error normalization in `api/client.ts` and
  `api/errors.ts`. Put endpoint-specific operations and response types in
  domain API modules under `api/`, rather than adding new request logic to
  shared UI components.
- Use `AuthProvider` for cross-route authentication state and `ToastProvider`
  for transient notifications. Add a global store only when state genuinely
  needs to be shared beyond these existing contexts.
- Prefer descriptive `PascalCase` for React components/types and `camelCase`
  for functions, values, and files. Keep page folders grouped by business
  domain.
- Surface request failures with the normalized API message or an explicit
  fallback; do not convert network failures into unauthenticated/success
  results.

## Commands

```sh
npm run dev
npm run lint
npm run build
```
# Footwear_fr
