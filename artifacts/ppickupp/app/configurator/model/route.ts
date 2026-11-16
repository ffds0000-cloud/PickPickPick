import { Readable } from 'node:stream';
import { findPoerModel } from '@/lib/poer-storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function serveModel(request: Request, headOnly = false) {
  try {
    const { file, metadata } = await findPoerModel();
    if (!Number.isSafeInteger(Number(metadata.size)) || Number(metadata.size) < 12) {
      throw new Error('Invalid model size');
    }
    const headers = new Headers({
      'Content-Type': 'model/gltf-binary',
      'Content-Length': String(metadata.size),
      // The route is stable, so revalidate daily rather than marking immutable.
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    });
    if (metadata.etag) {
      const etag = `"${metadata.etag.replaceAll('"', '')}"`;
      headers.set('ETag', etag);
      const matches = request.headers.get('if-none-match')?.split(',')
        .some((value) => value.trim().replace(/^W\//, '') === etag || value.trim() === '*');
      if (matches) {
        headers.delete('Content-Length');
        return new Response(null, { status: 304, headers });
      }
    }
    if (headOnly) return new Response(null, { headers });

    // Pin the generation described by the metadata so headers match the bytes.
    const stream = file.bucket.file(file.name, { generation: metadata.generation }).createReadStream();
    request.signal.addEventListener('abort', abort, { once: true });
    stream.once('close', () => request.signal.removeEventListener('abort', abort));
    function abort() { stream.destroy(); }
    if (request.signal.aborted) abort();
    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, { headers });
  } catch {
    return Response.json(
      { error: 'Модель автомобиля временно недоступна. Попробуйте загрузить её снова.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export function GET(request: Request) {
  return serveModel(request);
}

export function HEAD(request: Request) {
  return serveModel(request, true);
}
