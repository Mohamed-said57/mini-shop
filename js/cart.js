const Cart = (function () {
  const KEY = 'miniShop_cart';
  let cfg = {
    container: '#cartContainer',
    totalEl: '#cartTotal',
    countEl: '#cartCount',
    clearBtn: '#clearCartBtn',
    checkoutBtn: '#checkoutBtn'
  };

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (error) {
      return [];
    }
  }

  function write(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function count() {
    return read().reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function total() {
    return read().reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
  }

  function addItem(product, qty) {
    const list = read();
    const found = list.find(function (item) { return item.id === product.id; });
    if (found) {
      found.qty += qty || 1;
    } else {
      list.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: qty || 1 });
    }
    write(list);
  }

  function setQty(id, qty) {
    const list = read();
    const found = list.find(function (item) { return item.id === id; });
    if (!found) return;
    found.qty = Math.max(1, Math.min(99, qty));
    write(list);
  }

  function removeItem(id) {
    write(read().filter(function (item) { return item.id !== id; }));
  }

  function clear() {
    write([]);
  }

  function updateCountBadge(selector) {
    const badge = document.querySelector(selector);
    if (!badge) return;
    const items = count();
    badge.textContent = items;
    badge.classList.toggle('d-none', items === 0);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function itemHtml(item) {
    return '<div class="cart-item">' +
      '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name) + '" class="cart-item-image">' +
      '<div class="cart-item-body">' +
      '<div class="cart-item-title">' + escapeHtml(item.name) + '</div>' +
      '<div class="cart-item-price">' + item.price + ' EGP each</div>' +
      '</div>' +
      '<div class="cart-item-qty">' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-cart-action="dec" data-id="' + item.id + '" aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>' +
      '<span class="cart-item-qty-value">' + item.qty + '</span>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-cart-action="inc" data-id="' + item.id + '" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>' +
      '</div>' +
      '<div class="cart-item-side">' +
      '<div class="cart-item-total">' + item.price * item.qty + ' EGP</div>' +
      '<button type="button" class="btn btn-sm btn-outline-danger" data-cart-action="remove" data-id="' + item.id + '"><i class="fas fa-trash-alt me-1"></i>Remove</button>' +
      '</div>' +
      '</div>';
  }

  function render() {
    const container = document.querySelector(cfg.container);
    if (!container) return;

    const list = read();

    if (!list.length) {
      container.innerHTML = '<div class="cart-empty">' +
        '<i class="fas fa-cart-shopping fa-3x text-muted mb-3"></i>' +
        '<p class="mb-3">Your cart is empty.</p>' +
        '<a href="products.html" class="btn btn-primary">Browse products</a>' +
        '</div>';
    } else {
      container.innerHTML = list.map(itemHtml).join('');
    }

    const totalEl = document.querySelector(cfg.totalEl);
    if (totalEl) totalEl.textContent = total();

    const countEl = document.querySelector(cfg.countEl);
    if (countEl) countEl.textContent = count();

    updateCountBadge('#cartCountBadge');
  }

  function changeQty(id, step) {
    const item = read().find(function (entry) { return entry.id === id; });
    if (!item) return;
    setQty(id, item.qty + step);
    render();
  }

  function init(options) {
    cfg = Object.assign(cfg, options || {});

    const container = document.querySelector(cfg.container);
    if (container) {
      container.addEventListener('click', function (event) {
        const button = event.target.closest('[data-cart-action]');
        if (!button) return;

        const id = Number(button.dataset.id);
        const action = button.dataset.cartAction;

        if (action === 'inc') changeQty(id, 1);
        if (action === 'dec') changeQty(id, -1);

        if (action === 'remove') {
          Swal.fire({
            title: 'Remove item?',
            text: 'This item will be removed from your cart.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Remove',
            cancelButtonText: 'Cancel'
          }).then(function (result) {
            if (result.isConfirmed) {
              removeItem(id);
              render();
            }
          });
        }
      });
    }

    const clearButton = document.querySelector(cfg.clearBtn);
    if (clearButton) {
      clearButton.addEventListener('click', function () {
        if (!read().length) {
          Swal.fire('Cart empty', 'There is nothing to clear.', 'info');
          return;
        }
        Swal.fire({
          title: 'Clear cart?',
          text: 'All items will be removed.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Clear',
          cancelButtonText: 'Cancel'
        }).then(function (result) {
          if (result.isConfirmed) {
            clear();
            render();
          }
        });
      });
    }

    const checkoutButton = document.querySelector(cfg.checkoutBtn);
    if (checkoutButton) {
      checkoutButton.addEventListener('click', function () {
        if (!read().length) {
          Swal.fire('Cart empty', 'Add at least one product before checking out.', 'info');
          return;
        }
        Swal.fire({
          icon: 'success',
          title: 'Order placed',
          text: 'This is a demo store, so no payment was taken.',
          timer: 1800,
          showConfirmButton: false
        }).then(function () {
          clear();
          render();
        });
      });
    }

    render();
  }

  return {
    init: init,
    render: render,
    addItem: addItem,
    setQty: setQty,
    removeItem: removeItem,
    clearCart: clear,
    updateCountBadge: updateCountBadge,
    count: count,
    total: total
  };
})();
