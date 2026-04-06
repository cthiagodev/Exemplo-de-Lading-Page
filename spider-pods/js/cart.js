// Toda a lógica do carrinho

const Cart = (() => {
  let items = {};

  // Formata valor em BRL
  function brl(v) {
    return 'R$' + v.toFixed(2).replace('.', ',');
  }

  // Adiciona item (ou incrementa)
  function add(product, qty = 1) {
    if (items[product.id]) {
      items[product.id].qty += qty;
    } else {
      items[product.id] = { ...product, qty };
    }
    render();
    UI.openDrawer();
    UI.showToast(product.imageFallback + ' ' + qty + 'x ' + product.name + ' adicionado!');
  }

  // Altera quantidade de um item
  function changeQty(id, delta) {
    if (!items[id]) return;
    items[id].qty += delta;
    if (items[id].qty <= 0) delete items[id];
    render();
  }

  // Remove item
  function remove(id) {
    delete items[id];
    render();
  }

  // Esvazia o carrinho
  function clear() {
    if (!confirm('Esvaziar o carrinho?')) return;
    items = {};
    render();
  }

  // Abre WhatsApp com lista de pedido
  function checkout(waNumber) {
    const list = Object.values(items);
    if (!list.length) return;

    const total = list.reduce((s, i) => s + i.price * i.qty, 0);

    let msg = '🕷 *Pedido Spider Pod*\n\n';
    list.forEach(i => {
      msg += i.imageFallback + ' *' + i.name + '*\n';
      msg += '   ' + i.qty + 'x ' + brl(i.price) + ' = ' + brl(i.price * i.qty) + '\n\n';
    });
    msg += '━━━━━━━━━━━━━━\n';
    msg += '💜 *Total: ' + brl(total) + '*\n\n';
    msg += 'Quero finalizar! Qual a forma de pagamento e entrega disponível?';

    window.open('https://wa.me/' + waNumber + '?text=' + encodeURIComponent(msg), '_blank');
  }

  // Renderiza o drawer
  function render() {
    const list = Object.values(items);
    const totalQty = list.reduce((s, i) => s + i.qty, 0);
    const total = list.reduce((s, i) => s + i.price * i.qty, 0);

    // badge no botão da navbar
    const badge = document.getElementById('cart-badge');
    badge.textContent = totalQty;
    badge.classList.toggle('visible', totalQty > 0);

    // contador no título do drawer
    document.getElementById('cart-count-label').textContent = totalQty > 0 ? '(' + totalQty + ')' : '';

    const body    = document.getElementById('cart-body');
    const emptyEl = document.getElementById('cart-empty');
    const footer  = document.getElementById('cart-footer');

    // vazio
    if (!list.length) {
      emptyEl.style.display = 'flex';
      footer.style.display  = 'none';
      Array.from(body.children).forEach(c => { if (c !== emptyEl) c.remove(); });
      return;
    }

    emptyEl.style.display = 'none';
    footer.style.display  = 'block';
    Array.from(body.children).forEach(c => { if (c !== emptyEl) c.remove(); });

    list.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';

      const imgContent = item.image
        ? '<img src="' + item.image + '" alt="' + item.name + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
          '<span class="item-img-fallback" style="display:none">' + item.imageFallback + '</span>'
        : '<span class="item-img-fallback">' + item.imageFallback + '</span>';

      div.innerHTML =
        '<div class="item-img">' + imgContent + '</div>' +
        '<div class="item-info">' +
          '<div class="item-name">' + item.name + '</div>' +
          '<div class="item-unit">' + brl(item.price) + ' cada</div>' +
          '<div class="item-controls">' +
            '<button class="qty-btn" data-id="' + item.id + '" data-d="-1">−</button>' +
            '<span class="qty-num">' + item.qty + '</span>' +
            '<button class="qty-btn" data-id="' + item.id + '" data-d="1">+</button>' +
            '<span class="item-subtotal">' + brl(item.price * item.qty) + '</span>' +
          '</div>' +
        '</div>' +
        '<button class="item-remove" data-id="' + item.id + '" title="Remover">✕</button>';

      // eventos dos botões do item
      div.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => changeQty(btn.dataset.id, parseInt(btn.dataset.d)));
      });
      div.querySelector('.item-remove').addEventListener('click', () => remove(item.id));

      body.appendChild(div);
    });

    document.getElementById('footer-qty').textContent    = totalQty;
    document.getElementById('footer-sub').textContent    = brl(total);
    document.getElementById('footer-total').textContent  = brl(total);
  }

  return { add, changeQty, remove, clear, checkout, render };
})();
