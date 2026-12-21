const Data = (function () {
  const KEY = 'miniShop_products';

  const defaults = [
    { id: 1, name: 'Television', price: 799, image: 'images/product/0.png', description: 'Smart television with a slim frame and a clear picture.' },
    { id: 2, name: 'Smart Phone', price: 1299, image: 'images/product/1.png', description: 'Everyday phone with a large screen and a long lasting battery.' },
    { id: 3, name: 'Laptop', price: 499, image: 'images/product/2.png', description: 'Light laptop for study and office work.' },
    { id: 4, name: 'Digital Camera', price: 299, image: 'images/product/3.png', description: 'Compact camera for photos and short videos.' },
    { id: 5, name: 'Smart Phone 2', price: 999, image: 'images/product/4.png', description: 'Mid range phone with a dual camera.' },
    { id: 6, name: 'Computer Monitor', price: 199, image: 'images/product/5.png', description: 'Full HD monitor with an adjustable stand.' }
  ];

  function load() {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      save(defaults);
      return JSON.parse(JSON.stringify(defaults));
    }
    try {
      return JSON.parse(raw);
    } catch (error) {
      save(defaults);
      return JSON.parse(JSON.stringify(defaults));
    }
  }

  function save(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function add(product, options) {
    const toStart = options && options.toStart;
    const list = load();
    if (toStart) list.unshift(product);
    else list.push(product);
    save(list);
  }

  function removeById(id) {
    save(load().filter(p => p.id !== id));
  }

  function getById(id) {
    return load().find(p => p.id === id) || null;
  }

  return { load: load, save: save, add: add, removeById: removeById, getById: getById };
})();
