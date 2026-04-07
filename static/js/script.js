/* ============================================================
   THE BREATHING SPACE — static/js/script.js (Flask version)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────
     1. CUSTOM CURSOR
  ───────────────────────────────────────── */
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });
  (function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  })();

  document.querySelectorAll('a, button, input, select, .loft-card, .menu-item-card').forEach(el => {
    el.addEventListener('mouseenter', () => follower.classList.add('hovered'));
    el.addEventListener('mouseleave', () => follower.classList.remove('hovered'));
  });


  /* ─────────────────────────────────────────
     2. NAVBAR
  ───────────────────────────────────────── */
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('nav-open');
    hamburger.classList.toggle('open');
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('nav-open');
      hamburger.classList.remove('open');
    });
  });

  // Reserve button → scroll to contact
  document.getElementById('reserve-btn')?.addEventListener('click', () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  });


  /* ─────────────────────────────────────────
     3. REVEAL ON SCROLL
  ───────────────────────────────────────── */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('revealed'); revealObserver.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal-up, .reveal-right, .reveal-left').forEach(el => revealObserver.observe(el));


  /* ─────────────────────────────────────────
     4. PARALLAX HERO
  ───────────────────────────────────────── */
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      heroImg.style.transform = `scale(1.06) translateY(${window.scrollY * 0.3}px)`;
    }, { passive: true });
  }


  /* ─────────────────────────────────────────
     5. TOAST
  ───────────────────────────────────────── */
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 3000);
  }


  /* ─────────────────────────────────────────
     6. CART STATE
  ───────────────────────────────────────── */
  let cartData = { cart: [], total: 0, count: 0 };

  async function fetchCart() {
    const r = await fetch('/api/cart');
    cartData = await r.json();
    updateCartUI();
  }

  function updateCartUI() {
    const badge  = document.getElementById('cart-badge');
    const badgeSb = document.getElementById('cart-badge-sidebar');
    const count  = cartData.count || 0;

    badge.textContent = count;
    if (count > 0) {
      badgeSb.textContent = count + ' item' + (count > 1 ? 's' : '');
      badge.classList.add('bump');
      setTimeout(() => badge.classList.remove('bump'), 350);
    } else {
      badgeSb.textContent = '';
    }

    renderCartItems();
    updateMenuCta();
  }

  function renderCartItems() {
    const body      = document.getElementById('cart-items');
    const empty     = document.getElementById('cart-empty');
    const footer    = document.getElementById('cart-footer');
    const totalEl   = document.getElementById('cart-total');
    const orderTot  = document.getElementById('order-total-btn');

    body.innerHTML = '';

    if (!cartData.cart || cartData.cart.length === 0) {
      empty.style.display  = 'block';
      footer.style.display = 'none';
      return;
    }
    empty.style.display  = 'none';
    footer.style.display = 'block';
    totalEl.textContent  = '₹' + (cartData.total || 0).toLocaleString('en-IN');
    if (orderTot) orderTot.textContent = '₹' + (cartData.total || 0).toLocaleString('en-IN');

    cartData.cart.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.dataset.id = item.id;
      div.innerHTML = `
        <div class="cart-item-emoji">${item.emoji || '🍽️'}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn qty-minus" data-id="${item.id}">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
          <button class="cart-item-remove" data-id="${item.id}" title="Remove">✕</button>
        </div>
      `;
      body.appendChild(div);
    });

    // Qty & remove handlers
    body.querySelectorAll('.qty-minus').forEach(btn => btn.addEventListener('click', () => updateQty(+btn.dataset.id, -1)));
    body.querySelectorAll('.qty-plus').forEach(btn => btn.addEventListener('click', () => updateQty(+btn.dataset.id, +1)));
    body.querySelectorAll('.cart-item-remove').forEach(btn => btn.addEventListener('click', () => removeFromCart(+btn.dataset.id)));
  }

  function updateMenuCta() {
    const cta = document.getElementById('menu-cart-cta');
    if (!cta) return;
    cta.style.display = (cartData.count > 0) ? 'block' : 'none';
  }


  /* ─────────────────────────────────────────
     7. CART SIDEBAR OPEN/CLOSE
  ───────────────────────────────────────── */
  const cartOverlay = document.getElementById('cart-overlay');
  const cartSidebar = document.getElementById('cart-sidebar');

  function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    fetchCart(); // refresh
  }
  function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  document.getElementById('cart-trigger')?.addEventListener('click', openCart);
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  cartOverlay?.addEventListener('click', closeCart);
  document.getElementById('view-cart-btn')?.addEventListener('click', () => {
    openCart();
    cartSidebar.querySelector('#cart-body').scrollTop = 0;
  });


  /* ─────────────────────────────────────────
     8. ADD TO CART
  ───────────────────────────────────────── */
  async function addToCart(id, cardEl) {
    cardEl?.classList.add('adding');
    const r = await fetch('/api/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    const data = await r.json();
    if (data.success) {
      cartData.count = data.count;
      document.getElementById('cart-badge').textContent = data.count;
      document.getElementById('cart-badge').classList.add('bump');
      setTimeout(() => document.getElementById('cart-badge').classList.remove('bump'), 350);
      showToast('✦ ' + data.message);
      updateMenuCta();
      // Re-render cart if open
      if (cartSidebar.classList.contains('open')) fetchCart();
    }
    setTimeout(() => cardEl?.classList.remove('adding'), 500);
  }

  async function removeFromCart(id) {
    await fetch(`/api/cart/remove/${id}`, { method: 'DELETE' });
    fetchCart();
    showToast('Item removed from cart.');
  }

  async function updateQty(id, delta) {
    const item = cartData.cart.find(c => c.id === id);
    if (!item) return;
    const newQty = item.qty + delta;
    await fetch('/api/cart/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, qty: newQty })
    });
    fetchCart();
  }


  /* ─────────────────────────────────────────
     9. DYNAMIC MENU (from API)
  ───────────────────────────────────────── */
  let allMenuItems = {};
  let activeFilter = 'all';

  async function loadMenu() {
    const r = await fetch('/api/menu');
    const data = await r.json();
    allMenuItems = data.menu || {};
    renderMenu();
  }

  function renderMenu() {
    const grid = document.getElementById('menu-dynamic-grid');
    grid.innerHTML = '';

    let itemsToRender = [];
    if (activeFilter === 'all') {
      Object.values(allMenuItems).forEach(arr => itemsToRender.push(...arr));
    } else {
      itemsToRender = allMenuItems[activeFilter] || [];
    }

    if (itemsToRender.length === 0) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:60px;color:rgba(245,237,216,.3);">No items in this category.</p>';
      return;
    }

    itemsToRender.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'menu-item-card reveal-up';
      card.style.animationDelay = `${i * 0.04}s`;
      card.dataset.id = item.id;
      card.innerHTML = `
        <div class="mic-emoji">${item.emoji || '🍽️'}</div>
        <div class="mic-name">${item.name}</div>
        <div class="mic-desc">${item.description || ''}</div>
        <div class="mic-footer">
          <div class="mic-price">₹${item.price}</div>
          <button class="mic-add" data-id="${item.id}">+ Add</button>
        </div>
      `;
      grid.appendChild(card);

      // Reveal
      setTimeout(() => revealObserver.observe(card), 0);

      card.querySelector('.mic-add')?.addEventListener('click', e => {
        e.stopPropagation();
        addToCart(item.id, card);
      });
      card?.addEventListener('click', () => addToCart(item.id, card));
    });
  }

  // Tab filter
  document.querySelectorAll('.menu-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.menu-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeFilter = tab.dataset.cat;
      renderMenu();
    });
  });


  /* ─────────────────────────────────────────
     10. LOFT CARDS — add to cart via Flask
  ───────────────────────────────────────── */
  document.querySelectorAll('.add-to-cart-loft').forEach(btn => {
    btn.addEventListener('click', async () => {
      // Find the item in the db menu
      const name  = btn.dataset.name;
      const found = Object.values(allMenuItems).flat().find(i => i.name === name);
      if (found) {
        addToCart(found.id, btn.closest('.loft-card'));
      } else {
        showToast(`${name} added to your session list!`);
      }
    });
  });


  /* ─────────────────────────────────────────
     11. ORDER FORM (in cart sidebar)
  ───────────────────────────────────────── */
  document.getElementById('order-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('place-order-btn');
    btn.textContent = 'Placing order…';
    btn.disabled = true;

    const payload = {
      name:  document.getElementById('order-name').value,
      email: document.getElementById('order-email').value,
      phone: document.getElementById('order-phone').value,
      note:  document.getElementById('order-note').value,
    };

    const r = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await r.json();

    btn.textContent = 'Place Order';
    btn.disabled = false;

    if (data.success) {
      closeCart();
      fetchCart();         // clears cart UI
      showModal(
        '🌿',
        'Order Placed!',
        data.message,
        `Order #${data.order_id} | Total: ₹${data.total.toLocaleString('en-IN')}`
      );
    } else {
      showToast('⚠ ' + data.message);
    }
  });


  /* ─────────────────────────────────────────
     12. RESERVATION FORM
  ───────────────────────────────────────── */
  document.getElementById('reservation-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('form-submit');
    btn.textContent = 'Confirming…';
    btn.disabled = true;

    const payload = {
      name:   document.getElementById('res-name').value,
      email:  document.getElementById('res-email').value,
      date:   document.getElementById('res-date').value,
      guests: document.getElementById('res-guests').value,
      space:  document.getElementById('res-space').value,
    };

    const r = await fetch('/api/reservation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await r.json();

    btn.textContent = 'Confirm Reservation ✓';
    btn.disabled = false;

    if (data.success) {
      document.getElementById('reservation-form').reset();
      showModal(
        '✦',
        "You're Almost Here!",
        data.message,
        `Reservation #${data.reservation_id}`
      );
    } else {
      showToast('⚠ ' + data.message);
    }
  });


  /* ─────────────────────────────────────────
     13. MODAL
  ───────────────────────────────────────── */
  function showModal(icon, title, msg, sub='') {
    document.getElementById('modal-icon').textContent   = icon;
    document.getElementById('modal-title').textContent  = title;
    document.getElementById('modal-message').textContent = msg;
    document.getElementById('modal-sub').textContent    = sub;
    document.getElementById('modal-overlay').classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  document.getElementById('modal-close')?.addEventListener('click', () => {
    document.getElementById('modal-overlay').classList.remove('active');
    document.body.style.overflow = '';
  });
  document.getElementById('modal-overlay')?.addEventListener('click', e => {
    if (e.target.id === 'modal-overlay') {
      document.getElementById('modal-overlay').classList.remove('active');
      document.body.style.overflow = '';
    }
  });


  /* ─────────────────────────────────────────
     14. MARQUEE — pause on hover
  ───────────────────────────────────────── */
  const mi = document.querySelector('.marquee-inner');
  if (mi) {
    mi.parentElement.addEventListener('mouseenter', () => mi.style.animationPlayState = 'paused');
    mi.parentElement.addEventListener('mouseleave', () => mi.style.animationPlayState = 'running');
  }


  /* ─────────────────────────────────────────
     15. LOFT CARDS — 3D tilt
  ───────────────────────────────────────── */
  document.querySelectorAll('.loft-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-10px) rotateY(${x*8}deg) rotateX(${-y*8}deg)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });


  /* ─────────────────────────────────────────
     16. SMOOTH SCROLL
  ───────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });


  /* ─────────────────────────────────────────
     17. MOBILE NAV
  ───────────────────────────────────────── */
  const mobileStyle = document.createElement('style');
  mobileStyle.textContent = `
    @media (max-width: 900px) {
      .nav-links.nav-open { display: flex !important; flex-direction: column; position: fixed; inset: 0; background: rgba(26,58,42,.98); backdrop-filter: blur(20px); align-items: center; justify-content: center; gap: 40px; z-index: 99; }
      .nav-links.nav-open a { font-size: 1.4rem !important; }
      .hamburger.open span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
      .hamburger.open span:nth-child(2) { opacity: 0; }
      .hamburger.open span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }
    }
  `;
  document.head.appendChild(mobileStyle);


  /* ─────────────────────────────────────────
     18. PAGE FADE IN
  ───────────────────────────────────────── */
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.6s ease';
  window.addEventListener('load', () => { document.body.style.opacity = '1'; });


  /* ─────────────────────────────────────────
     INIT
  ───────────────────────────────────────── */
  fetchCart();
  loadMenu();

  console.log('%c✦ The Breathing Space ✦', 'font-size:1.3rem;font-family:serif;background:#1a3a2a;color:#f5edd8;padding:10px 24px;border-radius:30px;');
  console.log('%cFull-stack Flask + SQLite 🐍', 'color:#c8883a;font-style:italic;');
});
