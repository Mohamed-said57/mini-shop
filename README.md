# Mini Shop

My NTI final project: a multi-page online shop built with plain HTML, CSS, JavaScript and Bootstrap.

There is no backend. Products, the cart and the login session are kept in the browser's localStorage.

## Pages

- `index.html` sign in (demo accounts live in `js/auth.js`)
- `home.html` landing page with a banner slider and featured products
- `products.html` product grid with search and sorting
- `cart.html` cart with quantity controls and a demo checkout
- `add-product.html` form that adds a product to the store
- `about.html` project and contact details

## Files

```
mini-shop/
  index.html  home.html  products.html  cart.html  add-product.html  about.html
  css/style.css
  js/
    auth.js      login, session and page protection
    data.js      product store on top of localStorage
    products.js  product cards, search, sort, quick view
    cart.js      cart storage, totals and rendering
    main.js      shared UI: theme, nav state, newsletter, footer
  images/
```

## Demo account

```
user@example.com
123456
```

Open `index.html` in a browser, or serve the folder with any static server.
