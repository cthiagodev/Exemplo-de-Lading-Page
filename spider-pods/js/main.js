// UI geral + renderização de produtos

// TROQUE O NUMERO APENAS AQUI
const WA_NUMBER = '5583991076669';

// ===========================
// UI helpers
// ===========================
const UI = (() => {
  let toastTimer;

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function openDrawer() {
    const drawer  = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (!drawer.classList.contains('open')) {
      drawer.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function toggleDrawer() {
    const drawer  = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    const isOpen  = drawer.classList.contains('open');
    drawer.classList.toggle('open', !isOpen);
    overlay.classList.toggle('open', !isOpen);
    document.body.style.overflow = isOpen ? '' : 'hidden';
  }

  function applyWALinks() {
    const url = 'https://wa.me/' + WA_NUMBER;
    ['nav-wa', 'hero-wa', 'footer-wa', 'float-wa'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = url;
    });
  }

  return { showToast, openDrawer, toggleDrawer, applyWALinks };
})();

// ===========================
// Controle de qtd no card
// ===========================
function cardQty(btn, delta) {
  const controls = btn.closest('.card-qty-controls');
  const numEl    = controls.querySelector('.card-qty-num');
  let val = parseInt(numEl.textContent) + delta;
  if (val < 1) val = 1;
  if (val > 99) val = 99;
  numEl.textContent = val;
}

// ===========================
// Renderizar produtos na grid
// ===========================
function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  grid.innerHTML = '';

  PRODUCTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.id = p.id;

    const badgeHTML = p.badge === 'promo'
      ? '<div class="badge-promo">' + p.badgeText + '</div>'
      : '<div class="badge-novo">' + p.badgeText + '</div>';

    const oldPriceHTML = p.oldPrice
      ? '<div class="p-old">R$' + p.oldPrice.toFixed(2).replace('.', ',') + '</div>'
      : '';

    card.innerHTML =
      '<div class="product-img">' +
        badgeHTML +
        '<img src="' + p.image + '" alt="' + p.name + '" ' +
          'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" />' +
        '<div style="display:none;width:100%;height:100%;align-items:center;justify-content:center;font-size:72px;">' + p.imageFallback + '</div>' +
      '</div>' +
      '<div class="product-info">' +
        '<div class="product-name">' + p.name + '</div>' +
        '<div class="product-desc">' + p.desc + '</div>' +
        '<div class="card-qty-row">' +
          '<span class="card-qty-label">Quantidade:</span>' +
          '<div class="card-qty-controls">' +
            '<button class="card-qty-btn btn-qty-minus">−</button>' +
            '<span class="card-qty-num">1</span>' +
            '<button class="card-qty-btn btn-qty-plus">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="price-row">' +
          '<div>' + oldPriceHTML + '<div class="p-new">R$' + p.price.toFixed(2).replace('.', ',') + '</div></div>' +
          '<button class="btn-add">🛒 Adicionar</button>' +
        '</div>' +
      '</div>';

    // eventos do card
    card.querySelector('.btn-qty-minus').addEventListener('click', function() { cardQty(this, -1); });
    card.querySelector('.btn-qty-plus').addEventListener('click',  function() { cardQty(this,  1); });

    card.querySelector('.btn-add').addEventListener('click', function() {
      const qtyEl = card.querySelector('.card-qty-num');
      const qty   = parseInt(qtyEl.textContent);

      Cart.add(p, qty);

      // feedback visual
      qtyEl.textContent = '1';
      this.classList.add('added');
      this.innerHTML = '✓ ' + qty + 'x adicionado';
      const btn = this;
      setTimeout(() => {
        btn.classList.remove('added');
        btn.innerHTML = '🛒 Adicionar';
      }, 1400);
    });

    grid.appendChild(card);
  });
}

// ===========================
// Inicialização
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  // renderiza produtos
  renderProducts();

  // links de WhatsApp
  UI.applyWALinks();

  // inicializa carrinho
  Cart.render();

  // abrir/fechar drawer
  document.getElementById('cart-btn').addEventListener('click', UI.toggleDrawer);
  document.getElementById('cart-overlay').addEventListener('click', UI.toggleDrawer);
  document.getElementById('cart-close').addEventListener('click', UI.toggleDrawer);

  // checkout
  document.getElementById('btn-checkout').addEventListener('click', () => Cart.checkout(WA_NUMBER));

  // esvaziar
  document.getElementById('btn-clear').addEventListener('click', () => Cart.clear());

  // fechar com ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const drawer = document.getElementById('cart-drawer');
      if (drawer.classList.contains('open')) UI.toggleDrawer();
    }
  });
});
