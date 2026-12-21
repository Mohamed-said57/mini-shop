const Products = (function () {
  let cfg = { gridSelector: '#productsGrid', searchInput: '#searchInput', sortSelect: '#sortSelect' };
  let quickView = null;
  let delegationReady = false;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function cardHtml(product, withQuickView) {
    const name = escapeHtml(product.name);
    return '<div class="card product-card h-100 shadow-sm">' +
      '<img src="' + escapeHtml(product.image) + '" class="card-img-top" alt="' + name + '" loading="lazy">' +
      '<div class="card-body d-flex flex-column">' +
      '<h3 class="h6 card-title mb-2">' + name + '</h3>' +
      '<div class="mb-3 fw-semibold">' + product.price + ' EGP</div>' +
      '<div class="mt-auto d-flex gap-2">' +
      '<button type="button" class="btn btn-sm btn-primary flex-grow-1" data-action="add" data-id="' + product.id + '">' +
      '<i class="fas fa-cart-plus me-1"></i>Add to cart</button>' +
      (withQuickView
        ? '<button type="button" class="btn btn-sm btn-outline-secondary" data-action="quickview" data-id="' + product.id + '" aria-label="Quick view"><i class="fas fa-eye"></i></button>'
        : '<button type="button" class="btn btn-sm btn-outline-danger" data-action="remove" data-id="' + product.id + '" aria-label="Remove product"><i class="fas fa-trash-alt"></i></button>') +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function renderProducts(containerSelector, list, withQuickView) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    if (!list.length) {
      container.innerHTML = '<div class="col-12"><div class="alert alert-info mb-0">No products match your search.</div></div>';
      return;
    }

    const fragment = document.createDocumentFragment();
    list.forEach(function (product) {
      const column = document.createElement('div');
      column.className = 'col-12 col-sm-6 col-md-4 col-lg-3';
      column.innerHTML = cardHtml(product, withQuickView);
      fragment.appendChild(column);
    });
    container.innerHTML = '';
    container.appendChild(fragment);
  }

  function renderFeatured(containerSelector, count) {
    ensureDelegation();
    renderProducts(containerSelector, Data.load().slice(0, count || 4), true);
  }

  function applyFiltersAndRender() {
    let list = Data.load();

    const searchInput = document.querySelector(cfg.searchInput);
    const sortSelect = document.querySelector(cfg.sortSelect);
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const sortValue = sortSelect ? sortSelect.value : '';

    if (query) {
      list = list.filter(function (product) {
        const text = (product.name + ' ' + (product.description || '')).toLowerCase();
        return text.indexOf(query) !== -1;
      });
    }

    if (sortValue === 'priceLow') list.sort(function (a, b) { return a.price - b.price; });
    if (sortValue === 'priceHigh') list.sort(function (a, b) { return b.price - a.price; });
    if (sortValue === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });

    renderProducts(cfg.gridSelector, list, false);
  }

  function addProduct(product, options) {
    Data.add(product, options);
  }

  function removeProductById(id) {
    Swal.fire({
      title: 'Remove product?',
      text: 'The product will be deleted from the store.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Remove',
      cancelButtonText: 'Cancel'
    }).then(function (result) {
      if (!result.isConfirmed) return;
      Data.removeById(id);
      applyFiltersAndRender();
      Swal.fire({ icon: 'success', title: 'Removed', timer: 900, showConfirmButton: false });
    });
  }

  function openQuickView(id) {
    const product = Data.getById(id);
    const modalElement = document.getElementById('quickViewModal');
    if (!product || !modalElement) return;

    document.getElementById('quickViewImage').src = product.image;
    document.getElementById('quickViewImage').alt = product.name;
    document.getElementById('quickViewName').textContent = product.name;
    document.getElementById('quickViewPrice').textContent = product.price + ' EGP';
    document.getElementById('quickViewDesc').textContent = product.description || 'Visit the products page for more details.';

    const addButton = document.getElementById('quickViewAdd');
    addButton.setAttribute('data-action', 'add');
    addButton.setAttribute('data-id', product.id);

    if (!quickView) quickView = new bootstrap.Modal(modalElement);
    quickView.show();
  }

  function attachDelegation() {
    document.addEventListener('click', function (event) {
      const button = event.target.closest('[data-action]');
      if (!button) return;

      const action = button.dataset.action;
      const id = Number(button.dataset.id);

      if (action === 'add') {
        const product = Data.getById(id);
        if (!product) return;
        Cart.addItem(product, 1);
        Cart.updateCountBadge('#cartCountBadge');
        const modal = button.closest('.modal');
        if (modal && bootstrap.Modal.getInstance(modal)) bootstrap.Modal.getInstance(modal).hide();
        Swal.fire({ icon: 'success', title: 'Added to cart', timer: 800, showConfirmButton: false });
      }

      if (action === 'remove') removeProductById(id);
      if (action === 'quickview') openQuickView(id);
    });
  }

  function debounce(fn, wait) {
    let timer;
    return function () {
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(null, args); }, wait);
    };
  }

  function ensureDelegation() {
    if (delegationReady) return;
    attachDelegation();
    delegationReady = true;
  }

  function init(options) {
    cfg = Object.assign(cfg, options || {});
    applyFiltersAndRender();

    const searchInput = document.querySelector(cfg.searchInput);
    const sortSelect = document.querySelector(cfg.sortSelect);
    if (searchInput) searchInput.addEventListener('input', debounce(applyFiltersAndRender, 200));
    if (sortSelect) sortSelect.addEventListener('change', applyFiltersAndRender);

    ensureDelegation();
  }

  return {
    init: init,
    renderFeatured: renderFeatured,
    renderProducts: renderProducts,
    addProduct: addProduct
  };
})();
