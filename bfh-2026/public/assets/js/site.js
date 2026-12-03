/* Bahrain Financial Harbour, 2026 build. Plain JavaScript, no libraries. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  root.classList.add('js-ready');

  /* header turns solid once the page moves (on the home page: once the full-screen hero is nearly gone) */
  var hdr = $('.hdr'), heroEl = $('.hero--scene');
  if (hdr) {
    var onScroll = function () {
      var limit = heroEl ? Math.max(24, heroEl.offsetHeight - 140) : 24;
      hdr.classList.toggle('is-solid', window.scrollY > limit);
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
  }

  /* hero scene: a slow crossfade between photos, each one drifting; it can be paused */
  var scene = $('[data-scene]');
  if (scene) {
    var slides = $$('.slide', scene), dots = $$('.dot', scene), pauseBtn = $('.pause', scene);
    var cur = 0, timer = null, paused = false;
    var restartDot = function () {
      var dot = dots[cur];
      if (!dot) return;
      dot.classList.remove('on');
      void dot.offsetWidth;  /* lets the progress line start again */
      dot.classList.add('on');
    };
    var go = function (n) {
      var old = slides[cur];
      slides.forEach(function (s) { s.classList.remove('prev'); });
      old.classList.remove('on');
      old.classList.add('prev');
      slides[n].classList.add('on');
      dots.forEach(function (dt, i) { dt.classList.toggle('on', i === n); });
      cur = n;
      setTimeout(function () { if (old !== slides[cur]) old.classList.remove('prev'); }, 2000);
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var start = function () {
      stop();
      timer = setInterval(function () { go((cur + 1) % slides.length); }, 8000);
    };
    if (reduce || slides.length < 2) {
      if (pauseBtn) pauseBtn.hidden = true;
    } else {
      start();
      pauseBtn.addEventListener('click', function () {
        paused = !paused;
        scene.classList.toggle('is-paused', paused);
        pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        pauseBtn.setAttribute('aria-label', paused ? 'Play the moving background' : 'Pause the moving background');
        if (paused) stop(); else { restartDot(); start(); }
      });
      d.addEventListener('visibilitychange', function () {
        if (d.hidden) stop(); else if (!paused) { restartDot(); start(); }
      });
    }
  }

  /* menu */
  var menu = $('#menu');
  if (menu) {
    var openers = $$('[data-menu-open]'), closers = $$('[data-menu-close]'), lastFocus = null;
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      openers.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
      root.classList.toggle('no-scroll', open);
      if (open) {
        lastFocus = d.activeElement;
        var first = $('button[data-menu-close]', menu);
        if (first) first.focus();
      } else if (lastFocus && lastFocus.focus) {
        lastFocus.focus();
      }
    };
    openers.forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
    closers.forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('open')) return;
      if (e.key === 'Escape') { setMenu(false); return; }
      if (e.key === 'Tab') {
        var f = $$('a[href], button', menu).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }

  /* reveal on scroll */
  var rv = $$('.rv');
  if (rv.length) {
    if (hasIO && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      rv.forEach(function (el) { io.observe(el); });
    } else {
      rv.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* count-up figures */
  $$('.count').forEach(function (el) {
    var to = parseFloat(el.getAttribute('data-to')), dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var group = el.getAttribute('data-group') === '1';
    var set = function (v) {
      var s = v.toFixed(dec);
      el.textContent = group ? Number(s).toLocaleString('en-GB') : s;
    };
    if (reduce || !hasIO || isNaN(to)) return;
    set(0);
    var io2 = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io2.disconnect();
      var t0 = performance.now(), dur = 1600;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / dur);
        set(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.6 });
    io2.observe(el);
  });

  /* office listings: small galleries */
  $$('[data-gallery]').forEach(function (g) {
    var imgs = $$('.stage img', g), thumbs = $$('.thumb', g);
    thumbs.forEach(function (b, k) {
      b.addEventListener('click', function () {
        imgs.forEach(function (im, n) { im.classList.toggle('on', n === k); im.setAttribute('aria-hidden', n === k ? 'false' : 'true'); });
        thumbs.forEach(function (t, n) { t.classList.toggle('on', n === k); t.setAttribute('aria-current', n === k ? 'true' : 'false'); });
      });
    });
  });

  /* facilities: the picture follows the feature in focus */
  var featItems = $$('.feat-item');
  if (featItems.length) {
    var featImgs = $$('.feat-media .stack img');
    var setFeat = function (i) {
      featItems.forEach(function (it, j) { it.classList.toggle('on', j === i); });
      featImgs.forEach(function (im, j) { im.classList.toggle('on', j === i); });
    };
    featItems.forEach(function (it, i) {
      it.addEventListener('mouseenter', function () { setFeat(i); });
      it.addEventListener('focus', function () { setFeat(i); });
      it.addEventListener('click', function () { setFeat(i); });
    });
    if (hasIO) {  /* it also follows the scroll: the feature crossing the middle of the screen wins */
      var io4 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setFeat(featItems.indexOf(e.target)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      featItems.forEach(function (it) { io4.observe(it); });
    }
  }

  /* gentle parallax on the landmark photo */
  var par = $$('[data-par]');
  if (par.length && !reduce) {
    var queued = false;
    var run = function () {
      queued = false;
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = 'translate3d(0,' + (p * -6).toFixed(2) + '%,0)';
      });
    };
    addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* Why Bahrain: the picture follows the reason being read */
  var reasons = $$('.reason');
  if (reasons.length) {
    var imgs2 = $$('.story-media .stack img'), cnt = $('.story-media .cnt');
    var setOn = function (i) {
      reasons.forEach(function (r, j) { r.classList.toggle('on', j === i); });
      imgs2.forEach(function (im, j) { im.classList.toggle('on', j === i); });
      if (cnt) cnt.textContent = ('0' + (i + 1)).slice(-2) + ' / ' + ('0' + reasons.length).slice(-2);
    };
    setOn(0);
    if (hasIO) {
      var io3 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setOn(reasons.indexOf(e.target)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      reasons.forEach(function (r) { io3.observe(r); });
    }
  }

  /* space cards: "Enquire about this space" opens a card with the photos and specifications, instead of jumping down the page */
  var spaceFrom = null;
  var closeSpace = function (dlg) {
    if (dlg.open) dlg.close();
    root.classList.remove('no-scroll');
    if (spaceFrom && spaceFrom.focus) spaceFrom.focus();
    spaceFrom = null;
  };
  $$('.sp-modal').forEach(function (dlg) {
    var pics = $$('.sp-gallery img', dlg), count = $('.sp-count', dlg), at = 0;
    var show = function (n) {
      at = (n + pics.length) % pics.length;
      pics.forEach(function (im, i) { im.classList.toggle('is-active', i === at); });
      if (count) count.textContent = (at + 1) + ' / ' + pics.length;
    };
    $$('[data-gal]', dlg).forEach(function (b) {
      b.addEventListener('click', function () { show(at + parseInt(b.getAttribute('data-gal'), 10)); });
    });
    $$('[data-modal-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { closeSpace(dlg); }); });
    $$('[data-modal-cta]', dlg).forEach(function (b) {
      b.addEventListener('click', function () { spaceFrom = null; closeSpace(dlg); });  /* the link itself then carries on to the form */
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeSpace(dlg); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeSpace(dlg); });
    dlg.addEventListener('close', function () { root.classList.remove('no-scroll'); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
    });
  });
  $$('[data-space-open]').forEach(function (trigger) {
    var dlg = d.getElementById('space-' + trigger.getAttribute('data-space-open'));
    if (!dlg || typeof dlg.showModal !== 'function') return;  /* older browsers keep the plain link to the form */
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      spaceFrom = trigger;
      dlg.showModal();
      root.classList.add('no-scroll');
      var text = $('.sp-text', dlg);
      if (text) text.scrollTop = 0;
    });
  });
  $$('.sp-card').forEach(function (card) {  /* the whole card opens it, not only the link */
    card.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      var link = $('[data-space-open]', card);
      if (link) link.click();
    });
  });

  /* enquiry: no server, so it opens the visitor's email app, with WhatsApp and copy as back-ups */
  var form = $('#enquiry');
  if (form) {
    var done = $('#enq-done'), TO = 'bfharbour@gmail.com', WA = '97317102600';
    var status = $('[data-status]'), pre = $('[data-copy-text]');
    var val = function (n) { return (form.elements[n].value || '').trim(); };
    var msgBox = form.elements.message, spaceSel = form.elements.space;

    /* buttons and links across the site pre-fill the form; a message the visitor typed is never overwritten,
       but the one we wrote ourselves is replaced when they pick a different space */
    var autoMsg = '';
    var prefill = function (space, intent) {
      if (space) {
        var match = Array.prototype.filter.call(spaceSel.options, function (o) { return o.text === space; })[0];
        if (match) spaceSel.value = match.value || match.text;
      }
      if (intent === 'viewing' && (!msgBox.value.trim() || msgBox.value === autoMsg)) {
        autoMsg = space ? 'I would like to book a viewing of ' + space + '.' : 'I would like to book a viewing.';
        msgBox.value = autoMsg;
      }
    };
    $$('[data-space]').forEach(function (a) {
      a.addEventListener('click', function () { prefill(a.getAttribute('data-space'), a.getAttribute('data-intent')); });
    });
    $$('[data-intent]').forEach(function (a) {
      a.addEventListener('click', function () {
        prefill(a.getAttribute('data-space'), a.getAttribute('data-intent'));
        if (a.getAttribute('href') === '#enq-name' || a.getAttribute('href') === '#contact') {
          setTimeout(function () { var n = $('#enq-name'); if (n) n.focus({ preventScroll: true }); }, 400);
        }
      });
    });
    try {
      var qs = new URLSearchParams(window.location.search);
      if (qs.get('space') || qs.get('intent')) prefill(qs.get('space'), qs.get('intent'));
    } catch (e) { /* older browsers: skip */ }

    var setErr = function (n, msg) {
      var box = $('#err-' + n), el = form.elements[n];
      if (box) box.textContent = msg;
      if (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
      return !msg;
    };
    var build = function () {
      var lines = ['Hello Bahrain Financial Harbour,', '', 'I would like to enquire about: ' + val('space')];
      if (val('size')) lines.push('Preferred size: ' + val('size'));
      lines.push('');
      if (val('message')) lines.push(val('message'), '');
      lines.push(val('name') + (val('company') ? ', ' + val('company') : ''), 'Email: ' + val('email'));
      if (val('phone')) lines.push('Phone: ' + val('phone'));
      return lines.join('\n');
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var phoneOk = !val('phone') || val('phone').replace(/\D/g, '').length >= 7;
      var ok = [
        setErr('name', val('name') ? '' : 'Please add your name.'),
        setErr('email', /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email')) ? '' : 'Please add a valid email address.'),
        setErr('phone', phoneOk ? '' : 'Please check the phone number.')
      ].every(Boolean);
      if (!ok) { var bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
      var text = build(), subject = 'Leasing enquiry: ' + val('space');
      var mail = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      pre.textContent = text;
      $('[data-mail]').href = mail;
      $('[data-wa]').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
      form.hidden = true;
      done.hidden = false;
      done.focus();
      status.textContent = '';
      window.location.href = mail;
    });
    var back = function (reset) {
      if (reset) form.reset();
      done.hidden = true;
      form.hidden = false;
      var f = $('input', form);
      if (f) f.focus();
    };
    $('[data-edit]').addEventListener('click', function () { back(false); });
    $('[data-new]').addEventListener('click', function () { back(true); });
    $('[data-copy]').addEventListener('click', function () {
      var text = pre.textContent;
      var ok = function () { status.textContent = 'Message copied.'; };
      var fail = function () {
        var r = d.createRange();
        r.selectNodeContents(pre);
        var s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
        status.textContent = 'Message selected. Press Cmd or Ctrl + C to copy.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fail);
      else fail();
    });
  }
})();
