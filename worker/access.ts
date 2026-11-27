type AccessHeader = { alg?: string; kid?: string };
type Claims = { iss?: string; aud?: string[] | string; exp?: number; nbf?: number; email?: string };
type AccessKey = JsonWebKey & { kid?: string; alg?: string };
const cachedKeys = new Map<string, { expires: number; keys: AccessKey[] }>();

function decode(part: string) {
  return Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (character) => character.charCodeAt(0));
}

export async function authorize(token: string | null, team: string, audience: string, allowedEmail: string) {
  if (!token || !/^[a-z0-9-]+\.cloudflareaccess\.com$/i.test(team)) return null;
  try {
    const [header, payload, signature, extra] = token.split('.');
    if (!header || !payload || !signature || extra !== undefined) return null;
    const decoder = new TextDecoder();
    const metadata: AccessHeader = JSON.parse(decoder.decode(decode(header)));
    const claims: Claims = JSON.parse(decoder.decode(decode(payload)));
    const issuer = 'https://' + team;
    const now = Date.now() / 1000;
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    const email = claims.email?.toLowerCase();
    if (metadata.alg !== 'RS256' || !metadata.kid || claims.iss !== issuer || !aud.includes(audience) ||
      typeof claims.exp !== 'number' || claims.exp <= now ||
      (claims.nbf !== undefined && (typeof claims.nbf !== 'number' || claims.nbf > now)) ||
      !email || email !== allowedEmail) return null;

    let key = cachedKeys.get(team);
    if (!key || key.expires < now || !key.keys.some((item) => item.kid === metadata.kid)) {
      const response = await fetch(issuer + '/cdn-cgi/access/certs');
      if (!response.ok) return null;
      const data = await response.json() as { keys: AccessKey[] };
      key = { keys: data.keys, expires: now + 300 };
      cachedKeys.set(team, key);
    }
    const jwk = key.keys.find((item) => item.kid === metadata.kid && item.kty === 'RSA');
    if (!jwk) return null;
    const cryptoKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, decode(signature), new TextEncoder().encode(header + '.' + payload));
    return valid ? email : null;
  } catch {
    return null;
  }
}
