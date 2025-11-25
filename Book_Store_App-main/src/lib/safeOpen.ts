// ========================================
// 🔐 SAFE EXTERNAL WINDOW OPEN HELPER
// ========================================

/**
 * Safely open an external URL in a new/tabbed window while preventing
 * reverse tabnabbing and restricting to allowed hosts.
 */
export function safeOpenExternal(url: string, target: '_blank' | '_self' = '_blank') {
  try {
    const parsed = new URL(url);

    // Only allow HTTPS, and restrict to known WhatsApp hosts for now
    const allowedHosts = new Set<string>(['wa.me', 'api.whatsapp.com']);
    const isHttps = parsed.protocol === 'https:';
    const isAllowedHost = allowedHosts.has(parsed.hostname);

    if (!isHttps || !isAllowedHost) {
      console.warn('Blocked external URL (not allowed):', url);
      return;
    }

    const features = target === '_blank' ? 'noopener,noreferrer' : undefined;
    const win = window.open(parsed.toString(), target, features);
    if (win) {
      // Extra safety
      win.opener = null;
    }
  } catch (err) {
    console.error('Invalid URL passed to safeOpenExternal:', url, err);
  }
}

/**
 * Convenience method for WhatsApp links
 */
export function openWhatsApp(url: string) {
  safeOpenExternal(url, '_blank');
} 