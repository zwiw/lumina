// Utilitare mici: router, citire JSON, răspunsuri, erori

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function json(res, status, body) {
  const data = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    // CORS - necesar la laboratorul 4, când Angular (localhost:4200) apelează API-ul
    'Access-Control-Allow-Origin': process.env.CORS_ORIGIN ?? 'http://localhost:4200',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(data);
}

export async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 100_000) throw new HttpError(413, 'Corpul cererii este prea mare.');
    chunks.push(chunk);
  }
  if (chunks.length === 0) throw new HttpError(400, 'Corpul cererii este gol.');
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'JSON invalid.');
  }
}

// Router minimal: /api/filme/:id -> { id }
export class Router {
  #routes = [];

  add(method, path, handler) {
    const keys = [];
    const regex = new RegExp(
      '^' + path.replace(/:([a-zA-Z]+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$',
    );
    this.#routes.push({ method, regex, keys, handler });
  }

  get = (p, h) => this.add('GET', p, h);
  post = (p, h) => this.add('POST', p, h);
  put = (p, h) => this.add('PUT', p, h);
  delete = (p, h) => this.add('DELETE', p, h);

  async handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'OPTIONS') return json(res, 204);

    let pathMatched = false;
    for (const r of this.#routes) {
      const m = r.regex.exec(url.pathname);
      if (!m) continue;
      pathMatched = true;
      if (r.method !== req.method) continue;
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return r.handler({ req, res, params, query: url.searchParams });
    }
    throw new HttpError(pathMatched ? 405 : 404, pathMatched ? 'Metodă nepermisă.' : 'Rută inexistentă.');
  }
}
