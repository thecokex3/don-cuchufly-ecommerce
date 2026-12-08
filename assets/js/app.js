(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inAdmin() {
    return document.body.classList.contains("is-admin");
  }

  function pageUrl(file) {
    return (inAdmin() ? "../" : "") + file;
  }

  function assetUrl(path) {
    if (!path) return pageUrl("assets/img/placeholder.svg");
    if (/^(https?:|data:|blob:)/.test(path)) return path;
    return pageUrl(path.replace(/^\//, ""));
  }

  function formatDate(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  let toastTimer = 0;

  function toastIcon(type) {
    if (type === "warn") {
      return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.6" r="0.9" fill="currentColor"/></svg>';
    }
    if (type === "error") {
      return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function dismissToast(item) {
    window.clearTimeout(toastTimer);
    if (!item || !item.isConnected || item.classList.contains("is-leaving")) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      item.remove();
      return;
    }
    item.classList.add("is-leaving");
    item.addEventListener("animationend", function () { item.remove(); }, { once: true });
    window.setTimeout(function () { if (item.isConnected) item.remove(); }, 280);
  }

  function toast(message, type) {
    const options = message && typeof message === "object" ? message : { text: message, type: type || "ok" };
    const tone = options.type || "ok";
    let root = document.getElementById("toasts");
    if (!root) {
      root = document.createElement("div");
      root.id = "toasts";
      root.setAttribute("aria-live", "polite");
      root.setAttribute("aria-atomic", "true");
      document.body.appendChild(root);
    }
    window.clearTimeout(toastTimer);
    root.replaceChildren();
    const item = document.createElement("div");
    item.className = "toast toast-" + tone;
    item.innerHTML =
      '<span class="toast-icon">' + toastIcon(tone) + "</span>" +
      '<div class="toast-copy">' +
        '<p class="toast-title">' + escapeHtml(options.title || options.text || "") + "</p>" +
        (options.name ? '<p class="toast-name">' + escapeHtml(options.name) + "</p>" : "") +
        (options.meta ? '<p class="toast-meta">' + escapeHtml(options.meta) + "</p>" : "") +
        (options.text && options.title ? '<p class="toast-text">' + escapeHtml(options.text) + "</p>" : "") +
        (options.actionHref ? '<a class="btn btn-small" href="' + escapeHtml(options.actionHref) + '">' + escapeHtml(options.actionLabel || "Ver carrito") + "</a>" : "") +
      "</div>" +
      '<button type="button" class="toast-close" aria-label="Cerrar notificación">×</button>';
    root.appendChild(item);
    item.querySelector(".toast-close").addEventListener("click", function () { dismissToast(item); });
    toastTimer = window.setTimeout(function () { dismissToast(item); }, 4000);
  }

  function stockInfo(product) {
    if (!product.available) return { tone: "off", text: "No disponible" };
    if (product.stock <= 0) return { tone: "off", text: "Sin stock" };
    if (product.stock <= product.lowStock) return { tone: "low", text: "Quedan pocas" };
    return { tone: "ok", text: "Disponible" };
  }

  function publicCopy(product) {
    const lines = {
      "cuchufli-manjar": "Oblea enrollada y crocante, rellena con manjar.",
      "cuchufli-chocolate": "Cuchuflí de manjar con un extremo bañado en chocolate.",
      "cuchufli-blanco": "Cuchuflí de manjar con cobertura de chocolate blanco.",
      "caja-surtida": "Cuchuflís de manjar y bañados en chocolate, en una caja para regalar.",
      "barquillo-manjar": "Barquillo de oblea relleno con manjar.",
      "caja-regalo": "Una caja para compartir, pensada para regalo.",
      "caja-corporativa": "Un set de cuchuflís para regalos de empresa.",
      "cuchufli-unidad": "Un cuchuflí de manjar, al paso."
    };
    return lines[product.id] || product.format || "";
  }

  function productHref(product, options) {
    const params = new URLSearchParams();
    params.set("id", product.id);
    const carry = options && options.carry;
    if (carry) {
      if (carry.categoria && carry.categoria !== "todos") params.set("categoria", carry.categoria);
      if (carry.q) params.set("q", carry.q);
    }
    return pageUrl("producto.html") + "?" + params.toString();
  }

  function catalogCarry() {
    const params = new URLSearchParams(location.search);
    return {
      categoria: params.get("categoria") || "",
      q: params.get("q") || ""
    };
  }

  function catalogHref(carry) {
    const params = new URLSearchParams();
    if (carry && carry.categoria && carry.categoria !== "todos") params.set("categoria", carry.categoria);
    if (carry && carry.q) params.set("q", carry.q);
    const text = params.toString();
    return pageUrl("productos.html") + (text ? "?" + text : "");
  }

  function renderProductCard(product, options) {
    const compact = !!(options && options.compact);
    const stock = stockInfo(product);
    const href = productHref(product, options);
    const canAdd = product.available && product.stock > 0;
    return (
      '<article class="product-card">' +
        '<a class="product-media" href="' + href + '">' +
          '<img src="' + escapeHtml(assetUrl(product.image)) + '" alt="' + escapeHtml(product.name) + '" width="640" height="' + (compact ? "480" : "640") + '">' +
        "</a>" +
        '<div class="product-body">' +
          (compact ? "" : '<p class="product-cat">' + escapeHtml(DC.categoryName(product.category)) + "</p>") +
          "<h3><a href=\"" + href + "\">" + escapeHtml(product.name) + "</a></h3>" +
          '<p class="format">' + escapeHtml(product.format) + "</p>" +
          (compact ? "" : '<p class="desc">' + escapeHtml(publicCopy(product)) + "</p>") +
          '<p class="stock stock-' + stock.tone + '">' + escapeHtml(stock.text) + "</p>" +
          '<div class="product-row">' +
            '<p class="price">' + DC.formatCLP(product.price) + "</p>" +
            '<button type="button" class="btn' + (compact ? " btn-small" : "") + '" data-add="' + escapeHtml(product.id) + '"' + (canAdd ? "" : " disabled") + ">Agregar</button>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function updateCartBadge() {
    document.querySelectorAll("[data-cart-count]").forEach(function (node) {
      const count = DC.cartCount();
      node.textContent = String(count);
      node.hidden = false;
    });
  }

  function refreshWhatsapp() {
    document.querySelectorAll(".js-whatsapp").forEach(function (link) {
      link.href = DC.whatsappHref(link.getAttribute("data-wa-text") || "");
    });
    const note = document.getElementById("wa-note");
    if (!note) return;
    const number = DC.getState().settings.whatsappNumber;
    note.textContent = number
      ? "El botón usa el número configurado en este navegador: " + DC.formatPhone(number) + "."
      : "Todavía no hay un número configurado. El botón abre el enlace publicado en el Instagram oficial (wa.link/ta39pp).";
  }

  function mountFloatingWhatsapp() {
    const dock = document.createElement("div");
    dock.className = "whatsapp-float";
    dock.innerHTML =
      '<a class="js-whatsapp" href="' + escapeHtml(DC.config.whatsappPublicLink) + '"' +
        ' data-wa-text="Hola, me gustaría conocer el catálogo."' +
        ' target="_blank" rel="noopener noreferrer"' +
        ' aria-label="Consultar por WhatsApp (abre en otra pestaña)" title="Consultar por WhatsApp">' +
        '<img src="' + assetUrl("assets/img/whatsapp-white.svg") + '" width="28" height="28" alt="">' +
      '</a>';
    document.body.appendChild(dock);

    const link = dock.firstElementChild;
    const header = document.querySelector(".site-header");
    const regions = document.querySelectorAll("#contenido, .site-footer");
    const controls = "a[href]:not(.product-media), button, input, select, textarea, summary, .option-card";
    const clearance = 6;
    let frame = 0;

    function place() {
      frame = 0;
      const slot = dock.getBoundingClientRect();
      const upperLimit = Math.max(0, header ? header.getBoundingClientRect().bottom : 0) + clearance;
      const obstacles = [];
      regions.forEach(function (region) {
        region.querySelectorAll(controls).forEach(function (control) {
          const rect = control.getBoundingClientRect();
          if (rect.width && rect.height && rect.right > slot.left - clearance &&
              rect.left < slot.right + clearance && rect.bottom > upperLimit &&
              rect.top < slot.bottom + clearance) {
            obstacles.push(rect);
          }
        });
      });

      let top = slot.top;
      // Sube por el borde derecho hasta dejar libres los controles.
      obstacles.sort(function (a, b) { return b.top - a.top; }).forEach(function (rect) {
        if (rect.bottom + clearance > top && rect.top - clearance < top + slot.height) {
          top = rect.top - clearance - slot.height;
        }
      });
      const offset = Math.floor(Math.max(top, upperLimit) - slot.top);
      link.style.setProperty("--whatsapp-offset", offset + "px");
      link.classList.toggle("whatsapp-float-constrained", top < upperLimit);
    }

    function schedulePlacement() {
      if (!frame) frame = window.requestAnimationFrame(place);
    }

    window.addEventListener("scroll", schedulePlacement, { passive: true });
    window.addEventListener("resize", schedulePlacement);
    const layout = new ResizeObserver(schedulePlacement);
    const content = new MutationObserver(schedulePlacement);
    regions.forEach(function (region) {
      layout.observe(region);
      content.observe(region, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    });
    schedulePlacement();
  }

  function mountHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;
    const page = document.body.dataset.page;
    const account = DC.getDemoAccount();
    const links = [
      ["index.html", "Inicio", "inicio"],
      ["productos.html", "Productos", "productos"],
      ["historia.html", "Nuestra historia", "historia"],
      ["seguimiento.html", "Seguimiento", "seguimiento"],
      ["contacto.html", "Contacto", "contacto"],
      ["carrito.html", "Carrito", "carrito"]
    ];
    let activePage = page;
    if (account) {
      links.push(["cuenta.html", "Mi cuenta", "cuenta", account.nombre]);
    } else {
      links.push(["cuenta.html?modo=acceso", "Iniciar sesión", "acceso"], ["cuenta.html?modo=registro", "Registrarse", "registro"]);
      if (page === "cuenta") activePage = new URLSearchParams(location.search).get("modo") === "registro" ? "registro" : "acceso";
    }
    const cartCount = ' <span class="count" data-cart-count>0</span>';
    host.innerHTML =
      '<a class="skip" href="#contenido">Saltar al contenido</a>' +
      '<header class="site-header">' +
        '<nav class="navbar navbar-expand-xl site-nav" aria-label="Principal">' +
          '<div class="container header-bar">' +
            '<a class="navbar-brand brand" href="' + pageUrl("index.html") + '">' +
              '<img src="' + assetUrl("assets/img/logo.jpg") + '" alt="Logotipo de Don Cuchuflí. El sabor de la tradición." height="80">' +
            "</a>" +
            '<div class="offcanvas offcanvas-end" tabindex="-1" id="menu-tienda" aria-labelledby="menu-tienda-titulo">' +
              '<div class="offcanvas-header">' +
                '<p class="offcanvas-title" id="menu-tienda-titulo">Don Cuchuflí</p>' +
                '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar menú"></button>' +
              "</div>" +
              '<div class="offcanvas-body">' +
                '<ul class="navbar-nav">' +
                  links.map(function (item) {
                    const current = item[2] === activePage || (activePage === "producto" && item[2] === "productos");
                    const cart = item[2] === "carrito";
                    const name = item[3] ? ' <span class="nav-account-name">' + escapeHtml(item[3]) + '</span>' : "";
                    return '<li class="nav-item"><a class="nav-link' + (cart ? ' cart-link' : '') + '" href="' + pageUrl(item[0]) + '"' +
                      (current ? ' aria-current="page"' : "") + ">" + item[1] + (cart ? cartCount : name) + "</a></li>";
                  }).join("") +
                "</ul>" +
              "</div>" +
            "</div>" +
            '<div class="header-actions d-xl-none">' +
              '<a class="cart-link" href="' + pageUrl("carrito.html") + '"' + (page === "carrito" ? ' aria-current="page"' : "") + '>Carrito' + cartCount + '</a>' +
              '<button type="button" class="navbar-toggler" data-bs-toggle="offcanvas" data-bs-target="#menu-tienda" aria-controls="menu-tienda" aria-label="Abrir menú">' +
                '<span class="navbar-toggler-icon"></span>' +
              "</button>" +
            "</div>" +
          "</div>" +
        "</nav>" +
      "</header>";

    const menu = host.querySelector("#menu-tienda");
    menu.addEventListener("click", function (event) {
      if (!event.target.closest("a") || !window.bootstrap) return;
      const panel = bootstrap.Offcanvas.getInstance(menu);
      if (panel) panel.hide();
    });
    const logo = host.querySelector(".brand img");
    logo.addEventListener("error", function () {
      const fallback = document.createElement("span");
      fallback.className = "brand-fallback";
      fallback.textContent = "Don Cuchuflí";
      logo.replaceWith(fallback);
    });
  }

  function mountFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container footer-grid">' +
          '<div>' +
            '<img class="footer-logo" src="' + assetUrl("assets/img/logo.jpg") + '" alt="" width="72" height="72">' +
            "<p class=\"slogan\">" + escapeHtml(DC.config.slogan) + "</p>" +
            "<p>" + escapeHtml(DC.config.categoryLine) + "</p>" +
          "</div>" +
          "<div><h2>Tienda</h2><a href=\"" + pageUrl("index.html") + "\">Inicio</a><a href=\"" + pageUrl("productos.html") + "\">Productos</a><a href=\"" + pageUrl("historia.html") + "\">Nuestra historia</a><a href=\"" + pageUrl("seguimiento.html") + "\">Seguimiento</a><a href=\"" + pageUrl("contacto.html") + "\">Contacto</a><a href=\"" + pageUrl("carrito.html") + "\">Carrito</a></div>" +
          "<div><h2>Contacto</h2><a href=\"" + DC.config.instagram + "\" target=\"_blank\" rel=\"noopener noreferrer\">Instagram " + escapeHtml(DC.config.instagramHandle) + "</a><a class=\"js-whatsapp\" href=\"" + DC.config.whatsappPublicLink + "\" target=\"_blank\" rel=\"noopener noreferrer\">WhatsApp</a><a href=\"" + DC.config.threads + "\" target=\"_blank\" rel=\"noopener noreferrer\">Threads</a></div>" +
        "</div>" +
        '<div class="container footer-base"><p>Don Cuchuflí · ' + escapeHtml(DC.config.slogan) + ' · <span data-year></span></p><p class="footer-quiet"><a href="' + pageUrl("proyecto.html") + '">Presentación académica</a><a href="' + pageUrl("admin/index.html") + '">Panel administrativo</a><button type="button" data-reset-demo>Restaurar demostración</button></p></div>' +
      "</footer>";
    const year = host.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
    const logo = host.querySelector(".footer-logo");
    if (logo) logo.addEventListener("error", function () { logo.remove(); });
  }

  function initHome() {
    const root = document.getElementById("destacados");
    if (!root) return;
    function draw() {
      const items = DC.getState().products.filter(function (item) { return item.featured; });
      root.innerHTML = items.length
        ? items.map(function (item) {
            return '<div class="col-12 col-sm-6 col-lg-3">' + renderProductCard(item, { compact: true }) + "</div>";
          }).join("")
        : '<p class="empty col-12">Por ahora no hay productos en esta selección.</p>';
    }
    draw();
    DC.subscribe(draw);
  }

  function initHomeReviews() {
    const section = document.getElementById("opiniones");
    if (!section) return;
    const reviews = DC.homeReviews.items.filter(function (review) {
      return Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5;
    });
    if (!reviews.length) return;

    section.querySelector("#aviso-opiniones").textContent = DC.homeReviews.notice;
    section.querySelector("#tarjetas-opiniones").innerHTML = reviews.map(function (review) {
      const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
      return '<div class="col"><article class="card opinion-card h-100">' +
        '<p class="opinion-stars"><span aria-hidden="true">' + stars + '</span>' +
          '<span class="sr-only">Valoración: ' + review.rating + ' de 5 estrellas</span></p>' +
        "<h3>" + escapeHtml(review.authorName) + "</h3>" +
        '<p class="opinion-comment">' + escapeHtml(review.comment) + "</p>" +
      "</article></div>";
    }).join("");
    section.hidden = false;
  }

  function initCatalog() {
    const grid = document.getElementById("catalogo");
    if (!grid) return;
    const filters = document.getElementById("filtros");
    const search = document.getElementById("buscar");
    const params = new URLSearchParams(location.search);
    let category = params.get("categoria") || "todos";
    if (params.get("q") && search) search.value = params.get("q");
    const cats = [{ id: "todos", name: "Todos" }].concat(DC.categories);
    filters.innerHTML = cats.map(function (item) {
      return '<button type="button" class="chip" data-cat="' + item.id + '" aria-pressed="' + (item.id === category ? "true" : "false") + '">' + escapeHtml(item.name) + "</button>";
    }).join("");

    function draw() {
      const query = (search.value || "").trim().toLowerCase();
      const list = DC.getState().products.filter(function (product) {
        const catOk = category === "todos" || product.category === category;
        const text = (product.name + " " + product.description + " " + product.format).toLowerCase();
        return catOk && (!query || text.indexOf(query) !== -1);
      });
      const carry = {
        categoria: category,
        q: (search.value || "").trim()
      };
      grid.innerHTML = list.length
        ? list.map(function (product) { return renderProductCard(product, { carry: carry }); }).join("")
        : '<p class="empty">Ningún producto coincide con la búsqueda.</p>';
      filters.querySelectorAll(".chip").forEach(function (button) {
        button.setAttribute("aria-pressed", button.dataset.cat === category ? "true" : "false");
      });
    }

    filters.addEventListener("click", function (event) {
      const button = event.target.closest("[data-cat]");
      if (!button) return;
      category = button.dataset.cat;
      draw();
    });
    search.addEventListener("input", draw);
    draw();
    DC.subscribe(draw);
  }

  function relatedProducts(product) {
    const others = DC.getState().products.filter(function (item) { return item.id !== product.id; });
    const same = others.filter(function (item) { return item.category === product.category; });
    const rest = others.filter(function (item) { return item.category !== product.category; });
    const picked = [];
    const seen = {};
    function take(list) {
      list.forEach(function (item) {
        if (picked.length >= 3 || seen[item.id]) return;
        seen[item.id] = true;
        picked.push(item);
      });
    }
    take(same);
    take(rest);
    return picked;
  }

  function remainingStock(product) {
    const line = DC.getState().cart.find(function (item) { return item.productId === product.id; });
    return Math.max(product.stock - (line ? line.qty : 0), 0);
  }

  function clampQty(input) {
    const min = Number(input.min) || 1;
    const max = Number(input.max);
    let value = Math.round(Number(input.value));
    if (!Number.isFinite(value)) value = min;
    if (value < min) value = min;
    if (Number.isFinite(max) && value > max) value = max;
    input.value = String(value);
    const wrap = input.closest(".qty-control");
    if (!wrap || input.disabled) return;
    const minus = wrap.querySelector("[data-qty-minus]");
    const plus = wrap.querySelector("[data-qty-plus]");
    if (minus) minus.disabled = value <= min;
    if (plus) plus.disabled = Number.isFinite(max) && value >= max;
  }

  function initProduct() {
    const root = document.getElementById("product-detail");
    if (!root) return;
    const relatedSection = document.getElementById("product-related");
    const id = new URLSearchParams(location.search).get("id");
    const carry = catalogCarry();
    const back = document.querySelector(".back-link a");
    if (back) back.href = catalogHref(carry);

    root.addEventListener("click", function (event) {
      const button = event.target.closest("[data-qty-minus], [data-qty-plus]");
      const input = root.querySelector("[data-qty]");
      if (!button || !input || input.disabled) return;
      input.value = String(Number(input.value) + (button.hasAttribute("data-qty-plus") ? 1 : -1));
      clampQty(input);
    });
    root.addEventListener("input", function (event) {
      if (event.target.matches("[data-qty]")) clampQty(event.target);
    });

    function draw() {
      const product = DC.getProduct(id);
      if (!product) {
        root.innerHTML = '<p class="empty">Ese producto no está en el catálogo.</p><p><a class="btn" href="' + catalogHref(carry) + '">Volver al catálogo</a></p>';
        relatedSection.hidden = true;
        return;
      }
      const stock = stockInfo(product);
      const remaining = remainingStock(product);
      const canAdd = product.available && remaining > 0;
      const maxQty = canAdd ? remaining : 1;
      const related = relatedProducts(product);
      const allSameCategory = related.every(function (item) { return item.category === product.category; });
      const relatedTitle = allSameCategory
        ? "También en " + DC.categoryName(product.category)
        : "También te puede gustar";
      root.innerHTML =
        '<article class="detail" data-product>' +
          '<div class="detail-media">' +
            '<img src="' + escapeHtml(assetUrl(product.image)) + '" alt="' + escapeHtml(product.name) + '">' +
          "</div>" +
          '<div class="detail-copy">' +
            '<p class="kicker">' + escapeHtml(DC.categoryName(product.category)) + "</p>" +
            "<h1>" + escapeHtml(product.name) + "</h1>" +
            '<p class="format">' + escapeHtml(product.format) + "</p>" +
            '<p class="lead">' + escapeHtml(publicCopy(product)) + "</p>" +
            '<div class="buy-box">' +
              '<div class="buy-meta">' +
                '<p class="price price-lg">' + DC.formatCLP(product.price) + "</p>" +
                '<p class="stock stock-' + stock.tone + '">' + escapeHtml(stock.text) + "</p>" +
              "</div>" +
              '<p class="price-note">Valor referencial de esta tienda. No es un precio oficial.</p>' +
              '<div class="qty-row">' +
                '<label for="cantidad">Cantidad</label>' +
                '<div class="qty-control">' +
                  '<button type="button" data-qty-minus aria-label="Disminuir cantidad"' + (canAdd ? "" : " disabled") + ">−</button>" +
                  '<input id="cantidad" data-qty type="number" inputmode="numeric" min="1" max="' + maxQty + '" value="1"' + (canAdd ? "" : " disabled") + ">" +
                  '<button type="button" data-qty-plus aria-label="Aumentar cantidad"' + (canAdd ? "" : " disabled") + ">+</button>" +
                "</div>" +
              "</div>" +
              '<div class="button-row">' +
                '<button type="button" class="btn" data-add="' + escapeHtml(product.id) + '"' + (canAdd ? "" : " disabled") + ">Agregar al carrito</button>" +
                '<a class="btn btn-ghost" href="' + catalogHref(carry) + '">Seguir mirando</a>' +
              "</div>" +
            "</div>" +
          "</div>" +
        "</article>";
      relatedSection.hidden = !related.length;
      if (related.length) {
        relatedSection.querySelector("h2").textContent = relatedTitle;
        relatedSection.querySelector(".product-grid").innerHTML = related.map(function (item) {
          return renderProductCard(item, { carry: carry });
        }).join("");
      }
      const qty = root.querySelector("[data-qty]");
      if (qty) clampQty(qty);
    }
    draw();
    DC.subscribe(draw);
  }

  function fieldError(form, name, message) {
    const input = form.elements[name];
    const error = form.querySelector('[data-error-for="' + name + '"]');
    if (!input || !error) return;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      error.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      error.textContent = "";
    }
  }

  function initContact() {
    const form = document.getElementById("form-contacto");
    const waForm = document.getElementById("form-whatsapp");
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const nombre = form.nombre.value.trim();
        const email = form.email.value.trim();
        const asunto = form.asunto ? form.asunto.value.trim() : "";
        const mensaje = form.mensaje.value.trim();
        let valid = true;
        fieldError(form, "nombre", "");
        fieldError(form, "email", "");
        fieldError(form, "asunto", "");
        fieldError(form, "mensaje", "");
        if (nombre.length < 2) { fieldError(form, "nombre", "Escribe tu nombre."); valid = false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fieldError(form, "email", "Revisa el correo."); valid = false; }
        if (form.asunto && asunto.length < 2) { fieldError(form, "asunto", "Escribe el asunto."); valid = false; }
        if (mensaje.length < 10) { fieldError(form, "mensaje", "Cuéntanos un poco más, al menos una frase."); valid = false; }
        const ok = document.getElementById("contacto-ok");
        if (!valid) {
          if (ok) ok.hidden = true;
          const first = form.querySelector("[aria-invalid='true']");
          if (first) first.focus();
          return;
        }
        form.reset();
        if (ok) {
          ok.hidden = false;
          ok.textContent = "Tu consulta quedó solo en esta pantalla. No se envió el mensaje.";
        }
        toast("El formulario es visual: el mensaje no salió de esta página.");
      });
    }
    document.querySelectorAll(".faq details").forEach(function (item) {
      const body = item.querySelector(".faq-body");
      if (!body) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      body.style.overflow = "hidden";
      if (!item.open) body.style.maxHeight = "0px";
      if (!reduce.matches) body.style.transition = "max-height 0.25s ease";
      item.addEventListener("toggle", function () {
        if (reduce.matches) {
          body.style.maxHeight = item.open ? "none" : "0px";
          return;
        }
        if (item.open) {
          body.style.maxHeight = body.scrollHeight + "px";
          return;
        }
        body.style.maxHeight = body.scrollHeight + "px";
        window.requestAnimationFrame(function () { body.style.maxHeight = "0px"; });
      });
      body.addEventListener("transitionend", function (event) {
        if (event.propertyName === "max-height" && item.open) body.style.maxHeight = "none";
      });
    });
    if (waForm) {
      const input = waForm.querySelector("input");
      const saved = DC.getState().settings.whatsappNumber;
      if (saved && input) input.value = DC.formatPhone(saved);
      waForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const result = DC.setWhatsapp(input.value);
        const error = waForm.querySelector("[data-error-for='whatsapp']");
        if (!result.ok) {
          if (error) error.textContent = result.error;
          toast(result.error, "error");
          return;
        }
        if (error) error.textContent = "";
        toast(result.cleared ? "Se volvió al enlace público de Instagram." : "Número guardado en este navegador.");
        refreshWhatsapp();
      });
    }
  }

  function bindReset() {
    document.addEventListener("click", function (event) {
      const button = event.target.closest("[data-reset-demo]");
      if (!button) return;
      const accepted = window.confirm("¿Restaurar los datos de demostración? Se borrarán el carro y los pedidos, cuentas y reseñas creados en este navegador.");
      if (!accepted) return;
      DC.reset();
      toast("Datos de demostración restaurados.");
      window.setTimeout(function () { location.reload(); }, 350);
    });
  }

  function init() {
    if (!inAdmin()) {
      mountHeader();
      mountFooter();
      updateCartBadge();
      initHome();
      initHomeReviews();
      initCatalog();
      initProduct();
      initContact();
      mountFloatingWhatsapp();
      refreshWhatsapp();
      DC.subscribe(function () {
        updateCartBadge();
        refreshWhatsapp();
      });
    }
    bindReset();
  }

  window.DC_UI = {
    escapeHtml: escapeHtml,
    assetUrl: assetUrl,
    pageUrl: pageUrl,
    formatDate: formatDate,
    toast: toast,
    stockInfo: stockInfo,
    renderProductCard: renderProductCard,
    updateCartBadge: updateCartBadge,
    refreshWhatsapp: refreshWhatsapp
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
