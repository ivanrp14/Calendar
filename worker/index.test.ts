// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import worker from './index';

afterEach(() => vi.unstubAllGlobals());

it('protege las fotos y el guardado incluso si se accede directamente al Worker', async () => {
  const team = 'calendario.cloudflareaccess.com';
  const fetchAsset = vi.fn(async () => new Response('foto privada'));
  const env = {
    ACCESS_TEAM_DOMAIN: team,
    ACCESS_AUD: 'calendario',
    ALLOWED_EMAIL: 'persona@example.com',
    ASSETS: { fetch: fetchAsset },
    DB: { prepare: vi.fn(), batch: vi.fn() },
  };
  const url = 'https://calendario.example.workers.dev/assets/foto.jpg';
  const keys = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true, ['sign', 'verify'],
  );
  const publicKey = await crypto.subtle.exportKey('jwk', keys.publicKey);
  vi.stubGlobal('fetch', async () => Response.json({ keys: [{ ...publicKey, kid: 'test' }] }));
  const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const encode = (part: unknown) => base64url(new TextEncoder().encode(JSON.stringify(part)));
  const header = encode({ alg: 'RS256', kid: 'test' });
  const claims = { iss: 'https://' + team, aud: ['calendario'], exp: Date.now() / 1000 + 300 };
  const payload = encode({ ...claims, email: env.ALLOWED_EMAIL });
  const sign = async (data: string) => base64url(new Uint8Array(
    await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, new TextEncoder().encode(data)),
  ));
  const signature = await sign(header + '.' + payload);
  const headers = (token: string) => ({ 'Cf-Access-Jwt-Assertion': token });

  expect((await worker.fetch(new Request(url), { ...env, ACCESS_AUD: '' })).status).toBe(503);
  expect((await worker.fetch(new Request(url), env)).status).toBe(403);
  const altered = encode({ ...claims, email: env.ALLOWED_EMAIL, exp: claims.exp + 60 });
  expect((await worker.fetch(new Request(url, { headers: headers(header + '.' + altered + '.' + signature) }), env)).status).toBe(403);
  const outsider = header + '.' + encode({ ...claims, email: 'otra@example.com' });
  expect((await worker.fetch(new Request(url, { headers: headers(outsider + '.' + await sign(outsider)) }), env)).status).toBe(403);
  expect(fetchAsset).not.toHaveBeenCalled();

  const authorized = headers(header + '.' + payload + '.' + signature);
  const response = await worker.fetch(new Request(url, { headers: authorized }), env);
  expect(await response.text()).toBe('foto privada');
  expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  expect((await worker.fetch(new Request(new URL('/api/progress', url), {
    method: 'POST', headers: { ...authorized, Origin: 'https://otro.example', 'Content-Type': 'application/json' }, body: '{}',
  }), env)).status).toBe(403);
  expect(env.DB.prepare).not.toHaveBeenCalled();
});
