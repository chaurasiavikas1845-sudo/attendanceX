import http from 'node:http';
import { createApp } from '../../server.ts';

interface NetlifyEvent {
  httpMethod: string;
  path: string;
  rawUrl?: string;
  rawQuery?: string;
  headers?: Record<string, string | undefined>;
  multiValueHeaders?: Record<string, string[] | undefined>;
  queryStringParameters?: Record<string, string | undefined> | null;
  body?: string | null;
  isBase64Encoded?: boolean;
}

interface NetlifyResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  isBase64Encoded?: boolean;
}

const expressApp = createApp({
  dataFilePath: '/tmp/mmmut-attendance-cr-store.json',
});

let internalServerPromise: Promise<string> | null = null;

function getInternalBaseUrl(): Promise<string> {
  if (!internalServerPromise) {
    internalServerPromise = new Promise<string>((resolve, reject) => {
      const server = http.createServer(expressApp);
      server.once('error', reject);
      server.listen(0, '127.0.0.1', () => {
        server.unref();
        const addr = server.address();
        if (!addr || typeof addr === 'string') {
          reject(new Error('Failed to bind internal Netlify Express listener.'));
          return;
        }
        resolve(`http://127.0.0.1:${addr.port}`);
      });
    });
  }
  return internalServerPromise;
}

function normalizeApiPath(rawPath: string): string {
  let clean = rawPath || '/';
  if (clean.startsWith('/.netlify/functions/api')) {
    clean = clean.slice('/.netlify/functions/api'.length) || '/';
  }
  if (!clean.startsWith('/api/') && clean !== '/api') {
    clean = clean.startsWith('/') ? `/api${clean}` : `/api/${clean}`;
  }
  return clean;
}

export async function handler(event: NetlifyEvent): Promise<NetlifyResponse> {
  const baseUrl = await getInternalBaseUrl();
  const pathname = normalizeApiPath(event.path);

  let queryString = event.rawQuery ? `?${event.rawQuery}` : '';
  if (!queryString && event.queryStringParameters) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(event.queryStringParameters)) {
      if (typeof v === 'string') params.set(k, v);
    }
    const qs = params.toString();
    if (qs) queryString = `?${qs}`;
  }

  const method = (event.httpMethod || 'GET').toUpperCase();
  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(event.headers || {})) {
    if (typeof v === 'string' && k.toLowerCase() !== 'host' && k.toLowerCase() !== 'content-length') {
      headers[k.toLowerCase()] = v;
    }
  }

  const body =
    method === 'GET' || method === 'HEAD' || !event.body
      ? undefined
      : event.isBase64Encoded
        ? Buffer.from(event.body, 'base64')
        : event.body;

  const res = await fetch(`${baseUrl}${pathname}${queryString}`, {
    method,
    headers,
    body,
  });

  const outHeaders: Record<string, string> = {};
  res.headers.forEach((value, key) => {
    outHeaders[key] = value;
  });

  return {
    statusCode: res.status,
    headers: outHeaders,
    body: await res.text(),
  };
}
