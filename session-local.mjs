import worker from "./public/_worker.js";
export async function handleSession(req, res) {
  const host = req.headers.host;
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host)) {
    res.writeHead(403);
    res.end();
    return req.url;
  }
  try {
    const body = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 16384) throw Error();
      body.push(chunk);
    }
    const incoming = new Request("http://" + host + req.url, {
      method: req.method,
      headers: req.headers,
      body: Buffer.concat(body),
    });
    const response = await worker.fetch(incoming, {
      DENTAL_LOCAL_API: process.env.DENTAL_LOCAL_API,
    });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(400);
    res.end();
  }
  return req.url;
}
