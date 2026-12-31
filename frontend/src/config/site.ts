// Public website + support contacts. The website is served by EAS Hosting.
// Primary domain: tidetrailapp.app (HTTPS is enforced by the .app TLD itself).
// tidetrailapp.com is the alias — it 301-redirects to the primary domain.
// tidetrail.expo.app remains the deployment origin EAS Hosting serves.
// NOTE: mail only arrives at the support address once Cloudflare Email
// Routing is configured — it is display text until then.
export const SITE_URL = 'https://tidetrailapp.app';
export const SITE_DOMAIN = 'tidetrailapp.app';
export const SITE_ALIAS = 'tidetrailapp.com';
export const LEGACY_SITE_URL = 'https://tidetrail.expo.app';
export const SUPPORT_EMAIL = 'support@tidetrailapp.app';
export const PRIVACY_PATH = '/privacy';
export const PRIVACY_URL = `${SITE_URL}${PRIVACY_PATH}`;

// UK company registration (Companies House). Update these once the
// registration completes — the website footer renders them automatically.
export const COMPANY_NAME = 'TideTrail Ltd';
export const COMPANY_REGISTRATION_NOTE =
  'Registered in England & Wales · Company no. pending';
