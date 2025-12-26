/**
 * Configuration for LogForge Login E2E tests
 */

// Helper function to ensure URL has protocol
function ensureProtocol(url: string, defaultProtocol: string = 'http://'): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return `${defaultProtocol}${url}`;
}

export const config = {
  // Base URLs - ensure protocol is present (no port assumption for Docker)
  get baseUrl(): string {
    const baseUrl = process.env.BASE_URL || 'localhost';
    return ensureProtocol(baseUrl);
  },
  
  // Login page URL - ensure protocol is present (no port assumption for Docker)
  get loginPageUrl(): string {
    const loginUrl = process.env.LOGIN_PAGE_URL || 'localhost/login';
    return ensureProtocol(loginUrl);
  },
  
  // Test credentials for LogForge login
  email: process.env.LOGIN_EMAIL || 'admin@logforge.com',
  password: process.env.LOGIN_PASSWORD || 'logforge@admin2025',
  
  // Timeouts
  timeouts: {
    navigation: 30000,
    element: 5000,
  },
};

