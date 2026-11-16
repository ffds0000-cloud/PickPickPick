import { Storage } from '@google-cloud/storage';

// Replit sidecar credentials work in both the workspace and published runtime.
const REPLIT_SIDECAR_ENDPOINT = 'http://127.0.0.1:1106';
const storage = new Storage({
  credentials: {
    audience: 'replit',
    subject_token_type: 'access_token',
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: 'external_account',
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: { type: 'json', subject_token_field_name: 'access_token' },
    },
    universe_domain: 'googleapis.com',
  },
  projectId: '',
});

// Content-addressed public asset: never read the original ZIP at runtime.
// Nieve5677, CC BY 4.0; full attribution is on the configurator page.
export const POER_OBJECT = 'models/poer/537eac0046a096c63f63ccae17ad912122a5e5166ac3d23813807aeed1cceb5c.glb';

export async function findPoerModel() {
  const paths = [...new Set((process.env.PUBLIC_OBJECT_SEARCH_PATHS ?? '')
    .split(',').map((value) => value.trim()).filter(Boolean))];
  if (!paths.length) throw new Error('Public asset storage is not configured');

  for (const path of paths) {
    const [bucket, ...prefix] = path.replace(/^\/+|\/+$/g, '').split('/');
    if (!bucket || !prefix.length) throw new Error('Invalid public asset storage path');
    const file = storage.bucket(bucket).file(`${prefix.join('/')}/${POER_OBJECT}`);
    try {
      const [metadata] = await file.getMetadata();
      return { file, metadata };
    } catch (error) {
      if ((error as { code?: number }).code !== 404) throw error;
    }
  }
  throw new Error('Poer model is missing from public asset storage');
}
