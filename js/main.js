(() => {
  'use strict';

  /* ========================================================================
     Configurações principais (edite aqui facilmente)
     ======================================================================== */
  const CONFIG = {
    checkoutUrl: 'https://pay.sunize.com.br/ejtLIyJE',
    xtrackyToken: '95c5da31-9856-4249-b2ee-78af45568332',
    countdownSeconds: 300, // 5 minutos
    initialVisibleReviews: 4,
    storeName: 'Bytedance Brasil Tecnologia Ltda',
    trackingParamPattern: /^(click_id|kwai_click_id|ttclid|src|sck|xcod|utm_[a-z0-9_]+)$/i,
  };

  /* ========================================================================
     Dados das avaliações
     ======================================================================== */
  const REVIEWS = [
    {
      name: 'Rafael M.',
      avatar: 'images/avatar-1.jpg',
      date: 'há 2 dias',
      stars: 4,
      photo: 'images/rev1.png',
      helpful: 142,
      text: 'Bike muito boa, pedalada bem macia e silenciosa. Tirei 1 estrela só porque a montagem deu um pouco de trabalho. Fora isso, firme e sem barulho nenhum no apartamento.',
    },
    {
      name: 'Vinícius A.',
      avatar: 'images/avatar-2.jpg',
      date: 'há 5 dias',
      stars: 5,
      photo: 'images/rev2.png',
      helpful: 118,
      text: 'Comprei desconfiado pelo preço mas chegou perfeita. O ajuste de resistência por fricção é ótimo, dá pra deixar bem pesado. Roda de inércia gira liso e o painel marca tempo, velocidade e calorias.',
    },
    {
      name: 'Diego P.',
      avatar: 'images/avatar-4.jpg',
      date: 'há 7 dias',
      stars: 5,
      photo: 'images/rev3.png',
      helpful: 96,
      text: 'Chegou em 5 dias bem embalada. Uso 40 min por dia e já perdi 3 kg. Guidão e selim ajustam altura e distância, minha esposa (1,58m) e eu (1,86m) usamos a mesma bike.',
    },
    {
      name: 'Lucas H.',
      avatar: 'images/avatar-1.jpg',
      date: 'há 10 dias',
      stars: 5,
      photo: 'images/rev4.png',
      helpful: 84,
      text: 'O suporte de celular/tablet salva: assisto série e o tempo passa voando. Estrutura firme, não balança nada mesmo pedalando em pé.',
    },
    {
      name: 'Marcos T.',
      avatar: 'images/avatar-2.jpg',
      date: 'há 12 dias',
      stars: 5,
      photo: '',
      helpful: 51,
      text: 'Custo-benefício absurdo. Silenciosa de verdade, uso de madrugada e ninguém reclama.',
    },
    {
      name: 'Fernanda L.',
      avatar: 'images/avatar-3.jpg',
      date: 'há 15 dias',
      stars: 5,
      photo: '',
      helpful: 43,
      text: 'Comprei pra fazer spinning em casa e não me arrependo. Pedais com firma-pé dão muita segurança.',
    },
    {
      name: 'Paulo R.',
      avatar: 'images/avatar-4.jpg',
      date: 'há 18 dias',
      stars: 4,
      photo: '',
      helpful: 30,
      text: 'Muito boa no geral. Só achei o assento um pouco duro no começo, depois acostuma.',
    },
    {
      name: 'Camila S.',
      avatar: 'images/avatar-3.jpg',
      date: 'há 21 dias',
      stars: 5,
      photo: '',
      helpful: 27,
      text: 'Entrega rapidíssima e produto com nota fiscal. Já indiquei pra duas amigas da academia.',
    },
  ];

  /* ========================================================================
     Utilitários
     ======================================================================== */
  const pad2 = (n) => String(n).padStart(2, '0');

  let toastTimeout = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2200);
  }

  /* ========================================================================
     Parâmetros UTM / xTracky / Checkout (Kwai)
     ======================================================================== */
  function getXtrackyLeadId() {
    try {
      return localStorage.getItem(`XTRACKY_LEAD_ID_${CONFIG.xtrackyToken}`) || '';
    } catch {
      return '';
    }
  }

  function collectTrackingParams() {
    let saved = new URLSearchParams();
    try {
      saved = new URLSearchParams(localStorage.getItem('xtracky_params') || '');
    } catch {
      // Ignora erro de storage bloqueado
    }

    const current = new URLSearchParams(window.location.search);
    current.forEach((value, key) => {
      if (value && CONFIG.trackingParamPattern.test(key)) {
        saved.set(key, value);
      }
    });

    const clickId =
      current.get('click_id') ||
      current.get('kwai_click_id') ||
      current.get('ttclid') ||
      saved.get('click_id') ||
      saved.get('kwai_click_id') ||
      saved.get('ttclid');

    if (clickId) {
      ['click_id', 'kwai_click_id', 'src', 'xcod'].forEach((key) => {
        if (!saved.get(key)) saved.set(key, clickId);
      });
    }

    const leadId = getXtrackyLeadId();
    if (leadId) {
      saved.set('utm_source', leadId);
      saved.set('sck', leadId);
    } else if (clickId && !saved.get('sck')) {
      saved.set('sck', clickId);
    }

    try {
      if (saved.toString()) {
        localStorage.setItem('xtracky_params', saved.toString());
      }
    } catch {
      // Ignora erro de storage
    }

    return saved;
  }

  function goToCheckout() {
    let targetUrl = CONFIG.checkoutUrl;
    try {
      const url = new URL(CONFIG.checkoutUrl);
      const params = collectTrackingParams();
      params.forEach((value, key) => url.searchParams.set(key, value));
      targetUrl = url.toString();
    } catch {
      // Usa URL padrão caso haja erro
    }
    window.location.href = targetUrl;
  }

  /* ========================================================================
     Galeria de Imagens
     ======================================================================== */
  function initGallery() {
    const track = document.getElementById('gallery-track');
    const prevBtn = document.getElementById('gallery-prev');
    const nextBtn = document.getElementById('gallery-next');
    const counter = document.getElementById('gallery-counter');
    if (!track) return;

    const total = track.querySelectorAll('img').length;
    let currentIndex = 0;
    let animFrame = null;

    function updateCounter(index) {
      currentIndex = Math.max(0, Math.min(total - 1, index));
      if (counter) counter.textContent = `${currentIndex + 1}/${total}`;
    }

    function animateScrollTo(targetLeft, duration = 320) {
      if (animFrame) cancelAnimationFrame(animFrame);
      const startLeft = track.scrollLeft;
      const distance = targetLeft - startLeft;
      if (Math.abs(distance) < 1) {
        track.classList.remove('dragging');
        return;
      }

      const startTime = performance.now();
      track.classList.add('dragging'); // evita snap abrupto durante a transição

      function step(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        // ease-out cubic suave
        const eased = 1 - Math.pow(1 - progress, 3);
        track.scrollLeft = startLeft + distance * eased;

        if (progress < 1) {
          animFrame = requestAnimationFrame(step);
        } else {
          animFrame = null;
          track.classList.remove('dragging');
        }
      }

      animFrame = requestAnimationFrame(step);
    }

    function scrollToSlide(index) {
      const target = Math.max(0, Math.min(total - 1, index));
      updateCounter(target);
      animateScrollTo(track.clientWidth * target, 320);
    }

    track.addEventListener('scroll', () => {
      if (!track.clientWidth || isDragging || animFrame) return;
      updateCounter(Math.round(track.scrollLeft / track.clientWidth));
    });

    prevBtn?.addEventListener('click', () => scrollToSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => scrollToSlide(currentIndex + 1));

    // Arrastar com o mouse (desktop) além do swipe nativo (mobile/touch)
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragStartIndex = 0;

    track.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (animFrame) {
        cancelAnimationFrame(animFrame);
        animFrame = null;
      }
      isDragging = true;
      startX = e.pageX;
      startScrollLeft = track.scrollLeft;
      dragStartIndex = Math.round(track.scrollLeft / track.clientWidth);
      track.classList.add('dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const dx = e.pageX - startX;
      track.scrollLeft = startScrollLeft - dx;
    });

    function finishDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      const dx = e.pageX - startX;
      const threshold = Math.min(60, track.clientWidth * 0.15);
      if (dx < -threshold) {
        scrollToSlide(dragStartIndex + 1);
      } else if (dx > threshold) {
        scrollToSlide(dragStartIndex - 1);
      } else {
        scrollToSlide(dragStartIndex);
      }
    }

    window.addEventListener('mouseup', finishDrag);
  }

  /* ========================================================================
     Cronômetro da Oferta Relâmpago
     ======================================================================== */
  function initCountdown() {
    const el = document.getElementById('countdown-timer');
    if (!el) return;

    let remaining = CONFIG.countdownSeconds;

    function render() {
      const h = pad2(Math.floor(remaining / 3600));
      const m = pad2(Math.floor((remaining % 3600) / 60));
      const s = pad2(remaining % 60);
      el.textContent = `${h}:${m}:${s}`;
    }

    render();
    setInterval(() => {
      if (remaining > 0) {
        remaining -= 1;
        render();
      }
    }, 1000);
  }

  /* ========================================================================
     Previsão de Entrega Dinâmica (+5 a +8 dias)
     ======================================================================== */
  function initDeliveryDate() {
    const el = document.getElementById('delivery-date');
    if (!el) return;

    const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const formatDate = (date) => `${date.getDate()} de ${months[date.getMonth()]}`;

    const start = new Date();
    start.setDate(start.getDate() + 5);

    const end = new Date();
    end.setDate(end.getDate() + 8);

    el.textContent = `${formatDate(start)} – ${formatDate(end)}`;
  }

  /* ========================================================================
     Avaliações
     ======================================================================== */
  function initReviews() {
    const container = document.getElementById('reviews');
    const moreBtn = document.getElementById('btn-more-reviews');
    if (!container) return;

    let visibleCount = CONFIG.initialVisibleReviews;

    function render() {
      container.innerHTML = '';
      REVIEWS.slice(0, visibleCount).forEach((rev) => {
        const card = document.createElement('div');
        card.className = 'review';

        const filledStars = '★'.repeat(rev.stars);
        const emptyStars = '★'.repeat(5 - rev.stars);
        const photoHtml = rev.photo
          ? `<img class="shot" src="${rev.photo}" alt="Foto da avaliação de ${rev.name}" loading="lazy">`
          : '';

        card.innerHTML = `
          <div class="review-head">
            <img src="${rev.avatar}" alt="${rev.name}" width="512" height="512" loading="lazy">
            <div class="nm">${rev.name}</div>
            <div class="dt">${rev.date}</div>
          </div>
          <div class="stars">${filledStars}<span class="empty">${emptyStars}</span></div>
          <p>${rev.text}</p>
          ${photoHtml}
          <div class="helpful">👍 Útil (${rev.helpful})</div>
        `;
        container.appendChild(card);
      });

      if (moreBtn) {
        const remaining = REVIEWS.length - visibleCount;
        if (remaining > 0) {
          moreBtn.textContent = `Ver mais avaliações (${remaining})`;
          moreBtn.classList.remove('hidden');
        } else {
          moreBtn.classList.add('hidden');
        }
      }
    }

    moreBtn?.addEventListener('click', () => {
      visibleCount = REVIEWS.length;
      render();
    });

    render();
  }

  /* ========================================================================
     Ações da Página (Seguir, Descrição, Carrinho, Comprar, Compartilhar)
     ======================================================================== */
  function initActions() {
    // Seguir loja
    const followBtn = document.getElementById('btn-follow');
    let following = false;
    followBtn?.addEventListener('click', () => {
      following = !following;
      followBtn.textContent = following ? '✓ Seguindo' : '+ Seguir';
      showToast(following ? `Agora você segue ${CONFIG.storeName}` : 'Você deixou de seguir');
    });

    // Expandir / recolher descrição
    const descSection = document.getElementById('product-desc');
    const toggleDescBtn = document.getElementById('btn-toggle-desc');
    toggleDescBtn?.addEventListener('click', () => {
      const isClamped = descSection.classList.toggle('clamped');
      toggleDescBtn.textContent = isClamped ? 'Ver mais ⌄' : 'Ver menos ⌃';
    });

    // Adicionar ao carrinho
    let cartCount = 0;
    const addCartBtn = document.getElementById('btn-add-cart');
    addCartBtn?.addEventListener('click', () => {
      cartCount += 1;
      showToast(`Adicionado ao carrinho (${cartCount})`);
    });

    // Comprar
    const buyBtn = document.getElementById('btn-buy');
    buyBtn?.addEventListener('click', goToCheckout);

    // Compartilhar
    const shareBtn = document.getElementById('btn-share');
    shareBtn?.addEventListener('click', () => {
      if (navigator.share) {
        navigator.share({ title: document.title, url: window.location.href }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).then(() => {
          showToast('Link copiado!');
        });
      }
    });
  }

  /* ========================================================================
     Inicialização
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    collectTrackingParams();
    initGallery();
    initCountdown();
    initDeliveryDate();
    initReviews();
    initActions();
  });
})();
