// Make the Behl LSP WASM module available to the extension.
//
// Resolution order:
//   1. $BEHL_LSP_WASM_DIR             - explicit local directory
//   2. ../behl-lsp/build-wasm         - a sibling behl-lsp checkout (local dev)
//   3. GitHub release behlLspVersion  - pinned behl-lsp release artifacts
//
// The files land in out/ where the extension loads them from.

const fs = require('fs');
const path = require('path');

const FILES = ['behl_lsp.wasm', 'behl_lsp.js'];
const outDir = path.join(__dirname, 'out');
const version = require('./package.json').behlLspVersion;
const releaseBase = `https://github.com/behl-lang/behl-lsp/releases/download/${version}`;

function ensureOutDir() {
    if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
    }
}

function localDirWithFiles() {
    const candidates = [];
    if (process.env.BEHL_LSP_WASM_DIR) {
        candidates.push(process.env.BEHL_LSP_WASM_DIR);
    }
    candidates.push(path.join(__dirname, '..', 'behl-lsp', 'build-wasm'));
    candidates.push(path.join(__dirname, '..', 'behl-lsp', 'build'));

    for (const dir of candidates) {
        if (FILES.every(f => fs.existsSync(path.join(dir, f)))) {
            return dir;
        }
    }
    return null;
}

function copyFromLocal(dir) {
    for (const file of FILES) {
        fs.copyFileSync(path.join(dir, file), path.join(outDir, file));
        console.log(`Copied ${file} from ${dir}`);
    }
}

async function downloadFromRelease() {
    for (const file of FILES) {
        const url = `${releaseBase}/${file}`;
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`Failed to download ${url}: ${res.status} ${res.statusText}`);
        }
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(path.join(outDir, file), buf);
        console.log(`Downloaded ${file} from ${url}`);
    }
}

async function main() {
    ensureOutDir();

    const local = localDirWithFiles();
    if (local) {
        copyFromLocal(local);
        console.log('WASM ready (local source).');
        return;
    }

    console.log(`No local WASM found, fetching behl-lsp ${version} release...`);
    try {
        await downloadFromRelease();
        console.log('WASM ready (release source).');
    } catch (err) {
        console.error(`\nCould not obtain the LSP WASM module: ${err.message}`);
        console.error('Either:');
        console.error('  - build behl-lsp locally (sibling ../behl-lsp: emcmake cmake -B build-wasm && cmake --build build-wasm), or');
        console.error('  - set BEHL_LSP_WASM_DIR to a directory containing the files, or');
        console.error(`  - publish a behl-lsp ${version} release with ${FILES.join(' and ')}.`);
        process.exit(1);
    }
}

main();
