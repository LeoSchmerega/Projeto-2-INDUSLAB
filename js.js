/* =========================================================
   INDUSLAB · PROJETO 2 · HEADER
   ========================================================= */
(function () {
  'use strict';
  var header = document.getElementById('h2Header');
  if (!header) return;

  // Sombra + topbar some ao rolar.
  // Histerese (entra em 40px, sai abaixo de 4px): ao recolher a topbar a página
  // encolhe 34px; sem isso, em páginas curtas a classe liga/desliga sem parar.
  //
  // Direção (.is-up): rolando para cima, a barra de categorias volta (CSS, só desktop).
  // - só conta a partir de 8px acumulados, para ignorar tremidas;
  // - trava de 350ms após cada mudança: quando o header encolhe/cresce, o navegador
  //   compensa a rolagem (scroll anchoring) e isso parece "rolar para cima"; sem a trava
  //   a nav ficaria aparecendo e sumindo sozinha.
  var scrolled = false;
  var up = false;
  var lastY = window.scrollY;
  var lockUntil = 0;
  var onScroll = function () {
    var y = window.scrollY;
    var now = Date.now();
    var wasScrolled = scrolled, wasUp = up;
    if (!scrolled && y > 40) scrolled = true;
    else if (scrolled && y < 4) scrolled = false;

    if (now < lockUntil) {
      lastY = y;
    } else if (y - lastY <= -8) {
      up = true; lastY = y;
    } else if (y - lastY >= 8) {
      up = false; lastY = y;
    }
    if (!scrolled) up = false;

    if (scrolled !== wasScrolled || up !== wasUp) lockUntil = now + 350;
    header.classList.toggle('is-scrolled', scrolled);
    header.classList.toggle('is-up', scrolled && up);
    // A nav vai sumir: fecha o mega menu, que mora dentro dela
    if (scrolled && !up && typeof setMega === 'function' && mega && !mega.hidden && desktop.matches) setMega(false);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mega menu "Todas as categorias": abre no hover (desktop) e no clique; fecha com Esc
  var allWrap = header.querySelector('.h2-all');
  var allBtn = header.querySelector('.h2-all__btn');
  var mega = document.getElementById('h2Mega');
  var desktop = window.matchMedia('(min-width: 861px)');
  var closeTimer;
  var pinned = false; // aberto por clique: não fecha ao tirar o mouse

  function setMega(open) {
    clearTimeout(closeTimer);
    mega.hidden = !open;
    allBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) pinned = false;
  }

  allBtn.addEventListener('click', function () {
    // Se o hover já abriu, o clique "fixa" o menu em vez de fechá-lo
    if (!mega.hidden && !pinned && desktop.matches) { pinned = true; return; }
    if (mega.hidden) { setMega(true); pinned = true; } else { setMega(false); }
  });
  allWrap.addEventListener('mouseenter', function () {
    if (desktop.matches) { clearTimeout(closeTimer); if (mega.hidden) setMega(true); }
  });
  allWrap.addEventListener('mouseleave', function () {
    if (desktop.matches && !pinned) closeTimer = setTimeout(function () { setMega(false); }, 180);
  });
  // Clique fora fecha (desktop); foco saindo do menu via Tab também fecha
  document.addEventListener('click', function (e) {
    if (desktop.matches && !mega.hidden && !allWrap.contains(e.target)) setMega(false);
  });
  allWrap.addEventListener('focusout', function (e) {
    if (desktop.matches && e.relatedTarget && !allWrap.contains(e.relatedTarget)) setMega(false);
  });

  // Menu do celular
  var burger = header.querySelector('.h2-burger');
  var nav = document.getElementById('h2Nav');
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  // Celular: tocar num link do menu (ex.: "Marcas" → #marcas) fecha o menu, senão ele cobre a seção de destino
  nav.addEventListener('click', function (e) {
    if (!desktop.matches && e.target.closest('a')) setNav(false);
  });
  // Voltou para desktop com o menu aberto: limpa o estado
  desktop.addEventListener('change', function (e) { if (e.matches) setNav(false); });

  // Esc: fecha o mega menu; se já estiver fechado, fecha o menu do celular
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!mega.hidden) { setMega(false); allBtn.focus(); }
    else if (nav.classList.contains('is-open')) { setNav(false); burger.focus(); }
  });

  // Badge da cotação: esconde quando 0
  header.querySelectorAll('[data-quote-count]').forEach(function (b) {
    b.setAttribute('data-count', (b.textContent || '0').trim());
  });
})();

/* ---------- MAIS PROCURADOS (abas + adicionar à cotação) ---------- */
(function () {
  'use strict';
  var root = document.querySelector('.h2-best');
  if (!root) return;
  var tabs = root.querySelectorAll('.h2-tab');
  var items = root.querySelectorAll('.h2-prod');

  // Filtro por aba
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.dataset.filter;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
      var i = 0;
      items.forEach(function (it) {
        var show = f === 'all' || it.dataset.cat === f;
        it.classList.toggle('is-hidden', !show);
        it.classList.remove('is-in');
        if (show) {
          void it.offsetWidth;                 // reinicia a animação
          it.style.animationDelay = (i++ * 50) + 'ms';
          it.classList.add('is-in');
        }
      });
    });
  });

  // Adicionar à cotação (demonstração: no Magento, liga com o Cart2Quote)
  var badge = document.querySelector('[data-quote-count]');
  root.querySelectorAll('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-added')) return;
      btn.classList.add('is-added');
      btn.textContent = 'Adicionado à cotação';
      if (badge) {
        var n = (parseInt(badge.textContent, 10) || 0) + 1;
        badge.textContent = n;
        badge.setAttribute('data-count', n);
        badge.classList.remove('is-bump'); void badge.offsetWidth; badge.classList.add('is-bump');
      }
    });
  });
})();

/* ---------- COMPRE POR MARCA (ver todas + filtro) ---------- */
(function () {
  'use strict';
  var root = document.querySelector('.h2-brands');
  if (!root) return;
  var btn = root.querySelector('[data-brand-toggle]');
  var input = root.querySelector('[data-brand-filter]');
  var empty = root.querySelector('[data-brand-empty]');
  var items = Array.prototype.slice.call(root.querySelectorAll('.h2-brands__grid li'));
  var norm = function (s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };
  var nameOf = function (li) { var img = li.querySelector('img'); return img ? img.alt : li.textContent; };

  function setOpen(open) {
    root.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? 'Mostrar menos' : 'Ver todas as ' + items.length + ' marcas';   // conta sozinho (hoje 30)
  }
  btn.addEventListener('click', function () {
    var open = !root.classList.contains('is-open');
    setOpen(open);
    if (!open) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Filtro: abre todas e esconde as que não batem
  input.addEventListener('input', function () {
    var q = norm(input.value);
    var found = 0;
    if (q) setOpen(true);
    items.forEach(function (li) {
      var ok = !q || norm(nameOf(li)).indexOf(q) > -1;
      li.classList.toggle('is-filtered', !ok);
      if (ok) found++;
    });
    empty.hidden = found > 0;
    btn.parentElement.hidden = !!q;
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input')); setOpen(false); }
  });
})();

/* ---------- NEWSLETTER (validação + envio) ---------- */
(function () {
  'use strict';
  document.querySelectorAll('[data-newsletter]').forEach(function (form) {
    var email = form.querySelector('input[name="email"]');
    var btn = form.querySelector('button[type="submit"]');
    var msg = form.parentElement.querySelector('.h2-news__msg');
    var valid = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };

    function say(text, type) {
      msg.textContent = text || '';
      msg.className = 'h2-news__msg' + (type ? ' is-' + type : '');
      form.classList.toggle('is-invalid', type === 'error');
    }
    email.addEventListener('input', function () { if (form.classList.contains('is-invalid')) say(''); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = email.value.trim();
      if (!v) { say('Informe seu e-mail.', 'error'); email.focus(); return; }
      if (!valid(v)) { say('Esse e-mail parece incompleto.', 'error'); email.focus(); return; }
      btn.disabled = true;
      btn.textContent = 'Enviando…';
      // No Magento, o tema precisa incluir o form_key (input hidden) no form
      fetch(form.action, { method: 'POST', body: new FormData(form), credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.reset();
          say('Pronto! Você vai receber nossas novidades.', 'ok');
        })
        .catch(function () {
          // Antes o sucesso aparecia mesmo com falha (sem rede, 404, 500): o cadastro se perdia sem aviso.
          // Agora mantém o e-mail no campo e avisa, com a alternativa do WhatsApp logo abaixo.
          say('Não conseguimos cadastrar agora. Tente de novo em instantes.', 'error');
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = 'Cadastrar';
        });
    });
  });
})();

/* ---------- FOOTER (acordeão no celular + voltar ao topo) ---------- */
(function () {
  'use strict';
  var cols = document.querySelectorAll('.h2-footer__col');
  var mq = window.matchMedia('(max-width: 600px)');

  // Desktop: colunas sempre abertas. Celular: começam fechadas.
  function sync() {
    cols.forEach(function (d) { d.open = !mq.matches; });
  }
  cols.forEach(function (d) {
    d.querySelector('summary').addEventListener('click', function (e) {
      if (!mq.matches) e.preventDefault();   // no desktop não fecha
    });
  });
  (mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync));
  sync();

  // Voltar ao topo
  var top = document.querySelector('[data-totop]');
  if (top) top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    var logo = document.querySelector('.h2-logo');
    if (logo) logo.focus({ preventScroll: true });
  });
})();

/* ---------- POR QUE A INDUSLAB: linha do tempo (hover/foco preenche até o ponto) ---------- */
(function () {
  'use strict';
  var mini = document.querySelector('[data-mini]');
  if (!mini) return;
  var items = Array.prototype.slice.call(mini.children);
  var last = items.length - 1;

  function activate(i) {
    mini.style.setProperty('--p', last ? i / last : 0);   // 0 = 1º ponto, 1 = último
    mini.classList.add('is-active');
    items.forEach(function (li, k) { li.classList.toggle('is-filled', k < i); });   // trechos verticais (celular)
  }
  function reset() {
    mini.classList.remove('is-active');
    mini.style.setProperty('--p', 0);
    items.forEach(function (li) { li.classList.remove('is-filled'); });
  }

  items.forEach(function (li, i) {
    li.addEventListener('mouseenter', function () { activate(i); });
    li.addEventListener('focus', function () { activate(i); });
  });
  mini.addEventListener('mouseleave', function () {
    var f = items.indexOf(document.activeElement);   // se um ponto tem foco, volta para ele
    if (f >= 0) activate(f); else reset();
  });
  mini.addEventListener('focusout', function (e) {
    if (!mini.contains(e.relatedTarget) && !mini.matches(':hover')) reset();
  });
})();

/* =========================================================
   DEMO: links de exemplo
   ========================================================= */
(function () {
  var toast = document.createElement('div');
  toast.setAttribute('role', 'status');
  toast.style.cssText = 'position:fixed;left:50%;bottom:24px;z-index:9999;max-width:calc(100% - 32px);padding:12px 18px;border-radius:12px;background:#16264D;color:#fff;font:14px Arial,Helvetica,sans-serif;box-shadow:0 12px 32px rgba(22,38,77,.3);transform:translate(-50%,160%);transition:transform .3s';
  document.body.appendChild(toast);
  var t;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"], a[href^="/"]');
    if (!a) return;
    e.preventDefault();
    toast.textContent = 'Página de exemplo: no site, este link abre a página real.';
    toast.style.transform = 'translate(-50%,0)';
    clearTimeout(t);
    t = setTimeout(function () { toast.style.transform = 'translate(-50%,160%)'; }, 2500);
  });
})();

/* =========================================================
   ANIMAÇÃO DE ENTRADA (.h2-reveal → .is-in, uma vez só)
   Só nas seções .h2-section: cabeçalho + conteúdo principal.
   Fora: header, banner principal, rodapé e os cards .h2-prod (têm animação própria).
   ========================================================= */
(function () {
  'use strict';
  var STEP = 80, MAX = 6;   // cascata: i × 80 ms, no máximo 6 itens (do 6º em diante, mesmo atraso)
  var singles = document.querySelectorAll('.h2-section .h2-section__head, .h2-why__story');
  var grids = document.querySelectorAll('.h2-cats__grid, .h2-promo__grid, .h2-brands__grid, .h2-why__cards');

  // Cada alvo observado → lista de elementos que entram juntos (com o atraso de cada um)
  var groups = [];
  singles.forEach(function (el) { groups.push({ target: el, items: [el] }); });
  grids.forEach(function (g) {
    var kids = Array.prototype.filter.call(g.children, function (c) { return !c.classList.contains('h2-prod'); });
    if (kids.length) groups.push({ target: g, items: kids });
  });

  function reveal(items) {
    items.forEach(function (el, i) {
      var delay = Math.min(i, MAX - 1) * STEP;
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('is-in');
      // Terminada a entrada, devolve o elemento ao CSS original:
      // .h2-reveal.is-in { transform: none } anularia o hover dos cartões (ex.: .h2-promo__card:hover).
      setTimeout(function () {
        el.classList.remove('h2-reveal', 'is-in');
        el.style.transitionDelay = '';
      }, delay + 800);
    });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;   // sem movimento: nem esconde os elementos

  groups.forEach(function (g) { g.items.forEach(function (el) { el.classList.add('h2-reveal'); }); });

  if (!('IntersectionObserver' in window)) {
    groups.forEach(function (g) { g.items.forEach(function (el) { el.classList.add('is-in'); }); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      groups.forEach(function (g) { if (g.target === entry.target) reveal(g.items); });
    });
  }, { threshold: 0.15 });
  groups.forEach(function (g) { io.observe(g.target); });
})();
