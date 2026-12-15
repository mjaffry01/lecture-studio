export function isStudioRequest(req, hostedOrigin = '') {
  const origin = req.headers.origin;
  if (hostedOrigin) {
    return req.method === 'GET' ? !origin || origin === hostedOrigin : origin === hostedOrigin;
  }
  const host = req.headers.host || '';
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) && (!origin || origin === `http://${host}`);
}
