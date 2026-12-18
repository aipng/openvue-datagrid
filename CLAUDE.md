# Project overview

`@aipng/openvue-datagrid` is a Vue 3 library: a server-side paged and sorted data grid on OpenVue, translated to English, Czech and Slovak.

## Commands

```bash
bun run ci          # format check, type-check, tests, build; run it before calling work done
bun run fmt         # dprint, formats in place
bun run type-check  # vue-tsc
bun run test        # vitest, single run
bun run build       # library build into dist/
```

Never use npm; the package manager is bun (`bun.lock`).

## Structure

- `src/components/`: `DataGrid.vue`, `DataGridPaginator.vue`, `AppIcon.vue`.
- `src/locale/`: one file per language plus `index.ts` with the resolving and formatting helpers.
- `src/types.ts`: public types of headers, sort and cursor.
- `src/assets/datagrid.css`: Tailwind entry for the compiled stylesheet; only utilities, no preflight, so the host page is not reset.
- `src/index.ts`: the public API. Anything not exported there is private.

## Conventions

- Do not write code comments; the exception are type annotations the compiler needs.
- Texts live only in `src/locale/*.ts`. A component never contains a literal user-facing string. A new text needs the key in `types.ts` and all three languages; `locale.spec.ts` fails when a language misses a key.
- Do not invent a translation. When unsure of a word in Czech or Slovak, ask.
- Layout and spacing are Tailwind utilities. The package ships them compiled in `dist/openvue-datagrid.css`; the host is not required to run Tailwind.
- `vue` and `openvue` are peer dependencies and external in the build. Do not bundle them.
- Import OpenVue components per file (`import Button from 'openvue/button'`).
- dprint owns formatting (`bun run fmt`); import order is deliberately not sorted.
