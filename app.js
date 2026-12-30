(function () {
  "use strict";
  var grid = document.getElementById("productGrid");
  var emptyMsg = document.getElementById("emptyMsg");
  var searchInput = document.getElementById("searchInput");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".tile"));
  var cartCount = document.getElementById("cartCount");
  var drawer = document.getElementById("cartDrawer");
  var backdrop = document.getElementById("drawerBackdrop");
  var cartItemsEl = document.getElementById("cartItems");
  var cartTotalEl = document.getElementById("cartTotal");
  document.getElementById("checkoutBtn").href = CHECKOUT_URL;

  var filtro = "todos";
  var busca = "";
  var carrinho = {};
  try { carrinho = JSON.parse(localStorage.getItem("matopiba-pet-cart") || "{}") || {}; } catch (e) { carrinho = {}; }

  function brl(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function produto(id) { return PRODUTOS.filter(function (p) { return p.id === id; })[0]; }

  function renderProdutos() {
    var lista = PRODUTOS.filter(function (p) {
      var okCat = filtro === "todos" || p.categoria === filtro;
      var okBusca = !busca || norm(p.nome + " " + p.categoria).indexOf(norm(busca)) !== -1;
      return okCat && okBusca;
    });
    emptyMsg.hidden = lista.length > 0;
    grid.innerHTML = lista.map(function (p) {
      var off = p.precoAntigo ? Math.round((1 - p.preco / p.precoAntigo) * 100) : 0;
      return '<article class="card">' +
        (off ? '<span class="off">-' + off + '%</span>' : "") +
        '<img src="' + p.imagem + '" alt="' + p.nome + '" loading="lazy">' +
        "<h3>" + p.nome + "</h3>" +
        (p.avaliacao ? '<div class="stars">★★★★★ <span>' + p.avaliacao.toFixed(1).replace(".", ",") + (p.vendas ? " (" + p.vendas + ")" : "") + "</span></div>" : "") +
        '<div class="price">' + (p.precoAntigo ? "<s>" + brl(p.precoAntigo) + "</s>" : "") + brl(p.preco) + "</div>" +
        '<div class="buy">' + (p.url
          ? '<a class="buy-link" href="' + p.url + '" target="_blank" rel="noopener">Comprar</a>'
          : '<button type="button" data-add="' + p.id + '">Adicionar ao carrinho</button>') + '</div>' +
        "</article>";
    }).join("");
    Array.prototype.forEach.call(grid.querySelectorAll("[data-add]"), function (btn) {
      btn.addEventListener("click", function () {
        carrinho[btn.dataset.add] = (carrinho[btn.dataset.add] || 0) + 1;
        salvar(); renderCarrinho(); abrirCarrinho();
      });
    });
  }

  function renderCarrinho() {
    var ids = Object.keys(carrinho).filter(function (id) { return produto(id) && carrinho[id] > 0; });
    var qtd = ids.reduce(function (s, id) { return s + carrinho[id]; }, 0);
    var total = ids.reduce(function (s, id) { return s + produto(id).preco * carrinho[id]; }, 0);
    cartCount.textContent = qtd;
    cartTotalEl.textContent = brl(total);
    if (!ids.length) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Seu carrinho está vazio.<br>Escolha um produto para começar.</p>';
      return;
    }
    cartItemsEl.innerHTML = ids.map(function (id) {
      var p = produto(id);
      return '<div class="cart-item"><img src="' + p.imagem + '" alt="">' +
        '<div class="info"><h4>' + p.nome + '</h4><div class="unit">' + brl(p.preco) + " cada</div></div>" +
        '<div class="qty"><button type="button" data-dec="' + id + '" aria-label="Diminuir">−</button><span>' + carrinho[id] + '</span><button type="button" data-inc="' + id + '" aria-label="Aumentar">+</button></div></div>';
    }).join("");
    Array.prototype.forEach.call(cartItemsEl.querySelectorAll("[data-inc]"), function (b) {
      b.addEventListener("click", function () { carrinho[b.dataset.inc]++; salvar(); renderCarrinho(); });
    });
    Array.prototype.forEach.call(cartItemsEl.querySelectorAll("[data-dec]"), function (b) {
      b.addEventListener("click", function () {
        carrinho[b.dataset.dec]--;
        if (carrinho[b.dataset.dec] <= 0) delete carrinho[b.dataset.dec];
        salvar(); renderCarrinho();
      });
    });
  }

  function salvar() { try { localStorage.setItem("matopiba-pet-cart", JSON.stringify(carrinho)); } catch (e) {} }
  function abrirCarrinho() { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); backdrop.hidden = false; }
  function fecharCarrinho() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); backdrop.hidden = true; }

  function setFiltro(cat) {
    filtro = cat;
    chips.forEach(function (c) { c.classList.toggle("active", c.dataset.filter === cat); });
    renderProdutos();
  }
  chips.forEach(function (c) { c.addEventListener("click", function () { setFiltro(c.dataset.filter); }); });
  tiles.forEach(function (t) {
    t.addEventListener("click", function () {
      setFiltro(t.dataset.cat);
      document.getElementById("ofertas").scrollIntoView({ behavior: "smooth" });
    });
  });
  searchInput.addEventListener("input", function () { busca = searchInput.value.trim(); renderProdutos(); });
  document.getElementById("openCart").addEventListener("click", abrirCarrinho);
  document.getElementById("closeCart").addEventListener("click", fecharCarrinho);
  backdrop.addEventListener("click", fecharCarrinho);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fecharCarrinho(); });

  renderProdutos();
  renderCarrinho();
})();
