// The product grid below the hero. Each blind is drawn in CSS from its colour and slat width,
// so the page needs no product photos. CSS shows three rows at every width and hides the rest.

const BLINDS = [
  ['Aluminium 16 mm', 'Chalk', 69, '#ecebe7', 16],
  ['Aluminium 25 mm', 'Graphite', 74, '#4b4b4d', 25],
  ['Aluminium 25 mm', 'Brushed steel', 79, '#b8b9b7', 25],
  ['Oak 50 mm', 'Natural', 168, '#c9a479', 50],
  ['Walnut 50 mm', 'Oiled', 214, '#5e412e', 50],
  ['Bamboo 35 mm', 'Honey', 132, '#d3ae6f', 35],
  ['Basswood 63 mm', 'Linen', 158, '#e6ddce', 63],
  ['Aluminium 50 mm', 'Bone', 96, '#dcd2c2', 50],
  ['Oak 50 mm', 'Smoked', 176, '#7c5e44', 50],
  ['Faux wood 50 mm', 'White, moisture-proof', 112, '#f7f6f3', 50],
  ['Cedar 50 mm', 'Raw', 189, '#a5724d', 50],
  ['Aluminium 25 mm', 'Sand, perforated', 88, '#cdbfa6', 25],
];

const shop = document.querySelector('.shop');
const price = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

shop.innerHTML = `
  <header class="shop-head">
    <h2 id="shop-title">Venetian blinds</h2>
    <div class="shop-aside">
      <p>Made to measure in aluminium and wood, with slats from 16 to 63&nbsp;mm.</p>
      <a href="#">See all ${BLINDS.length}</a>
    </div>
  </header>
  <div class="shop-body">
  <ul class="shop-grid">
    ${BLINDS.map(([name, colour, from, c, mm]) => `
      <li class="product">
        <a href="#">
          <span class="product-media"><span class="product-blind" style="--c: ${c}; --p: ${Math.round(mm / 4.5)}px"></span></span>
          <span class="product-line"><span class="product-name">${name}</span><span>From ${price.format(from)}</span></span>
          <span class="product-colour">${colour}</span>
        </a>
      </li>`).join('')}
  </ul>
  </div>`;
