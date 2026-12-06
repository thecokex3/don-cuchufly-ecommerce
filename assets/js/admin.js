(function () {
  "use strict";

  function adminIcon(path) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
  }

  function shell() {
    const host = document.getElementById("admin-side");
    if (!host) return;
    host.classList.add("admin-side");
    const page = document.body.dataset.page;
    const links = [
      ["index.html", "Resumen", "admin-inicio", "M5 4.5h5.5v5.5H5zM13.5 4.5H19v5.5h-5.5zM5 14h5.5v5.5H5zM13.5 14H19v5.5h-5.5z"],
      ["pedidos.html", "Pedidos", "admin-pedidos", "M8 3.5h8v3H8zM7 6.5h10v14H7zM10 11h4M10 14.5h4"],
      ["inventario.html", "Inventario", "admin-inventario", "M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4"],
      ["productos.html", "Productos", "admin-productos", "M12 4l7 3.2v.1L12 10.5 5 7.3V7.2zM5 10.2V17l7 3.2V13.4zM19 10.2V17l-7 3.2V13.4z"],
      ["clientes.html", "Clientes", "admin-clientes", "M12 12a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM6 19.2c.7-2.4 2.8-3.7 6-3.7s5.3 1.3 6 3.7"]
    ];
    host.innerHTML =
      '<div class="admin-side-top">' +
        '<a class="admin-brand" href="index.html">' +
          '<img src="../assets/img/logo.jpg" alt="" width="48" height="48">' +
          "<span><strong>Don Cuchuflí</strong><small>Panel administrativo</small></span>" +
        "</a>" +
        '<button type="button" class="admin-menu-close" aria-label="Cerrar menú">' + adminIcon("M6 6l12 12M18 6L6 18") + "</button>" +
      "</div>" +
      '<nav class="admin-nav" aria-label="Administración">' +
        links.map(function (item) {
          return '<a href="' + item[0] + '"' + (item[2] === page ? ' aria-current="page"' : "") + ">" + adminIcon(item[3]) + "<span>" + item[1] + "</span></a>";
        }).join("") +
      "</nav>" +
      '<div class="admin-side-links">' +
        '<a href="../index.html">' + adminIcon("M4 10.5 12 4l8 6.5V20H4zM9 20v-6h6v6") + "<span>Ver la tienda</span></a>" +
        '<button type="button" class="admin-reset" data-reset-demo>' + adminIcon("M20 12a8 8 0 1 1-2.2-5.5M20 4v5h-5") + "<span>Restaurar datos de demostración</span></button>" +
      "</div>";
    const logo = host.querySelector("img");
    logo.addEventListener("error", function () { logo.remove(); });
    const main = document.querySelector(".admin-main");
    if (main && !document.querySelector(".admin-menu-toggle")) {
      main.insertAdjacentHTML("afterbegin",
        '<button type="button" class="admin-menu-toggle" aria-expanded="false" aria-controls="admin-side">' +
          adminIcon("M4 7h16M4 12h16M4 17h16") + "<span>Menú</span></button>");
    }
    if (!document.querySelector(".admin-backdrop")) {
      host.insertAdjacentHTML("afterend", '<button type="button" class="admin-backdrop" aria-label="Cerrar menú"></button>');
    }
    bindAdminNav();
  }

  function bindAdminNav() {
    const side = document.getElementById("admin-side");
    const toggle = document.querySelector(".admin-menu-toggle");
    const close = side.querySelector(".admin-menu-close");
    const backdrop = document.querySelector(".admin-backdrop");
    function setOpen(open) {
      document.body.classList.toggle("admin-nav-open", open);
      if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && close) close.focus();
      else if (!open && toggle && document.activeElement === close) toggle.focus();
    }
    if (toggle) toggle.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("admin-nav-open"));
    });
    if (close) close.addEventListener("click", function () { setOpen(false); });
    if (backdrop) backdrop.addEventListener("click", function () { setOpen(false); });
    side.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
  }

  function money(orderList) {
    return orderList.filter(function (order) { return order.status !== "anulado"; })
      .reduce(function (sum, order) { return sum + order.total; }, 0);
  }

  function bars(rows) {
    const max = Math.max.apply(null, rows.map(function (row) { return row.value; }).concat([1]));
    return '<div class="bars">' + rows.map(function (row) {
      const width = Math.round((row.value / max) * 100);
      const tone = row.id ? " bar-" + row.id : "";
      return '<div class="bar-row' + tone + '"><span title="' + DC_UI.escapeHtml(row.label) + '">' + DC_UI.escapeHtml(row.label) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + width + '%"></div></div><b>' + row.value + "</b></div>";
    }).join("") + "</div>";
  }

  function statCard(iconPath, label, value, detail, extraClass) {
    return '<article class="stat' + (extraClass || "") + '">' +
      '<span class="stat-icon" aria-hidden="true">' + adminIcon(iconPath) + "</span>" +
      '<span class="stat-label">' + label + "</span>" +
      "<b>" + value + "</b>" +
      "<small>" + detail + "</small></article>";
  }

  function renderDashboard() {
    const root = document.getElementById("dashboard");
    if (!root) return;
    const state = DC.getState();
    const pending = state.orders.filter(function (order) {
      return order.status !== "entregado" && order.status !== "anulado";
    });
    const available = state.products.filter(function (product) { return product.available && product.stock > 0; });
    const low = state.products.filter(function (product) { return product.available && product.stock <= product.lowStock; });
    const byStatus = DC.statuses.concat([{ id: "anulado", label: "Anulado" }]).map(function (status) {
      return {
        id: status.id,
        label: status.label,
        value: state.orders.filter(function (order) { return order.status === status.id; }).length
      };
    });
    const sold = {};
    state.orders.forEach(function (order) {
      if (order.status === "anulado") return;
      order.items.forEach(function (item) {
        sold[item.name] = (sold[item.name] || 0) + item.qty;
      });
    });
    const soldRows = Object.keys(sold).map(function (name) { return { label: name, value: sold[name] }; })
      .sort(function (a, b) { return b.value - a.value; });
    const recent = state.orders.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 5);

    root.innerHTML =
      '<div class="stats">' +
        statCard("M4 19V5M4 19h16M8 15l3.2-4 2.8 2.2L18 8", "Ventas simuladas", DC.formatCLP(money(state.orders)), "Suma de pedidos no anulados") +
        statCard("M8 3.5h8v3H8zM7 6.5h10v14H7zM10 11h4M10 14.5h4", "Pedidos por cerrar", String(pending.length), "Distintos de entregado o anulado") +
        statCard("M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4", "Productos con stock", String(available.length), "De " + state.products.length + " en el catálogo demo") +
        statCard("M12 9v4M12 16h.01M10.3 4.8l-7 12.2a1.6 1.6 0 0 0 1.4 2.5h14.6a1.6 1.6 0 0 0 1.4-2.5l-7-12.2a1.6 1.6 0 0 0-2.8 0z", "Alertas de stock bajo", String(low.length), low.length ? low.map(function (item) { return DC_UI.escapeHtml(item.name); }).join(", ") : "Sin alertas", low.length ? " stat-warn" : "") +
      "</div>" +
      '<div class="dash-charts">' +
        '<section class="panel dash-card"><h2>Pedidos por estado</h2>' + bars(byStatus) + "</section>" +
        '<section class="panel dash-card"><h2>Unidades vendidas</h2>' + (soldRows.length ? bars(soldRows) : "<p>Todavía no hay ventas.</p>") + "</section>" +
      "</div>" +
      '<section class="panel dash-card"><h2>Últimos pedidos</h2>' + orderTable(recent, { badges: true }) + "</section>";
  }

  function orderTable(orders, options) {
    if (!orders.length) return "<p>No hay pedidos.</p>";
    const badges = !!(options && options.badges);
    return '<div class="table-wrap"><table class="data' + (badges ? " dashboard-table" : "") + '"><thead><tr><th>Código</th><th>Cliente</th><th>Estado</th><th>Total</th><th>Fecha</th></tr></thead><tbody>' +
      orders.map(function (order) {
        const person = order.customer.nombre + " " + order.customer.apellido;
        const statusName = DC_UI.escapeHtml(DC.statusLabel(order.status));
        const statusCell = badges
          ? '<span class="status-pill status-' + DC_UI.escapeHtml(order.status) + '">' + statusName + "</span>"
          : statusName;
        return "<tr><td><a href=\"pedidos.html?codigo=" + encodeURIComponent(order.code) + "\">" + DC_UI.escapeHtml(order.code) + "</a></td><td>" + DC_UI.escapeHtml(person) + "</td><td>" + statusCell + "</td><td>" + DC.formatCLP(order.total) + "</td><td>" + DC_UI.escapeHtml(DC_UI.formatDate(order.createdAt)) + "</td></tr>";
      }).join("") +
      "</tbody></table></div>";
  }

  let orderNotice = "";

  function orderFacts(pairs) {
    return pairs.filter(function (pair) { return pair[1]; }).map(function (pair) {
      return "<div><dt>" + pair[0] + "</dt><dd>" + DC_UI.escapeHtml(pair[1]) + "</dd></div>";
    }).join("");
  }

  function renderOrders() {
    const list = document.getElementById("lista-pedidos");
    const detail = document.getElementById("pedido-detalle");
    if (!list || !detail) return;
    const state = DC.getState();
    const count = document.getElementById("pedidos-count");
    if (count) count.textContent = state.orders.length + (state.orders.length === 1 ? " pedido" : " pedidos");
    const query = (document.getElementById("buscar-pedido").value || "").trim().toLowerCase();
    const status = document.getElementById("filtro-estado").value;
    const orders = state.orders.slice().sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }).filter(function (order) {
      const person = (order.customer.nombre + " " + order.customer.apellido + " " + order.customer.email).toLowerCase();
      const textOk = !query || order.code.toLowerCase().indexOf(query) !== -1 || person.indexOf(query) !== -1;
      const statusOk = status === "todos" || order.status === status;
      return textOk && statusOk;
    });
    const openCode = detail.dataset.code || "";
    if (!orders.length) {
      const filtering = !!(query || status !== "todos");
      list.innerHTML = filtering
        ? '<div class="order-none"><p>Ningún pedido coincide con la búsqueda.</p><button type="button" class="btn btn-ghost" data-clear-filters>Limpiar filtros</button></div>'
        : '<p class="empty">No hay pedidos.</p>';
    } else {
      list.innerHTML = '<div class="table-wrap"><table class="data orders-table"><thead><tr><th>Código</th><th>Cliente</th><th>Estado</th><th>Total</th><th>Detalle</th></tr></thead><tbody>' +
        orders.map(function (order) {
          const selected = order.code === openCode;
          return '<tr' + (selected ? ' class="is-selected"' : "") + ">" +
            "<td><strong>" + DC_UI.escapeHtml(order.code) + "</strong></td>" +
            "<td>" + DC_UI.escapeHtml(order.customer.nombre + " " + order.customer.apellido) + "<br><small>" + DC_UI.escapeHtml(order.customer.email) + "</small></td>" +
            '<td><span class="status-pill status-' + DC_UI.escapeHtml(order.status) + '">' + DC_UI.escapeHtml(DC.statusLabel(order.status)) + "</span></td>" +
            "<td>" + DC.formatCLP(order.total) + "</td>" +
            '<td><button type="button" class="btn btn-small" data-open-order="' + DC_UI.escapeHtml(order.code) + '"' + (selected ? ' aria-current="true"' : "") + ">Ver detalle</button></td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    const open = openCode ? DC.getOrder(openCode) : null;
    detail.classList.toggle("is-empty", !open);
    if (!open) {
      detail.innerHTML =
        '<div class="order-empty">' +
          '<span class="order-empty-icon">' + adminIcon("M3.5 8.2 12 4l8.5 4.2-8.5 4.2zM3.5 8.2V16L12 20.2 20.5 16V8.2M12 12.4V20") + "</span>" +
          "<h2>Selecciona un pedido</h2>" +
          "<p>Elige un pedido de la lista para consultar sus detalles y actualizar su estado.</p>" +
        "</div>";
      return;
    }
    const customer = open.customer || {};
    const place = [customer.comuna, customer.region].filter(Boolean).join(", ");
    const deliveryRows = [["Tipo de entrega", DC.deliveryLabel(open.deliveryMethod)]];
    if (open.deliveryMethod === "retiro") {
      if (customer.direccion) deliveryRows.push(["Retiro", customer.direccion]);
      if (place) deliveryRows.push(["Comuna", place]);
    } else {
      if (customer.direccion) deliveryRows.push(["Dirección", customer.direccion]);
      if (place) deliveryRows.push(["Comuna", place]);
    }
    deliveryRows.push(["Pago", DC.paymentLabel(open.paymentMethod)]);
    const options = DC.statuses.concat([{ id: "anulado", label: "Anulado" }]).map(function (item) {
      return '<option value="' + item.id + '"' + (item.id === open.status ? " selected" : "") + ">" + item.label + "</option>";
    }).join("");
    const history = (open.statusHistory || []).slice().sort(function (a, b) {
      return new Date(a.date) - new Date(b.date);
    });
    detail.innerHTML =
      '<a class="order-back" href="#lista-pedidos">Volver al listado</a>' +
      '<header class="order-head">' +
        "<div><p class=\"order-kicker\">Pedido</p><h2 class=\"order-code\">" + DC_UI.escapeHtml(open.code) + "</h2>" +
        (open.createdAt ? "<p class=\"order-meta\">Creado el " + DC_UI.escapeHtml(DC_UI.formatDate(open.createdAt)) + "</p>" : "") +
        "</div>" +
        '<span class="status-pill status-' + DC_UI.escapeHtml(open.status) + '">' + DC_UI.escapeHtml(DC.statusLabel(open.status)) + "</span>" +
      "</header>" +
      '<section class="order-block"><h3>Cliente</h3><dl class="order-facts">' +
        orderFacts([
          ["Nombre", (customer.nombre || "") + " " + (customer.apellido || "")],
          ["Correo electrónico", customer.email || ""],
          ["Teléfono", customer.telefono ? DC.formatPhone(customer.telefono) : ""]
        ]) +
      "</dl></section>" +
      '<section class="order-block"><h3>Entrega</h3><dl class="order-facts">' + orderFacts(deliveryRows) + "</dl></section>" +
      '<section class="order-block"><h3>Productos</h3><div class="order-items">' +
        open.items.map(function (item) {
          const photo = item.image
            ? '<img src="' + DC_UI.escapeHtml(DC_UI.assetUrl(item.image)) + '" alt="" width="56" height="56">'
            : "";
          return '<article class="order-item' + (photo ? "" : " no-photo") + '">' + photo +
            "<div><strong>" + DC_UI.escapeHtml(item.name) + "</strong>" +
            (item.format ? "<small>" + DC_UI.escapeHtml(item.format) + "</small>" : "") +
            "<small>" + item.qty + (item.qty === 1 ? " unidad" : " unidades") + "</small></div>" +
            "<b>" + DC.formatCLP(item.price * item.qty) + "</b></article>";
        }).join("") +
      "</div></section>" +
      '<section class="order-block"><h3>Resumen</h3><div class="order-money">' +
        "<div><span>Subtotal</span><b>" + DC.formatCLP(open.subtotal) + "</b></div>" +
        "<div><span>Despacho</span><b>" + DC.formatCLP(open.deliveryCost) + "</b></div>" +
        '<div class="is-total"><span>Total</span><b>' + DC.formatCLP(open.total) + "</b></div>" +
      "</div></section>" +
      (open.comment ? '<section class="order-block"><h3>Comentario</h3><p>' + DC_UI.escapeHtml(open.comment) + "</p></section>" : "") +
      '<section class="order-block order-update"><h3>Actualizar estado</h3>' +
        "<p>Estado actual: " + '<span class="status-pill status-' + DC_UI.escapeHtml(open.status) + '">' + DC_UI.escapeHtml(DC.statusLabel(open.status)) + "</span></p>" +
        '<label>Nuevo estado <select id="estado-pedido">' + options + "</select></label>" +
        '<button type="button" class="btn" id="guardar-estado">Guardar estado</button>' +
        (orderNotice === open.code ? '<p class="order-saved" role="status">Estado guardado. El seguimiento de este código usa el mismo estado.</p>' : "") +
      "</section>" +
      '<section class="order-block"><h3>Historial</h3><ol class="order-timeline">' +
        history.map(function (item, index) {
          const last = index === history.length - 1;
          const cancelled = last && item.status === "anulado";
          const cls = cancelled ? "is-cancelled" : last ? "is-current" : "is-done";
          return '<li class="' + cls + '"><span class="status-pill status-' + DC_UI.escapeHtml(item.status) + '">' + DC_UI.escapeHtml(DC.statusLabel(item.status)) + "</span>" +
            (item.date ? "<time>" + DC_UI.escapeHtml(DC_UI.formatDate(item.date)) + "</time>" : "") + "</li>";
        }).join("") +
      "</ol></section>";
    detail.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        const row = img.closest(".order-item");
        img.remove();
        if (row) row.classList.add("no-photo");
      });
    });
  }

  let inventoryNotice = "";
  let inventoryNoticeText = "";

  function stockState(product) {
    if (product.stock <= 0) return { id: "agotado", label: "Agotado" };
    if (product.stock <= product.lowStock) return { id: "bajo", label: "Stock bajo" };
    return { id: "disponible", label: "Disponible" };
  }

  function movementLabel(type) {
    if (type === "ingreso") return "Ingreso";
    if (type === "venta") return "Venta";
    if (type === "ajuste") return "Ajuste";
    if (type === "anulacion") return "Anulación";
    return type || "";
  }

  function renderInventory() {
    const stats = document.getElementById("inventario-stats");
    const table = document.getElementById("inventario-tabla");
    const detail = document.getElementById("inventario-detalle");
    const movesRoot = document.getElementById("inventario-movimientos");
    if (!stats || !table || !detail || !movesRoot) return;
    const state = DC.getState();
    const levels = state.products.map(function (product) {
      return { product: product, state: stockState(product) };
    });
    const total = levels.length;
    const available = levels.filter(function (item) { return item.state.id === "disponible"; }).length;
    const low = levels.filter(function (item) { return item.state.id === "bajo"; }).length;
    const gone = levels.filter(function (item) { return item.state.id === "agotado"; }).length;
    stats.innerHTML = '<div class="stats">' +
      statCard("M4 7h7v7H4zM13 7h7v7h-7zM4 16h7v4H4zM13 16h7v4h-7z", "Total de productos", String(total), "En el catálogo de la simulación") +
      statCard("M5 12.5l4 4L19 7.5", "Productos con stock disponible", String(available), "Sobre el umbral de stock bajo") +
      statCard("M12 9v4M12 16h.01M10.3 4.8l-7 12.2a1.6 1.6 0 0 0 1.4 2.5h14.6a1.6 1.6 0 0 0 1.4-2.5l-7-12.2a1.6 1.6 0 0 0-2.8 0z", "Productos con stock bajo", String(low), "Mayor que cero y hasta el umbral", low ? " stat-warn" : "") +
      statCard("M8 8l8 8M16 8l-8 8", "Productos agotados", String(gone), "Stock en cero", gone ? " stat-out" : "") +
      "</div>";

    const query = (document.getElementById("buscar-stock").value || "").trim().toLowerCase();
    const status = document.getElementById("filtro-stock").value;
    const visible = levels.filter(function (item) {
      const nameOk = !query || item.product.name.toLowerCase().indexOf(query) !== -1;
      const statusOk = status === "todos" || item.state.id === status;
      return nameOk && statusOk;
    });
    const selectedId = detail.dataset.product || "";
    if (!visible.length) {
      const filtering = !!(query || status !== "todos");
      table.innerHTML = filtering
        ? '<div class="order-none"><p>Ningún producto coincide con la búsqueda.</p><button type="button" class="btn btn-ghost" data-clear-stock>Limpiar filtros</button></div>'
        : '<p class="empty">No hay productos.</p>';
    } else {
      table.innerHTML = '<div class="table-wrap"><table class="data inv-table"><thead><tr><th>Producto</th><th>Stock actual</th><th>Umbral mínimo</th><th>Estado</th><th>Acción</th></tr></thead><tbody>' +
        visible.map(function (item) {
          const product = item.product;
          const selected = product.id === selectedId;
          const rowClass = [item.state.id === "bajo" ? "is-low" : "", item.state.id === "agotado" ? "is-out" : "", selected ? "is-selected" : ""].filter(Boolean).join(" ");
          const photo = product.image
            ? '<img src="' + DC_UI.escapeHtml(DC_UI.assetUrl(product.image)) + '" alt="" width="42" height="42">'
            : "";
          return "<tr" + (rowClass ? ' class="' + rowClass + '"' : "") + ">" +
            '<td><div class="inv-product">' + photo + "<span><strong>" + DC_UI.escapeHtml(product.name) + "</strong><small>" + DC_UI.escapeHtml(product.format || "") + "</small></span></div></td>" +
            "<td>" + product.stock + "</td>" +
            "<td>" + product.lowStock + "</td>" +
            '<td><span class="stock-pill stock-' + item.state.id + '">' + item.state.label + "</span></td>" +
            '<td><button type="button" class="btn btn-small" data-adjust="' + DC_UI.escapeHtml(product.id) + '"' + (selected ? ' aria-current="true"' : "") + ">Ajustar stock</button></td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    const draftEl = document.getElementById("ajuste-stock");
    const reasonEl = document.getElementById("ajuste-motivo");
    const keepDraft = draftEl && draftEl.dataset.for === selectedId;
    const product = selectedId ? DC.getProduct(selectedId) : null;
    detail.classList.toggle("is-empty", !product);
    if (!product) {
      detail.innerHTML =
        '<div class="order-empty">' +
          '<span class="order-empty-icon">' + adminIcon("M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4") + "</span>" +
          "<h2>Selecciona un producto</h2>" +
          "<p>Elige un producto de la lista para revisar su stock y registrar un ajuste.</p>" +
        "</div>";
    } else {
      const level = stockState(product);
      const photo = product.image
        ? '<img src="' + DC_UI.escapeHtml(DC_UI.assetUrl(product.image)) + '" alt="" width="64" height="64">'
        : "";
      const stockValue = keepDraft ? draftEl.value : String(product.stock);
      const reasonValue = keepDraft && reasonEl ? reasonEl.value : "Ajuste manual de demostración";
      detail.innerHTML =
        '<a class="order-back" href="#inventario-tabla">Volver al listado</a>' +
        '<header class="order-head inv-head">' + photo +
          "<div><p class=\"order-kicker\">Producto</p><h2 class=\"order-code\">" + DC_UI.escapeHtml(product.name) + "</h2>" +
          (product.format ? "<p class=\"order-meta\">" + DC_UI.escapeHtml(product.format) + "</p>" : "") +
          "</div>" +
          '<span class="stock-pill stock-' + level.id + '">' + level.label + "</span>" +
        "</header>" +
        '<dl class="order-facts">' +
          orderFacts([["Stock actual", String(product.stock)], ["Umbral de stock bajo", String(product.lowStock)]]) +
        "</dl>" +
        '<form id="form-ajuste" class="order-block order-update">' +
          "<h3>Ajustar stock</h3>" +
          '<label>Nuevo stock <input id="ajuste-stock" data-for="' + DC_UI.escapeHtml(product.id) + '" inputmode="numeric" value="' + DC_UI.escapeHtml(stockValue) + '"></label>' +
          '<label>Motivo <input id="ajuste-motivo" value="' + DC_UI.escapeHtml(reasonValue) + '"></label>' +
          '<span data-error-for="ajuste"></span>' +
          '<button class="btn" type="submit" id="guardar-ajuste">Guardar ajuste</button>' +
          (inventoryNotice === product.id ? '<p class="order-saved" role="status">' + DC_UI.escapeHtml(inventoryNoticeText) + "</p>" : "") +
        "</form>";
    }
    detail.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () { img.remove(); });
    });

    const productSelect = document.getElementById("filtro-mov-producto");
    const typeSelect = document.getElementById("filtro-mov-tipo");
    const chosenProduct = productSelect.value;
    const names = {};
    state.products.forEach(function (item) { names[item.id] = item.name; });
    state.movements.forEach(function (move) {
      if (move.productId && !names[move.productId]) names[move.productId] = move.productName;
    });
    const options = Object.keys(names).map(function (id) { return { id: id, name: names[id] }; })
      .sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
    productSelect.innerHTML = '<option value="todos">Todos</option>' + options.map(function (item) {
      return '<option value="' + DC_UI.escapeHtml(item.id) + '">' + DC_UI.escapeHtml(item.name) + "</option>";
    }).join("");
    if (options.some(function (item) { return item.id === chosenProduct; })) productSelect.value = chosenProduct;
    let moves = state.movements.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    if (productSelect.value !== "todos") moves = moves.filter(function (move) { return move.productId === productSelect.value; });
    if (typeSelect.value !== "todos") moves = moves.filter(function (move) { return move.type === typeSelect.value; });
    movesRoot.innerHTML = moves.length
      ? '<div class="table-wrap"><table class="data inv-moves"><thead><tr><th>Fecha</th><th>Producto</th><th>Tipo de movimiento</th><th>Cantidad</th><th>Stock resultante</th><th>Motivo</th></tr></thead><tbody>' +
        moves.map(function (move) {
          const sign = move.delta > 0 ? "+" + move.delta : String(move.delta);
          const kind = move.type || "";
          return "<tr><td>" + DC_UI.escapeHtml(DC_UI.formatDate(move.date)) + "</td><td>" + DC_UI.escapeHtml(move.productName) + "</td><td><span class=\"move-pill move-" + DC_UI.escapeHtml(kind) + "\">" + DC_UI.escapeHtml(movementLabel(kind)) + "</span></td><td class=\"" + (move.delta < 0 ? "move-down" : "move-up") + "\">" + sign + "</td><td>" + move.stockAfter + "</td><td>" + DC_UI.escapeHtml(move.reason) + "</td></tr>";
        }).join("") + "</tbody></table></div>"
      : '<p class="empty">Ningún movimiento coincide con el filtro.</p>';
  }

  function cleanProductName(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
  }

  function productImageValue(custom, selected) {
    const raw = String(custom || "").trim();
    const value = raw || String(selected || "").trim();
    if (!value) return { ok: false, error: "Elige una imagen." };
    if (/[\u0000-\u001f\u007f]/.test(value) || /^(javascript|vbscript|data):/i.test(value)) {
      return { ok: false, error: "La ruta de la imagen no es válida." };
    }
    if (value.indexOf("\\") !== -1 || value.indexOf("..") !== -1 || value.indexOf("//") === 0) {
      return { ok: false, error: "La ruta de la imagen no es válida." };
    }
    if (/^https?:\/\//i.test(value) || /^[a-z0-9_./-]+$/i.test(value)) return { ok: true, src: value };
    return { ok: false, error: "La ruta de la imagen no es válida." };
  }

  function clearProductErrors(form) {
    form.querySelectorAll("[data-error-for]").forEach(function (node) { node.textContent = ""; });
    form.querySelectorAll("[aria-invalid]").forEach(function (node) { node.removeAttribute("aria-invalid"); });
  }

  function showProductError(form, name, message) {
    const node = form.querySelector("[data-error-for='" + name + "']");
    let field = form.elements[name];
    if (name === "imagen" && String(form.imagenUrl.value || "").trim()) field = form.imagenUrl;
    if (node) node.textContent = message;
    if (field && field.setAttribute) field.setAttribute("aria-invalid", "true");
  }

  function updateProductPreview() {
    const form = document.getElementById("form-producto");
    const preview = document.getElementById("producto-preview");
    if (!form || !preview) return;
    const custom = form.imagenUrl.value.trim();
    const chosen = custom || form.imagen.value;
    preview.dataset.fallback = "";
    preview.src = DC_UI.assetUrl(chosen || "assets/img/placeholder.svg");
  }

  function fillProductForm(product) {
    const form = document.getElementById("form-producto");
    clearProductErrors(form);
    form.elements.id.value = product ? product.id : "";
    form.nombre.value = product ? product.name : "";
    form.descripcion.value = product ? product.description : "";
    form.precio.value = product ? product.price : "";
    form.formato.value = product ? product.format : "";
    form.stock.value = product ? product.stock : 0;
    form.umbral.value = product ? product.lowStock : 8;
    form.categoria.value = product ? product.category : DC.categories[0].id;
    form.disponible.checked = product ? product.available : true;
    form.destacado.checked = product ? product.featured : false;
    const known = DC.provisionalImages.some(function (item) { return item.src === (product && product.image); });
    form.imagen.value = known ? product.image : DC.provisionalImages[0].src;
    form.imagenUrl.value = product && !known ? product.image : "";
    document.getElementById("dlg-titulo").textContent = product ? "Editar producto" : "Crear producto";
    const body = form.querySelector(".product-dialog-body");
    if (body) body.scrollTop = 0;
    updateProductPreview();
  }

  function productFieldErrors(form) {
    const errors = {};
    const name = cleanProductName(form.nombre.value);
    const description = String(form.descripcion.value || "").trim();
    const price = String(form.precio.value || "").trim();
    const stock = String(form.stock.value || "").trim();
    const lowStock = String(form.umbral.value || "").trim();
    const category = form.categoria.value;
    const image = productImageValue(form.imagenUrl.value, form.imagen.value);
    if (!name) errors.nombre = "Ingresa el nombre del producto.";
    else if (name.length < 3) errors.nombre = "El nombre es muy corto.";
    if (description.length < 10) errors.descripcion = "Agrega una descripción breve.";
    if (!DC.categories.some(function (item) { return item.id === category; })) errors.categoria = "Elige una categoría.";
    if (!/^\d+$/.test(price) || Number(price) <= 0) errors.precio = "Ingresa un precio válido en pesos.";
    if (!/^\d+$/.test(stock)) errors.stock = "Ingresa un stock entero, cero o mayor.";
    if (!/^\d+$/.test(lowStock)) errors.umbral = "Ingresa un umbral entero, cero o mayor.";
    if (!image.ok) errors.imagen = image.error;
    return { errors: errors, image: image.ok ? image.src : "" };
  }

  function renderProducts() {
    const root = document.getElementById("productos-app");
    const stats = document.getElementById("productos-stats");
    const totalNode = document.getElementById("productos-total");
    if (!root || !stats) return;
    const products = DC.getState().products;
    const visibleCount = products.filter(function (product) { return product.available; }).length;
    const hiddenCount = products.length - visibleCount;
    const gone = products.filter(function (product) { return product.stock <= 0; }).length;
    if (totalNode) totalNode.textContent = String(products.length);
    stats.innerHTML = '<div class="stats">' +
      statCard("M4 7h7v7H4zM13 7h7v7h-7zM4 16h7v4H4zM13 16h7v4h-7z", "Total de productos", String(products.length), "En el catálogo de la simulación") +
      statCard("M5 12.5l4 4L19 7.5", "Productos visibles", String(visibleCount), "Se pueden agregar al carro") +
      statCard("M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 4l16 16", "Productos ocultos", String(hiddenCount), "Marcados como no disponibles") +
      statCard("M8 8l8 8M16 8l-8 8", "Productos agotados", String(gone), "Stock en cero", gone ? " stat-out" : "") +
      "</div>";

    const query = (document.getElementById("buscar-producto").value || "").trim().toLowerCase();
    const category = document.getElementById("filtro-categoria").value;
    const visibility = document.getElementById("filtro-visibilidad").value;
    const visible = products.filter(function (product) {
      const nameOk = !query || product.name.toLowerCase().indexOf(query) !== -1;
      const categoryOk = category === "todos" || product.category === category;
      const visibilityOk = visibility === "todos" || (visibility === "visible" ? product.available : !product.available);
      return nameOk && categoryOk && visibilityOk;
    });
    if (!visible.length) {
      root.innerHTML = '<div class="order-none"><p>Ningún producto coincide con los filtros.</p><button type="button" class="btn btn-ghost" data-clear-products>Limpiar filtros</button></div>';
      return;
    }
    root.innerHTML = '<div class="table-wrap"><table class="data prod-table"><thead><tr><th>Producto</th><th>Precio</th><th>Stock</th><th>Visibilidad</th><th>Acciones</th></tr></thead><tbody>' +
      visible.map(function (product) {
        const low = product.stock > 0 && product.stock <= product.lowStock;
        const out = product.stock <= 0;
        const note = low ? '<small>Stock bajo</small>' : (out ? '<small class="is-out">Agotado</small>' : "");
        const photo = product.image
          ? '<img src="' + DC_UI.escapeHtml(DC_UI.assetUrl(product.image)) + '" alt="" width="42" height="42">'
          : "";
        return '<tr' + (low ? ' class="is-low"' : "") + ">" +
          '<td><div class="inv-product">' + photo + "<span><strong>" + DC_UI.escapeHtml(product.name) + "</strong><small>" + DC_UI.escapeHtml(DC.categoryName(product.category)) + "</small></span></div></td>" +
          "<td>" + DC.formatCLP(product.price) + "</td>" +
          '<td class="prod-stock">' + product.stock + note + "</td>" +
          '<td><span class="vis-pill ' + (product.available ? "vis-on" : "vis-off") + '">' + (product.available ? "Visible" : "Oculto") + "</span></td>" +
          '<td class="actions"><button type="button" class="btn btn-small" data-edit="' + DC_UI.escapeHtml(product.id) + '">Editar</button><button type="button" class="btn btn-small btn-danger" data-delete="' + DC_UI.escapeHtml(product.id) + '">Eliminar</button></td></tr>';
      }).join("") + "</tbody></table></div>";
    root.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        if (img.dataset.fallback === "1") return;
        img.dataset.fallback = "1";
        img.src = DC_UI.assetUrl("assets/img/placeholder.svg");
      });
    });
  }

  function customerOrders(state, customer) {
    return state.orders.filter(function (order) {
      return order.customerId === customer.id || order.customer.email === customer.email;
    }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  function renderCustomers() {
    const stats = document.getElementById("clientes-stats");
    const table = document.getElementById("clientes-tabla");
    const detail = document.getElementById("cliente-detalle");
    const totalNode = document.getElementById("clientes-total");
    if (!stats || !table || !detail) return;
    const state = DC.getState();
    const buyers = state.customers.filter(function (customer) { return customerOrders(state, customer).length > 0; }).length;
    if (totalNode) totalNode.textContent = String(state.customers.length);
    stats.innerHTML = '<div class="stats">' +
      statCard("M12 12a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM6 19.2c.7-2.4 2.8-3.7 6-3.7s5.3 1.3 6 3.7", "Total de clientes", String(state.customers.length), "Registrados en esta simulación") +
      statCard("M5 12.5l4 4L19 7.5", "Clientes con compras", String(buyers), "Con al menos un pedido") +
      statCard("M8 3.5h8v3H8zM7 6.5h10v14H7zM10 11h4M10 14.5h4", "Total de pedidos", String(state.orders.length), "Pedidos de la simulación") +
      statCard("M4 19V5M4 19h16M8 15l3.2-4 2.8 2.2L18 8", "Ventas acumuladas", DC.formatCLP(money(state.orders)), "Suma de pedidos no anulados") +
      "</div>";

    const comunaSelect = document.getElementById("filtro-comuna");
    const chosenComuna = comunaSelect.value;
    const comunas = [];
    state.customers.forEach(function (customer) {
      if (customer.comuna && comunas.indexOf(customer.comuna) === -1) comunas.push(customer.comuna);
    });
    comunas.sort(function (a, b) { return a.localeCompare(b, "es"); });
    comunaSelect.innerHTML = '<option value="todas">Todas</option>' + comunas.map(function (comuna) {
      return '<option value="' + DC_UI.escapeHtml(comuna) + '">' + DC_UI.escapeHtml(comuna) + "</option>";
    }).join("");
    if (comunas.indexOf(chosenComuna) !== -1) comunaSelect.value = chosenComuna;

    const query = (document.getElementById("buscar-cliente").value || "").trim().toLowerCase();
    const comuna = comunaSelect.value;
    const history = document.getElementById("filtro-historial").value;
    const visible = state.customers.filter(function (customer) {
      const text = (customer.nombre + " " + customer.apellido + " " + customer.email).toLowerCase();
      const textOk = !query || text.indexOf(query) !== -1;
      const comunaOk = comuna === "todas" || customer.comuna === comuna;
      const count = customerOrders(state, customer).length;
      const historyOk = history === "todos" || (history === "compras" ? count > 0 : count === 0);
      return textOk && comunaOk && historyOk;
    });
    const selectedId = detail.dataset.customer || "";
    if (!visible.length) {
      const filtering = !!(query || comuna !== "todas" || history !== "todos");
      table.innerHTML = filtering
        ? '<div class="order-none"><p>Ningún cliente coincide con los filtros.</p><button type="button" class="btn btn-ghost" data-clear-customers>Limpiar filtros</button></div>'
        : '<p class="empty">No hay clientes.</p>';
    } else {
      table.innerHTML = '<div class="table-wrap"><table class="data customers-table"><thead><tr><th>Cliente</th><th>Teléfono</th><th>Comuna</th><th>Pedidos</th><th>Total comprado</th><th>Acción</th></tr></thead><tbody>' +
        visible.map(function (customer) {
          const orders = customerOrders(state, customer);
          const selected = customer.id === selectedId;
          return '<tr' + (selected ? ' class="is-selected"' : "") + ">" +
            "<td><strong>" + DC_UI.escapeHtml(customer.nombre + " " + customer.apellido) + "</strong><br><small>" + DC_UI.escapeHtml(customer.email) + "</small></td>" +
            "<td>" + DC_UI.escapeHtml(DC.formatPhone(customer.telefono)) + "</td>" +
            "<td>" + DC_UI.escapeHtml(customer.comuna || "") + "</td>" +
            "<td>" + orders.length + "</td>" +
            "<td>" + DC.formatCLP(money(orders)) + "</td>" +
            '<td><button type="button" class="btn btn-small" data-customer="' + DC_UI.escapeHtml(customer.id) + '"' + (selected ? ' aria-current="true"' : "") + ">Ver historial</button></td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    const customer = state.customers.find(function (item) { return item.id === selectedId; });
    detail.classList.toggle("is-empty", !customer);
    if (!customer) {
      detail.innerHTML =
        '<div class="order-empty">' +
          '<span class="order-empty-icon">' + adminIcon("M12 12a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM6 19.2c.7-2.4 2.8-3.7 6-3.7s5.3 1.3 6 3.7") + "</span>" +
          "<h2>Selecciona un cliente</h2>" +
          "<p>Elige un cliente de la lista para consultar su información y revisar sus compras.</p>" +
        "</div>";
      return;
    }
    const orders = customerOrders(state, customer);
    const historyHtml = orders.length
      ? '<div class="customer-orders">' + orders.map(function (order) {
          return '<article class="customer-order">' +
            "<div><strong>" + DC_UI.escapeHtml(order.code) + "</strong><small>" + DC_UI.escapeHtml(DC_UI.formatDate(order.createdAt)) + "</small></div>" +
            '<span class="status-pill status-' + DC_UI.escapeHtml(order.status) + '">' + DC_UI.escapeHtml(DC.statusLabel(order.status)) + "</span>" +
            "<b>" + DC.formatCLP(order.total) + "</b>" +
            '<a class="btn btn-small" href="pedidos.html?codigo=' + encodeURIComponent(order.code) + '">Ver pedido</a>' +
            "</article>";
        }).join("") + "</div>"
      : '<p class="empty">Este cliente todavía no tiene compras.</p>';
    detail.innerHTML =
      '<a class="order-back" href="#clientes-tabla">Volver al listado</a>' +
      '<header class="order-head"><div><p class="order-kicker">Cliente</p><h2 class="customer-name">' + DC_UI.escapeHtml(customer.nombre + " " + customer.apellido) + "</h2></div></header>" +
      '<section class="order-block"><h3>Información del cliente</h3><dl class="order-facts">' +
        orderFacts([
          ["Nombre completo", customer.nombre + " " + customer.apellido],
          ["Correo electrónico", customer.email || ""],
          ["Teléfono", customer.telefono ? DC.formatPhone(customer.telefono) : ""],
          ["Comuna", customer.comuna || ""],
          ["Número de pedidos", String(orders.length)],
          ["Total comprado", DC.formatCLP(money(orders))]
        ]) +
      "</dl></section>" +
      '<section class="order-block"><h3>Historial de compras</h3>' + historyHtml + "</section>";
  }

  function bindWhatsapp() {
    const waForm = document.getElementById("form-whatsapp");
    if (!waForm) return;
    const input = waForm.querySelector("input");
    const saved = DC.getState().settings.whatsappNumber;
    if (saved && input) input.value = DC.formatPhone(saved);
    waForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const result = DC.setWhatsapp(input.value);
      const error = waForm.querySelector("[data-error-for='whatsapp']");
      if (!result.ok) {
        if (error) error.textContent = result.error;
        DC_UI.toast(result.error, "error");
        return;
      }
      if (error) error.textContent = "";
      if (input) input.value = result.number ? DC.formatPhone(result.number) : "";
      DC_UI.toast(result.cleared ? "Se volvió al enlace público de Instagram." : "Número guardado en este navegador.");
    });
  }

  function init() {
    if (!document.body.classList.contains("is-admin")) return;
    shell();
    const page = document.body.dataset.page;

    if (page === "admin-inicio") {
      renderDashboard();
      bindWhatsapp();
      DC.subscribe(renderDashboard);
    }

    if (page === "admin-pedidos") {
      const params = new URLSearchParams(location.search);
      const detail = document.getElementById("pedido-detalle");
      if (params.get("codigo")) detail.dataset.code = params.get("codigo").toUpperCase();
      function clearOrderFilters() {
        orderNotice = "";
        document.getElementById("buscar-pedido").value = "";
        document.getElementById("filtro-estado").value = "todos";
        renderOrders();
      }
      document.getElementById("buscar-pedido").addEventListener("input", renderOrders);
      document.getElementById("filtro-estado").addEventListener("change", renderOrders);
      document.getElementById("limpiar-filtros").addEventListener("click", clearOrderFilters);
      document.getElementById("lista-pedidos").addEventListener("click", function (event) {
        if (event.target.closest("[data-clear-filters]")) {
          clearOrderFilters();
          return;
        }
        const button = event.target.closest("[data-open-order]");
        if (!button) return;
        orderNotice = "";
        detail.dataset.code = button.dataset.openOrder;
        renderOrders();
        if (window.matchMedia("(max-width: 980px)").matches) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          detail.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      });
      detail.addEventListener("change", function (event) {
        if (event.target.id !== "estado-pedido") return;
        orderNotice = "";
        const note = detail.querySelector(".order-saved");
        if (note) note.remove();
      });
      detail.addEventListener("click", function (event) {
        if (event.target.id !== "guardar-estado") return;
        const status = document.getElementById("estado-pedido").value;
        if (status === "anulado" && !window.confirm("¿Anular este pedido de demostración? El stock volverá a sumarse.")) return;
        const result = DC.setOrderStatus(detail.dataset.code, status);
        orderNotice = result.ok ? detail.dataset.code : "";
        DC_UI.toast(result.ok ? "Estado actualizado." : result.error, result.ok ? "ok" : "error");
        renderOrders();
      });
      renderOrders();
      DC.subscribe(renderOrders);
    }

    if (page === "admin-inventario") {
      const detail = document.getElementById("inventario-detalle");
      const table = document.getElementById("inventario-tabla");
      function clearStockFilters() {
        document.getElementById("buscar-stock").value = "";
        document.getElementById("filtro-stock").value = "todos";
        renderInventory();
      }
      document.getElementById("buscar-stock").addEventListener("input", renderInventory);
      document.getElementById("filtro-stock").addEventListener("change", renderInventory);
      document.getElementById("limpiar-stock").addEventListener("click", clearStockFilters);
      document.getElementById("filtro-mov-producto").addEventListener("change", renderInventory);
      document.getElementById("filtro-mov-tipo").addEventListener("change", renderInventory);
      document.getElementById("limpiar-movimientos").addEventListener("click", function () {
        document.getElementById("filtro-mov-producto").value = "todos";
        document.getElementById("filtro-mov-tipo").value = "todos";
        renderInventory();
      });
      table.addEventListener("click", function (event) {
        if (event.target.closest("[data-clear-stock]")) {
          clearStockFilters();
          return;
        }
        const button = event.target.closest("[data-adjust]");
        if (!button) return;
        inventoryNotice = "";
        detail.dataset.product = button.dataset.adjust;
        renderInventory();
        if (window.matchMedia("(max-width: 980px)").matches) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          detail.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      });
      detail.addEventListener("submit", function (event) {
        if (event.target.id !== "form-ajuste") return;
        event.preventDefault();
        const id = detail.dataset.product;
        const product = DC.getProduct(id);
        const input = document.getElementById("ajuste-stock");
        const reason = document.getElementById("ajuste-motivo");
        const error = detail.querySelector("[data-error-for='ajuste']");
        const raw = String(input.value).trim();
        if (!/^\d+$/.test(raw)) {
          if (error) error.textContent = "Ingresa un stock entero, cero o mayor.";
          DC_UI.toast("Ingresa un stock entero, cero o mayor.", "error");
          return;
        }
        const same = product && Number(raw) === product.stock;
        inventoryNotice = id;
        inventoryNoticeText = same ? "El stock se mantiene. No se registró un movimiento." : "Stock actualizado.";
        const result = DC.updateStock(id, raw, reason.value);
        if (!result.ok) {
          inventoryNotice = "";
          if (error) error.textContent = result.error;
          DC_UI.toast(result.error, "error");
          return;
        }
        if (!same) DC_UI.toast("Stock actualizado.");
        renderInventory();
      });
      renderInventory();
      DC.subscribe(renderInventory);
    }

    if (page === "admin-productos") {
      const dialog = document.getElementById("dlg-producto");
      const form = document.getElementById("form-producto");
      const preview = document.getElementById("producto-preview");
      const imageSelect = form.imagen;
      const categoryFilter = document.getElementById("filtro-categoria");
      DC.provisionalImages.forEach(function (image) {
        const option = document.createElement("option");
        option.value = image.src;
        option.textContent = image.label;
        imageSelect.appendChild(option);
      });
      DC.categories.forEach(function (category) {
        const option = document.createElement("option");
        option.value = category.id;
        option.textContent = category.name;
        form.categoria.appendChild(option);
        const filterOption = document.createElement("option");
        filterOption.value = category.id;
        filterOption.textContent = category.name;
        categoryFilter.appendChild(filterOption);
      });
      function clearProductFilters() {
        document.getElementById("buscar-producto").value = "";
        categoryFilter.value = "todos";
        document.getElementById("filtro-visibilidad").value = "todos";
        renderProducts();
      }
      function openProduct(product) {
        fillProductForm(product);
        if (!dialog.open) dialog.showModal();
      }
      document.getElementById("nuevo-producto").addEventListener("click", function () {
        openProduct(null);
      });
      document.getElementById("cancelar-producto").addEventListener("click", function () {
        dialog.close();
      });
      document.getElementById("buscar-producto").addEventListener("input", renderProducts);
      categoryFilter.addEventListener("change", renderProducts);
      document.getElementById("filtro-visibilidad").addEventListener("change", renderProducts);
      document.getElementById("limpiar-productos").addEventListener("click", clearProductFilters);
      document.getElementById("productos-app").addEventListener("click", function (event) {
        if (event.target.closest("[data-clear-products]")) {
          clearProductFilters();
          return;
        }
        const edit = event.target.closest("[data-edit]");
        if (edit) {
          openProduct(DC.getProduct(edit.dataset.edit));
          return;
        }
        const remove = event.target.closest("[data-delete]");
        if (!remove) return;
        const product = DC.getProduct(remove.dataset.delete);
        if (!product) return;
        const state = DC.getState();
        const orderCount = state.orders.filter(function (order) {
          return order.items.some(function (item) { return item.productId === product.id; });
        }).length;
        const moveCount = state.movements.filter(function (move) { return move.productId === product.id; }).length;
        let message = "¿Eliminar “" + product.name + "” del catálogo de demostración?";
        if (orderCount || moveCount) {
          message += " Hay " + orderCount + " pedido(s) y " + moveCount + " movimiento(s) asociados. Esos registros conservan el nombre y el precio; no se borran.";
        } else {
          message += " Los pedidos ya creados conservan el nombre y el precio.";
        }
        if (!window.confirm(message)) return;
        DC.deleteProduct(product.id);
        DC_UI.toast("Producto eliminado de la simulación.");
      });
      form.addEventListener("input", function (event) {
        const field = event.target.name === "imagenUrl" ? "imagen" : event.target.name;
        if (event.target.name === "imagenUrl") updateProductPreview();
        const error = form.querySelector("[data-error-for='" + field + "']");
        if (error) error.textContent = "";
        event.target.removeAttribute("aria-invalid");
      });
      form.imagen.addEventListener("change", updateProductPreview);
      preview.addEventListener("error", function () {
        if (preview.dataset.fallback === "1") return;
        preview.dataset.fallback = "1";
        preview.src = DC_UI.assetUrl("assets/img/placeholder.svg");
      });
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        clearProductErrors(form);
        const checked = productFieldErrors(form);
        const names = Object.keys(checked.errors);
        if (names.length) {
          names.forEach(function (name) { showProductError(form, name, checked.errors[name]); });
          DC_UI.toast(checked.errors[names[0]], "error");
          const field = form.elements[names[0]] || form.querySelector("[data-error-for='" + names[0] + "']");
          if (field && field.focus) field.focus();
          return;
        }
        const result = DC.saveProduct({
          id: form.elements.id.value,
          name: form.nombre.value,
          description: form.descripcion.value,
          price: form.precio.value,
          format: form.formato.value,
          stock: form.stock.value,
          lowStock: form.umbral.value,
          category: form.categoria.value,
          image: checked.image,
          available: form.disponible.checked,
          featured: form.destacado.checked
        });
        if (!result.ok) {
          const message = result.error || "No se pudo guardar el producto.";
          if (/nombre/i.test(message)) showProductError(form, "nombre", message);
          else if (/descripci/i.test(message)) showProductError(form, "descripcion", message);
          else if (/categor/i.test(message)) showProductError(form, "categoria", message);
          else if (/precio/i.test(message)) showProductError(form, "precio", message);
          else if (/umbral/i.test(message)) showProductError(form, "umbral", message);
          else if (/stock/i.test(message)) showProductError(form, "stock", message);
          else showProductError(form, "formulario", message);
          DC_UI.toast(message, "error");
          return;
        }
        dialog.close();
        DC_UI.toast("Producto de demostración guardado.");
      });
      renderProducts();
      DC.subscribe(renderProducts);
    }

    if (page === "admin-clientes") {
      const detail = document.getElementById("cliente-detalle");
      const table = document.getElementById("clientes-tabla");
      function clearCustomerFilters() {
        document.getElementById("buscar-cliente").value = "";
        document.getElementById("filtro-comuna").value = "todas";
        document.getElementById("filtro-historial").value = "todos";
        renderCustomers();
      }
      document.getElementById("buscar-cliente").addEventListener("input", renderCustomers);
      document.getElementById("filtro-comuna").addEventListener("change", renderCustomers);
      document.getElementById("filtro-historial").addEventListener("change", renderCustomers);
      document.getElementById("limpiar-clientes").addEventListener("click", clearCustomerFilters);
      table.addEventListener("click", function (event) {
        if (event.target.closest("[data-clear-customers]")) {
          clearCustomerFilters();
          return;
        }
        const button = event.target.closest("[data-customer]");
        if (!button) return;
        detail.dataset.customer = button.dataset.customer;
        renderCustomers();
        if (window.matchMedia("(max-width: 980px)").matches) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          detail.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      });
      renderCustomers();
      DC.subscribe(renderCustomers);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
