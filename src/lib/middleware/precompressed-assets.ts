import fs from 'fs';
import path from 'path';
import type { RequestHandler } from 'express';
import mime from 'mime';

type EncodingCandidate = {
    extension: string;
    encoding: string;
};

const candidates: EncodingCandidate[] = [
    { extension: '.br', encoding: 'br' },
    { extension: '.gz', encoding: 'gzip' },
];

/**
 * Serve prebuilt .br/.gz siblings of static assets when the client accepts
 * them. The frontend build emits these at maximum compression, which beats
 * the runtime compression middleware (which must favor speed) and costs no
 * CPU per request. Requests are rewritten to the sibling file before
 * express.static runs; the compression middleware skips responses that
 * already carry a Content-Encoding.
 */
export function precompressedAssets(publicFolder: string): RequestHandler {
    return (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
            next();
            return;
        }
        const acceptEncoding = req.headers['accept-encoding'];
        const accepted =
            typeof acceptEncoding === 'string' ? acceptEncoding : '';
        const requestPath = req.path;
        // Only rewrite paths that resolve inside the public folder.
        const normalized = path.normalize(requestPath);
        if (normalized.includes('..')) {
            next();
            return;
        }
        for (const candidate of candidates) {
            if (!accepted.includes(candidate.encoding)) {
                continue;
            }
            const siblingPath = path.join(
                publicFolder,
                `${normalized}${candidate.extension}`,
            );
            if (fs.existsSync(siblingPath)) {
                const contentType = mime.getType(normalized);
                if (contentType) {
                    res.setHeader('Content-Type', contentType);
                }
                res.setHeader('Content-Encoding', candidate.encoding);
                res.setHeader('Vary', 'Accept-Encoding');
                req.url = `${req.url}${candidate.extension}`;
                break;
            }
        }
        next();
    };
}
