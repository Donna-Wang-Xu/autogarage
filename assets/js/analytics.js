// Simple analytics tracking
window.analyticsTrack = function(eventName, properties = {}) {
  // In a real implementation, this would send data to your analytics service
  console.log('Analytics Event:', eventName, properties);
  
  // Example: Send to Google Analytics, Mixpanel, etc.
  // gtag('event', eventName, properties);
  // mixpanel.track(eventName, properties);
};

// Track page views
document.addEventListener('DOMContentLoaded', function() {
  const page = document.body.dataset.page || 'home';
  window.analyticsTrack('page_view', {
    page: page,
    device: getDevice(),
    referrer: document.referrer || ''
  });
});

function getDevice() {
  const w = window.innerWidth;
  if (w <= 767) return 'mobile';
  if (w <= 1023) return 'tablet';
  return 'desktop';
}