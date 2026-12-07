const productionOrigin = 'https://joshiujjwal.github.io';
const productionPath = '/berkshire-letter-explorer/';
const pageLocation = `${productionOrigin}${productionPath}`;
const initializedWindows = new WeakSet();

export const initializeAnalytics = ({ measurementId, window, document }) => {
  const { location, navigator } = window;
  if (location.origin !== productionOrigin ||
      ![productionPath, `${productionPath}index.html`].includes(location.pathname)) return false;
  if (navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
        .some((value) => value === '1' || value === 'yes')) return false;
  if (!measurementId) return false;
  if (typeof measurementId !== 'string' || !/^G-[A-Z0-9]{10}$/.test(measurementId)) {
    window.console.warn('Audience measurement is disabled: invalid GA4 measurement ID.');
    return false;
  }
  if (initializedWindows.has(window)) return false;
  initializedWindows.add(window);

  window.dataLayer = window.dataLayer || [];
  const gtag = function () { window.dataLayer.push(arguments); };
  const page = {
    page_location: pageLocation,
    page_referrer: '',
    page_title: 'Berkshire Letter Explorer',
  };
  gtag('js', new Date());
  gtag('config', measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...page,
    ignore_referrer: true,
  });
  gtag('event', 'page_view', { send_to: measurementId, ...page });

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  script.onerror = () => window.console.warn('Audience measurement could not load; the explorer works without it.');
  document.head.append(script);
  return true;
};
