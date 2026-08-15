/* Della Torre & Co — site behaviour
   Vanilla JS, no dependencies. Everything degrades gracefully:
   with JS off the page is still fully readable and the form falls back to email. */

(function () {
  'use strict';

  /* ----------------------------------------------------------------------
     Config
     ---------------------------------------------------------------------- */

  // n8n webhook (or any endpoint accepting a JSON POST) that receives contact form
  // submissions. Leave empty and the form falls back to opening the visitor's
  // email client with the message pre-filled.
  var FORM_ENDPOINT = '';

  var CONTACT_EMAIL = 'hello@dellatorreco.com';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ----------------------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------------------- */

  function initReveal() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    var prep = function (el, index) {
      el.classList.add('is-prepped');
      el.style.transitionDelay = (index * 80) + 'ms';
      io.observe(el);
    };

    $$('[data-reveal]').forEach(function (el) { prep(el, 0); });
    $$('[data-reveal-group]').forEach(function (group) {
      Array.prototype.slice.call(group.children).forEach(prep);
    });
  }

  /* ----------------------------------------------------------------------
     Scroll: progress bar, nav shadow, parallax, active section
     ---------------------------------------------------------------------- */

  function initScroll() {
    var bar = $('[data-progress]');
    var nav = $('[data-nav]');
    var parallaxEls = reducedMotion ? [] : $$('[data-parallax]');
    var navLinks = $$('[data-navlink]');
    var sectionIds = ['services', 'process', 'work', 'about', 'contact'];
    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;

      if (bar) bar.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0) + '%';
      if (nav) nav.classList.toggle('is-scrolled', doc.scrollTop > 10);

      parallaxEls.forEach(function (el) {
        var rect = el.parentElement.getBoundingClientRect();
        var offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * parseFloat(el.dataset.parallax);
        el.style.transform = 'translateY(' + offset + 'px)';
      });

      var active = '';
      sectionIds.forEach(function (id) {
        var section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top < window.innerHeight * 0.4) active = id;
      });
      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.dataset.navlink === active);
      });
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
  }

  /* ----------------------------------------------------------------------
     Mobile menu
     ---------------------------------------------------------------------- */

  function initMenu() {
    var toggle = $('[data-menu-toggle]');
    var menu = $('[data-menu]');
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', function () {
      setOpen(menu.hidden);
    });

    $$('a', menu).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 860) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
  }

  /* ----------------------------------------------------------------------
     Hero word rotator (type → hold → delete → next)
     ---------------------------------------------------------------------- */

  function initRotator() {
    var target = $('[data-rotator]');
    if (!target || reducedMotion) return;

    var words = ['work', 'follow-ups', 'reports', 'busywork'];
    var HOLD_TICKS = 6;
    var index = 0;
    var chars = words[0].length;
    var hold = 0;
    var deleting = false;

    setInterval(function () {
      var word = words[index];

      if (deleting) {
        chars--;
        if (chars <= 0) {
          chars = 0;
          deleting = false;
          index = (index + 1) % words.length;
        }
      } else if (chars < word.length) {
        chars++;
      } else if (hold < HOLD_TICKS) {
        hold++;
      } else {
        hold = 0;
        deleting = true;
      }

      target.textContent = words[index].slice(0, chars) || ' ';
    }, 140);
  }

  /* ----------------------------------------------------------------------
     Marquee — clone the strip so the -50% loop is seamless
     ---------------------------------------------------------------------- */

  function initMarquee() {
    var track = $('[data-marquee]');
    if (!track) return;
    var group = track.firstElementChild;
    if (!group) return;
    var clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  }

  /* ----------------------------------------------------------------------
     Animated counters
     ---------------------------------------------------------------------- */

  function initCounters() {
    var wrap = $('[data-counters]');
    if (!wrap) return;

    function run() {
      $$('[data-counter]', wrap).forEach(function (el) {
        var target = parseInt(el.dataset.counter, 10);
        if (reducedMotion) { el.textContent = target.toLocaleString('en-US'); return; }

        var start = performance.now();
        var tick = function (now) {
          var p = Math.min(1, (now - start) / 1400);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }

    if (!('IntersectionObserver' in window)) { run(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        run();
      });
    }, { threshold: 0.3 });
    io.observe(wrap);
  }

  /* ----------------------------------------------------------------------
     Process timeline draw-in
     ---------------------------------------------------------------------- */

  function initTimeline() {
    var timeline = $('[data-timeline]');
    if (!timeline) return;

    function draw() {
      $$('[data-marker]', timeline).forEach(function (marker, i) {
        var delay = reducedMotion ? 0 : i * 350;
        marker.style.transitionDelay = delay + 'ms';
        marker.style.background = '#F2600C';
        var seg = $('[data-seg="' + i + '"]', timeline);
        if (seg) {
          seg.style.transitionDelay = (delay + 150) + 'ms';
          seg.style.transform = 'scaleX(1)';
        }
      });
    }

    if (!('IntersectionObserver' in window)) { draw(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        draw();
      });
    }, { threshold: 0.3 });
    io.observe(timeline);
  }

  /* ----------------------------------------------------------------------
     Card tilt
     ---------------------------------------------------------------------- */

  function initTilt() {
    if (reducedMotion || !window.matchMedia('(hover: hover)').matches) return;

    $$('[data-tilt]').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(800px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 4) + 'deg) translateY(-6px)';
        var icon = $('[data-icon]', card);
        if (icon) icon.style.transform = 'rotate(' + (x * 10) + 'deg) scale(1.08)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
        var icon = $('[data-icon]', card);
        if (icon) icon.style.transform = '';
      });
    });
  }

  /* ----------------------------------------------------------------------
     Testimonials carousel
     ---------------------------------------------------------------------- */

  function initQuotes() {
    var root = $('[data-quotes]');
    if (!root) return;

    var textEl = $('[data-quote-text]', root);
    var whoEl = $('[data-quote-who]', root);
    var dotsEl = $('[data-quote-dots]', root);

    var testimonials = [
      { text: '"They replaced our CRM, three spreadsheets and a prayer with one system."', who: 'Operations Lead · US chocolate manufacturer' },
      { text: '"The reorder alerts alone pay for the whole thing. We call clients before they even notice they’re running low."', who: 'Sales Director · specialty coffee roaster' },
      { text: '"I used to spend Sunday nights building reports. Now they’re in my inbox before I wake up."', who: 'Founder · corporate gifting company' }
    ];

    var index = 0;
    var paused = false;

    var dots = testimonials.map(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'quotes__dot';
      dot.setAttribute('aria-label', 'Testimonial ' + (i + 1));
      dot.addEventListener('click', function () { show(i); });
      dotsEl.appendChild(dot);
      return dot;
    });

    function show(i) {
      index = i;
      textEl.textContent = testimonials[i].text;
      whoEl.textContent = testimonials[i].who;
      dots.forEach(function (dot, di) {
        dot.classList.toggle('is-active', di === i);
        dot.setAttribute('aria-selected', String(di === i));
      });
    }

    show(0);

    root.addEventListener('mouseenter', function () { paused = true; });
    root.addEventListener('mouseleave', function () { paused = false; });
    root.addEventListener('focusin', function () { paused = true; });
    root.addEventListener('focusout', function () { paused = false; });

    if (!reducedMotion) {
      setInterval(function () {
        if (!paused) show((index + 1) % testimonials.length);
      }, 5000);
    }
  }

  /* ----------------------------------------------------------------------
     Live clocks (Buenos Aires / New York)
     ---------------------------------------------------------------------- */

  function initClock() {
    var el = $('[data-clock]');
    if (!el) return;

    function fmt(tz) {
      return new Intl.DateTimeFormat('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz
      }).format(new Date());
    }

    function render() {
      el.textContent = "It's now " + fmt('America/Argentina/Buenos_Aires') +
        ' in Buenos Aires · ' + fmt('America/New_York') + ' in New York';
    }

    render();
    setInterval(render, 30000);
  }

  /* ----------------------------------------------------------------------
     Contact form
     ---------------------------------------------------------------------- */

  function initForm() {
    var form = $('[data-form]');
    if (!form) return;

    var success = $('[data-form-success]', form);
    var error = $('[data-form-error]', form);
    var submit = $('[data-submit]', form);
    var needsField = $('[data-needs]', form);
    var chips = $$('.chip', form);

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var on = chip.classList.toggle('is-on');
        chip.setAttribute('aria-pressed', String(on));
      });
    });

    function selectedNeeds() {
      return chips.filter(function (c) { return c.classList.contains('is-on'); })
        .map(function (c) { return c.textContent.trim(); });
    }

    function reset() {
      form.reset();
      chips.forEach(function (chip) {
        chip.classList.remove('is-on');
        chip.setAttribute('aria-pressed', 'false');
      });
    }

    function mailtoFallback(payload) {
      var body = [
        'Name: ' + payload.name,
        'Email: ' + payload.email,
        'Company: ' + (payload.company || '—'),
        'Needs: ' + (payload.needs.join(', ') || '—'),
        '',
        payload.message
      ].join('\n');
      window.location.href = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent('New enquiry from ' + payload.name) +
        '&body=' + encodeURIComponent(body);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = new FormData(form);
      var needs = selectedNeeds();
      needsField.value = needs.join(', ');

      var payload = {
        name: String(data.get('name') || '').trim(),
        email: String(data.get('email') || '').trim(),
        company: String(data.get('company') || '').trim(),
        message: String(data.get('message') || '').trim(),
        needs: needs,
        source: 'dellatorreco.com',
        submittedAt: new Date().toISOString()
      };

      success.hidden = true;
      error.hidden = true;

      if (!FORM_ENDPOINT) {
        mailtoFallback(payload);
        return;
      }

      submit.disabled = true;
      submit.textContent = 'Sending…';

      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error('Request failed: ' + res.status);
        success.hidden = false;
        reset();
      }).catch(function () {
        error.hidden = false;
        error.textContent = "Couldn't send that — write to us at " + CONTACT_EMAIL + " and we'll pick it up.";
      }).then(function () {
        submit.disabled = false;
        submit.textContent = 'Send message';
      });
    });
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */

  initReveal();
  initScroll();
  initMenu();
  initRotator();
  initMarquee();
  initCounters();
  initTimeline();
  initTilt();
  initQuotes();
  initClock();
  initForm();
})();
