// Values shipped by earlier env examples; existing copies still carry them.
const legacyPlaceholders = ['tobemodified', 'insertyourdns'];

type OptionalValue = string | null | undefined;

export interface ConfiguredUrlOptions {
  // PostHog is often served through a same-origin reverse proxy such as "/ingest".
  allowRootRelativePath?: boolean;
}

function parseHttpUrl(value: string): URL | undefined {
  try {
    const url = new URL(value);
    const isHttp = url.protocol === 'http:' || url.protocol === 'https:';
    return isHttp && url.hostname ? url : undefined;
  } catch {
    return undefined;
  }
}

export function getConfiguredValue(value: OptionalValue): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || legacyPlaceholders.includes(trimmed.toLowerCase())) {
    return undefined;
  }
  return trimmed;
}

export function getConfiguredUrl(
  value: OptionalValue,
  options: ConfiguredUrlOptions = {}
): string | undefined {
  const configured = getConfiguredValue(value);
  if (!configured) return undefined;
  if (options.allowRootRelativePath && /^\/[^/\s]\S*$/.test(configured)) {
    return configured;
  }
  return parseHttpUrl(configured) ? configured : undefined;
}

export function getSentryDsn(value: OptionalValue): string | undefined {
  const configured = getConfiguredValue(value);
  if (!configured) return undefined;
  const url = parseHttpUrl(configured);
  if (!url?.username) return undefined;
  const projectId = url.pathname.split('/').pop() ?? '';
  return /^\d+$/.test(projectId) ? configured : undefined;
}
