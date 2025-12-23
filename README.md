# behl-vscode

Behl language support for Visual Studio Code. Syntax highlighting plus rich editing features (diagnostics, symbols, module analysis) powered by the [behl-lsp](https://github.com/behl-lang/behl-lsp) language server compiled to WebAssembly.

## Development

```bash
npm install
npm run compile
```

`compile` builds the TypeScript and runs `fetch-wasm.js`, which obtains the LSP WASM module in this order:

1. `$BEHL_LSP_WASM_DIR` if set,
2. a sibling `../behl-lsp` checkout built with `emcmake cmake -B build-wasm && cmake --build build-wasm`,
3. otherwise the pinned `behl-lsp` release named by `behlLspVersion` in `package.json`.

Press F5 in VS Code to launch the Extension Development Host, then open a `.behl` file.

## Updating the language server

Bump `behlLspVersion` in `package.json` to the `behl-lsp` release tag you want to ship against.
