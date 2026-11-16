import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';

// The original upload remains the source until App Storage can be provisioned.
const archiveName = 'gwm-great-wall-pao-ute_1794841421140.zip';
const entryName = 'source/GWM Great Wall Pao Ute.glb';
let modelPromise: Promise<Buffer> | undefined;

async function readModel() {
  const archive = await readFile(
    path.resolve(process.cwd(), '../../attached_assets', archiveName),
  );
  if (archive.length < 30 || archive.readUInt32LE(0) !== 0x04034b50) {
    throw new Error('Invalid vehicle archive');
  }
  const method = archive.readUInt16LE(8);
  const length = archive.readUInt32LE(18);
  const nameLength = archive.readUInt16LE(26);
  const extraLength = archive.readUInt16LE(28);
  const name = archive.subarray(30, 30 + nameLength).toString('utf8');
  const start = 30 + nameLength + extraLength;
  // This approved archive has a single stored GLB; never extract arbitrary
  // paths or accept a client-supplied filename.
  if (method !== 0 || name !== entryName || length < 12 || start + length > archive.length) {
    throw new Error('Unexpected vehicle archive contents');
  }
  const data = archive.subarray(start, start + length);
  if (data.toString('ascii', 0, 4) !== 'glTF' || data.readUInt32LE(8) !== length) {
    throw new Error('Invalid vehicle model');
  }
  return data;
}

export async function GET() {
  try {
    modelPromise ??= readModel().catch((error: unknown) => {
      modelPromise = undefined;
      throw error;
    });
    const data = await modelPromise;
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': 'model/gltf-binary',
        'Content-Length': String(data.length),
        'Cache-Control': 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return Response.json(
      { error: 'Модель автомобиля временно недоступна. Попробуйте загрузить её снова.' },
      { status: 503 },
    );
  }
}
