// The Wi-Fi hint only applies when testing against an API on a computer on the same network
// (http:// on localhost or a private LAN address). The released app talks to the hosted server.
export function isLocalDevelopmentApi(baseUrl: string) {
  try {
    const { protocol, hostname } = new URL(baseUrl);
    return (
      protocol === 'http:' &&
      (hostname === 'localhost' || hostname === '127.0.0.1' || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname))
    );
  } catch {
    return false;
  }
}

export function unreachableMessage(upload: boolean, baseUrl: string, reason = '') {
  if (isLocalDevelopmentApi(baseUrl)) {
    return 'AgriMarket could not reach the service. Check that your phone and computer are on the same Wi-Fi and that the API is running.';
  }
  const message = upload
    ? 'The upload was interrupted. Check your internet connection and try again. If AgriMarket was idle, the server can take up to a minute to wake up.'
    : 'AgriMarket could not be reached. Check your internet connection and try again. If AgriMarket was idle, the server can take up to a minute to wake up.';
  const detail = technicalDetail(reason);
  return detail ? `${message} (Details: ${detail})` : message;
}

// The phone's own reason for a dropped connection, shortened and without any web addresses.
// The generic "Network request failed" adds nothing, so it is left out.
function technicalDetail(reason: string) {
  const text = reason.replace(/https?:\/\/\S+/g, '[server]').replace(/\s+/g, ' ').trim();
  if (!text || /^network request failed$/i.test(text)) return '';
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}
