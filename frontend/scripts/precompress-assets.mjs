/**
 * Emit maximum-compression .br and .gz siblings for the text assets in the
 * build output. The server serves these prebuilt siblings directly, which
 * both compresses better than runtime middleware (which must trade
 * compression ratio for response latency) and skips the per-request CPU cost.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import zlib from 'node:zlib';

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);

const buildDir = path.resolve(process.argv[2] ?? 'build');
const compressibleExtensions = new Set([
    '.js',
    '.mjs',
    '.css',
    '.html',
    '.svg',
    '.json',
    '.txt',
    '.map',
    '.webmanifest',
]);
const minSizeBytes = 1024;

async function* walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            yield* walk(fullPath);
        } else {
            yield fullPath;
        }
    }
}

let compressed = 0;
for await (const file of walk(buildDir)) {
    if (!compressibleExtensions.has(path.extname(file))) continue;
    const contents = await fs.readFile(file);
    if (contents.length < minSizeBytes) continue;
    const [brotliBuffer, gzipBuffer] = await Promise.all([
        brotli(contents, {
            params: {
                [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
                [zlib.constants.BROTLI_PARAM_SIZE_HINT]: contents.length,
            },
        }),
        gzip(contents, { level: 9 }),
    ]);
    await Promise.all([
        fs.writeFile(`${file}.br`, brotliBuffer),
        fs.writeFile(`${file}.gz`, gzipBuffer),
    ]);
    compressed += 1;
}
console.log(`precompress-assets: wrote .br and .gz siblings for ${compressed} files`);
