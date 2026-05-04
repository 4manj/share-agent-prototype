// Build prefilled X / Telegram share-intent URLs for a given agent share link.

export function buildShareUrl(slug: string, baseUrl?: string): string {
  // In the prototype we use whatever the runtime origin is.
  if (baseUrl) return `${baseUrl}/share/${slug}`;
  if (typeof window !== 'undefined') return `${window.location.origin}/share/${slug}`;
  return `/share/${slug}`;
}

export function buildXIntent(agentName: string, slug: string, baseUrl?: string): string {
  const url = buildShareUrl(slug, baseUrl);
  const text = `Import ${agentName} on Suzi`;
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function buildTelegramIntent(agentName: string, slug: string, baseUrl?: string): string {
  const url = buildShareUrl(slug, baseUrl);
  const text = `Import ${agentName} on Suzi`;
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}
