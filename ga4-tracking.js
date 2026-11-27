// GA4 Enhanced Event Tracking for Makhanabazar
(function() {
  // Helper: send GA4 event
  function trackEvent(name, params) {
    if (typeof gtag === 'function') {
      gtag('event', name, params || {});
    }
  }

  // 1. Form submission tracking
  document.addEventListener('submit', function(e) {
    var form = e.target.closest('form');
    if (!form) return;
    var formId = form.id || form.className || 'unknown';
    trackEvent('form_submit', {
      'form_id': formId,
      'form_name': form.getAttribute('name') || formId,
      'page_path': window.location.pathname
    });
  }, true);

  // 2. WhatsApp / wa.me link clicks
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a[href*="wa.me"]');
    if (link) {
      trackEvent('whatsapp_click', {
        'link_text': link.textContent.trim().substring(0, 50),
        'page_path': window.location.pathname
      });
    }
  });

  // 3. Phone link clicks
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a[href^="tel:"]');
    if (link) {
      trackEvent('phone_click', {
        'phone_number': link.href.replace('tel:', ''),
        'page_path': window.location.pathname
      });
    }
  });

  // 4. Email link clicks
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a[href^="mailto:"]');
    if (link) {
      trackEvent('email_click', {
        'page_path': window.location.pathname
      });
    }
  });

  // 5. Outbound link clicks (external links)
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a[href^="http"]');
    if (link && !link.href.includes('makhanabazar.com')) {
      trackEvent('outbound_click', {
        'link_url': link.href.substring(0, 100),
        'link_text': link.textContent.trim().substring(0, 50),
        'page_path': window.location.pathname
      });
    }
  });

  // 6. Scroll tracking (25%, 50%, 75%, 100%)
  var scrollMilestones = {25: false, 50: false, 75: false, 100: false};
  window.addEventListener('scroll', function() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (docHeight <= 0) return;
    var scrollPercent = Math.round((scrollTop / docHeight) * 100);
    
    for (var milestone in scrollMilestones) {
      if (scrollPercent >= milestone && !scrollMilestones[milestone]) {
        scrollMilestones[milestone] = true;
        trackEvent('scroll_depth', {
          'percent': milestone,
          'page_path': window.location.pathname
        });
      }
    }
  });

  // 7. Time on page (30s, 60s, 120s, 300s)
  var timeMilestones = [30, 60, 120, 300];
  var timeFired = [];
  timeMilestones.forEach(function(seconds) {
    setTimeout(function() {
      if (timeFired.indexOf(seconds) === -1) {
        timeFired.push(seconds);
        trackEvent('time_on_page', {
          'seconds': seconds,
          'page_path': window.location.pathname
        });
      }
    }, seconds * 1000);
  });

  // 8. CTA button clicks
  document.addEventListener('click', function(e) {
    var btn = e.target.closest('.btn-primary, .cta-button, .get-quote, [class*="cta"], [class*="quote"]');
    if (btn) {
      trackEvent('cta_click', {
        'cta_text': btn.textContent.trim().substring(0, 50),
        'cta_class': btn.className.substring(0, 80),
        'page_path': window.location.pathname
      });
    }
  });

  // 9. Video plays
  document.addEventListener('play', function(e) {
    if (e.target.tagName === 'VIDEO') {
      trackEvent('video_play', {
        'video_src': e.target.src || e.target.currentSrc,
        'page_path': window.location.pathname
      });
    }
  }, true);

  // 10. File downloads
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a[href$=".pdf"], a[href$=".doc"], a[href$=".xlsx"]');
    if (link) {
      trackEvent('file_download', {
        'file_name': link.href.split('/').pop(),
        'page_path': window.location.pathname
      });
    }
  });

  console.log('GA4 tracking initialized');
})();
