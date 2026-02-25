(function () {
  const STORAGE_KEY = 'blx_cart';

  // ---- State ----
  let cart = loadCart();

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  // ---- DOM refs ----
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  const badge = document.getElementById('cartBadge');
  const countSpan = document.getElementById('cartCount');
  const itemsContainer = document.getElementById('cartItems');
  const emptyMsg = document.getElementById('cartEmpty');
  const footer = document.getElementById('cartFooter');
  const subtotalEl = document.getElementById('cartSubtotal');

  // ---- Open / Close ----
  function openCart() {
    sidebar.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.getElementById('cartClose').addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);

  document.querySelectorAll('.cart-toggle').forEach(function (btn) {
    btn.addEventListener('click', openCart);
  });

  // Continue shopping link
  document.querySelectorAll('.cart-continue').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      closeCart();
    });
  });

  // ---- Helpers ----
  function parsePrice(str) {
    return parseFloat(str.replace(/[^0-9.]/g, '')) || 0;
  }

  function formatPrice(num) {
    return '$' + num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function totalItems() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function subtotal() {
    return cart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
  }

  // ---- Badge ----
  function updateBadge() {
    var count = totalItems();
    badge.textContent = count;
    badge.setAttribute('data-count', count);
    countSpan.textContent = count;
  }

  function bumpBadge() {
    badge.classList.add('bump');
    setTimeout(function () { badge.classList.remove('bump'); }, 300);
  }

  // ---- Render ----
  function render() {
    // Clear item elements (keep emptyMsg)
    var items = itemsContainer.querySelectorAll('.cart-item');
    items.forEach(function (el) { el.remove(); });

    if (cart.length === 0) {
      emptyMsg.style.display = '';
      footer.style.display = 'none';
    } else {
      emptyMsg.style.display = 'none';
      footer.style.display = '';

      cart.forEach(function (item, index) {
        var el = document.createElement('div');
        el.className = 'cart-item';
        el.innerHTML =
          '<div class="cart-item-image">' +
            '<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M12 2a4 4 0 014 4v1h2a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2V6a4 4 0 014-4z"/><circle cx="12" cy="14" r="3"/></svg>' +
          '</div>' +
          '<div class="cart-item-details">' +
            '<div class="cart-item-name">' + escapeHtml(item.name) + '</div>' +
            '<div class="cart-item-price">' + formatPrice(item.price) + ' each</div>' +
            '<div class="cart-item-controls">' +
              '<button class="cart-qty-btn" data-action="dec" data-index="' + index + '">&#8722;</button>' +
              '<span class="cart-item-qty">' + item.qty + '</span>' +
              '<button class="cart-qty-btn" data-action="inc" data-index="' + index + '">+</button>' +
              '<button class="cart-item-remove" data-action="remove" data-index="' + index + '" title="Remove">' +
                '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item-line-total">' + formatPrice(item.price * item.qty) + '</div>';
        itemsContainer.appendChild(el);
      });

      subtotalEl.textContent = formatPrice(subtotal());
    }

    updateBadge();
    saveCart();
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Cart actions via delegation ----
  itemsContainer.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;

    var action = btn.getAttribute('data-action');
    var index = parseInt(btn.getAttribute('data-index'), 10);

    if (action === 'inc') {
      cart[index].qty++;
    } else if (action === 'dec') {
      cart[index].qty--;
      if (cart[index].qty < 1) cart.splice(index, 1);
    } else if (action === 'remove') {
      cart.splice(index, 1);
    }

    render();
  });

  // ---- Add to cart from buttons ----
  function addToCart(name, price) {
    var existing = cart.find(function (item) { return item.name === name; });
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ name: name, price: price, qty: 1 });
    }
    render();
    bumpBadge();
    openCart();
  }

  // Attach to all "Add to Cart" buttons
  document.querySelectorAll('.btn-add-to-cart').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();

      // Find the product card or detail section this button belongs to
      var card = btn.closest('.product-card');
      var detail = btn.closest('.pd-info');
      var name, price;

      if (card) {
        name = card.querySelector('.product-name').textContent.trim();
        price = parsePrice(card.querySelector('.price-current').textContent);
      } else if (detail) {
        name = detail.querySelector('.pd-title').textContent.trim();
        price = parsePrice(detail.querySelector('.price-current').textContent);
        // Respect quantity input on product detail page
        var qtyInput = detail.querySelector('.qty-input');
        var qty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
        var existing = cart.find(function (item) { return item.name === name; });
        if (existing) {
          existing.qty += qty;
        } else {
          cart.push({ name: name, price: price, qty: qty });
        }
        render();
        bumpBadge();
        openCart();

        // Button feedback
        var origText = btn.textContent;
        btn.textContent = 'Added!';
        btn.classList.add('added');
        setTimeout(function () {
          btn.textContent = origText;
          btn.classList.remove('added');
        }, 1200);
        return;
      }

      if (name && price) {
        addToCart(name, price);

        // Button feedback
        var origText = btn.textContent;
        btn.textContent = 'Added!';
        btn.classList.add('added');
        setTimeout(function () {
          btn.textContent = origText;
          btn.classList.remove('added');
        }, 1200);
      }
    });
  });

  // ---- Keyboard: Escape closes cart ----
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCart();
  });

  // ---- Public API for Niagara Builder (batch-add) ----
  window.blxCart = {
    addItem: function (name, price, qty) {
      qty = qty || 1;
      var existing = cart.find(function (item) { return item.name === name; });
      if (existing) {
        existing.qty += qty;
      } else {
        cart.push({ name: name, price: price, qty: qty });
      }
    },
    batchAdd: function (items) {
      items.forEach(function (item) {
        var existing = cart.find(function (c) { return c.name === item.name; });
        if (existing) {
          existing.qty += (item.qty || 1);
        } else {
          cart.push({ name: item.name, price: item.price, qty: item.qty || 1 });
        }
      });
      render();
      bumpBadge();
      openCart();
    },
    open: openCart
  };

  // ---- Init ----
  render();
})();
