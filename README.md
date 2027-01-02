# Alaka

Personal finance management, built with Vue 3, TypeScript, Vite, Pinia and Tailwind CSS.

Accounts come from the [alaka-backend](https://github.com/KhunnithMeng/alaka-backend) project, which
must be running. Start it there with `./vendor/bin/sail up -d`, then run `npm run dev` here and open
http://localhost:5173. The development server passes `/api` on to http://127.0.0.1:8000, or to the
address in the `API_URL` environment variable.

Categories and records are still sample data from `src/services/mock`, and changes to them last only
until the page is reloaded. The profile page shows the account, but cannot change it yet.

## Structure

| Folder | Contents |
| --- | --- |
| `src/views` | One component per route |
| `src/layouts` | Page frames: signed in (`AppLayout`) and signed out (`AuthLayout`) |
| `src/components/ui` | Reusable building blocks with no business logic |
| `src/components/layout`, `auth`, `transactions`, `categories`, `dashboard` | Components for one area of the app |
| `src/composables` | Reusable stateful logic (`useForm`, `useToast`, `useTheme`) |
| `src/stores` | Shared state (Pinia) |
| `src/services` | Async data access: API clients in `api`, and sample data in `mock` |
| `src/utils` | Pure functions: money, calculations, validators |

Money is stored as integer cents. Theme colors and breakpoints are in `src/assets/main.css`.

## Backend

The API of the Laravel backend is described in [docs/api](docs/api/backend-guide.md):
the [contract](docs/api/openapi.yaml) and a [guide](docs/api/backend-guide.md) to building it.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

These answer the API requests themselves (`e2e/fakeApi.ts`), so they need no backend.

```sh
# Install browsers for the first run
npx playwright install

# When testing on CI, must build the project first
npm run build

# Runs the end-to-end tests
npm run test:e2e
# Runs the tests only on Chromium
npm run test:e2e -- --project=chromium
# Runs the tests of a specific file
npm run test:e2e -- tests/example.spec.ts
# Runs the tests in debug mode
npm run test:e2e -- --debug
```
