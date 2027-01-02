# Dayflow · My Lists

[Try Dayflow](https://fictjs.github.io/todos-example/) · [Mobile preview](docs/mobile.png) · [Build and deployment](https://github.com/fictjs/todos-example/actions/workflows/pages.yml)

Dayflow is a bilingual task planner built with [Fict](https://github.com/fictjs/fict) 0.40.1 and Fict Kit 0.2.0. Plan your day, organize tasks into lists, and switch between English and Simplified Chinese without losing your draft. Your workspace stays in your browser.

![Dayflow on desktop with a daily plan, task progress, and personal lists](docs/desktop.png)

[Desktop date and time picker](docs/schedule.png) · [Mobile date and time picker](docs/mobile-schedule.png)

## Run locally

Use Node.js 22.18 or later and pnpm 10. The repository pins the pnpm version in `package.json`.

```sh
git clone https://github.com/fictjs/todos-example.git
cd todos-example
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1 --port 5188
```

Open [Dayflow on port 5188](http://127.0.0.1:5188/). On your first visit, Dayflow creates sample tasks relative to your local date. The live demo and your local server each have their own workspace.

## Try the planner

- **Add a task.** Type a title and press Enter. Select **Add** with an empty field to open the full editor, where you can add notes, choose a list, and set a schedule.
- **Organize your day.** Select a task title to edit it, use the star to mark it important, or open **More actions** to move, duplicate, or delete it. Use **Undo** to restore a deleted task.
- **Browse and search.** Select the date on the cover to jump to a day. **Next 7 days** includes today. Press ⌘ K or Ctrl K to search titles and notes across lists.
- **Schedule a task.** Open the calendar beside the input, pick a date, and choose an optional hour and minute. Select **Done**. In the editor, select **Save** to apply changes. You can clear the date and time independently.
- **Manage lists.** Use the plus button next to **My lists** to create a list. Select the pencil on a list to rename or delete it. Deleting a list moves its tasks to **Unlisted**.
- **Personalize the workspace.** Change the cover from its top-right corner or edit your nickname from the sidebar footer. On a phone, open the sidebar with the top-left menu button.

The calendar starts on Monday. Dates use local calendar days, and times use a 24-hour clock with minute precision. If you select only the hour or the minute, the other field defaults to `00`. The picker opens in a bottom drawer on narrow or short screens.

| Calendar shortcut | Action |
| --- | --- |
| Left / Right | Move one day |
| Up / Down | Move one week |
| Home / End | Jump to the first or last day of the week |
| Page Up / Page Down | Move one month |
| Shift + Page Up / Page Down | Move one year |
| Enter / Escape | Select a date or close the current layer |

## Languages and translations

**English is the default**, including in browsers configured for Chinese. Choose **Language** at the bottom of the sidebar to switch to Simplified Chinese or back to English. Dayflow remembers an explicit choice in `dayflow.language`. If storage is unavailable, the choice lasts until you leave or reload the page.

[`@fictjs/i18n`](https://github.com/fictjs/i18n) 0.1.1 updates labels, dates, plural forms, page titles, and accessible names as you switch. Both interface catalogs ship with the app, so switching languages requires no extra request.

1. Edit the English source messages in [locales/en/common.json](locales/en/common.json) and the corresponding [Simplified Chinese translations](locales/zh-CN/common.json).
2. Run `pnpm i18n`. The `@fictjs/i18n-tools` compiler validates message keys and arguments, then writes catalogs and types to the ignored `src/i18n.generated/` directory. Dev startup, builds, type checks, and unit tests run this step automatically. Run it again if you edit translations while the dev server is running.
3. Review [fict-i18n.config.ts](fict-i18n.config.ts) for the source and fallback languages and [src/lib/i18n.ts](src/lib/i18n.ts) for the saved preference and initial render.

The [English](locales/en/examples.json) and [Chinese](locales/zh-CN/examples.json) sample files supply the starter lists and tasks. Dayflow translates a sample field only while it still matches the original value. Your own titles, edits, notes, list names, and nickname stay as you entered them.

## Project guide

| Path | Responsibility |
| --- | --- |
| [src/routes/index.tsx](src/routes/index.tsx) | Kit route, i18n provider, keyboard shortcuts, and responsive navigation |
| [src/lib/planner.ts](src/lib/planner.ts) | Signals, derived views, task actions, and undo |
| [src/lib/tasks.ts](src/lib/tasks.ts) | Local dates, sample data, filtering, and sorting |
| [src/lib/storage.ts](src/lib/storage.ts) | Workspace validation and browser storage |
| [src/components/pickers.tsx](src/components/pickers.tsx) | Calendar, time, list selection, and mobile drawers |
| [src/components/ui/](src/components/ui/) | Local Fict shadcn components |
| [src/styles/](src/styles/) and [public/lake.svg](public/lake.svg) | Responsive layout, themes, and four cover palettes |

### Working with shadcn components

The project uses [`@fictjs/shadcn`](https://github.com/fictjs/shadcn) 0.7.1 with Kit's Node adapter and the `~` alias for `src/`. [fictcn.json](fictcn.json) selects the built-in registry. [fictcn.lock.json](fictcn.lock.json) tracks 40 entries, including the components and supporting utilities.

```sh
pnpm ui doctor
pnpm ui diff
pnpm ui update --dry-run
```

Use `pnpm ui add <name>` to add a component. Review the diff before updating. The local Toast provider accepts a translated close label. The app supplies full date labels to Calendar, mounts nested Select menus when opened, and restores keyboard focus after deleting a task.

### Data and privacy

The route uses `ssr: false`. Tasks and preferences live in `localStorage` under `dayflow.workspace.v1`. Tabs on the same origin share workspace updates, and the last write wins. Changing browsers, domains, or ports gives you a separate workspace.

Clearing site data removes your tasks. There is no account or cloud backup. If storage is blocked or the saved workspace cannot be read, Dayflow displays a warning, leaves the existing record intact, and keeps changes only for that visit.

## Test and build

```sh
pnpm ui doctor
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

To run the production suite in Chromium, Firefox, and WebKit, build the Kit app first. Playwright starts its own server.

```sh
pnpm build
pnpm exec playwright install chromium firefox webkit
TEST_PRODUCTION=1 pnpm test:e2e --browser=all
```

To serve that build yourself, run `HOST=127.0.0.1 PORT=3000 node dist/index.js`.

## GitHub Pages

The [static entry point](src/entry-pages.ts) mounts the same home page directly in the browser. Vite writes the site to `dist/pages/` with relative asset paths and a separate bundle for third-party dependencies. Check this entry point when adding routes or server-side data loading.

```sh
pnpm build:pages
pnpm exec playwright install chromium
pnpm test:pages
pnpm preview:pages --host 127.0.0.1 --port 4173
```

Open the [local Pages preview](http://127.0.0.1:4173/todos-example/) to test the same project path as the public site.

The [Pages workflow](.github/workflows/pages.yml) checks the component setup, types, lint rules, and unit tests on pushes and pull requests to `main`. It then builds the static site and runs the Chromium suite. A successful build on `main` deploys to GitHub Pages. You can also run the workflow manually from the Actions tab.
