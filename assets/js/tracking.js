(function () {
  "use strict";

  const CHECK_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function historyDate(order, status) {
    const found = order.statusHistory.filter(function (item) { return item.status === status; }).pop();
    return found ? DC_UI.formatDate(found.date) : "";
  }

  function markSample(code) {
    const samples = document.getElementById("codigos-demo");
    if (!samples) return;
    const clean = String(code || "").trim().toUpperCase();
    samples.querySelectorAll("[data-code]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.code.toUpperCase() === clean ? "true" : "false");
    });
  }

  function productLine(item) {
    const photo = item.image
      ? '<img src="' + DC_UI.escapeHtml(DC_UI.assetUrl(item.image)) + '" alt="" width="48" height="48">'
      : '<span class="checkout-line-fallback" aria-hidden="true"></span>';
    return '<li><div class="checkout-line">' + photo +
      "<span><strong>" + DC_UI.escapeHtml(item.name) + "</strong>" +
      (item.format ? '<small class="format">' + DC_UI.escapeHtml(item.format) + "</small>" : "") +
      "<small>" + item.qty + (item.qty === 1 ? " unidad" : " unidades") + "</small></span>" +
      "<b>" + DC.formatCLP(item.price * item.qty) + "</b></div></li>";
  }

  function shippingCopy(order) {
    if (order.deliveryMethod === "retiro") {
      return "<p><strong>Retiro coordinado</strong></p><p>El retiro debe coordinarse. No hay dirección de despacho.</p>";
    }
    const customer = order.customer || {};
    const zone = [customer.comuna, customer.region].filter(Boolean).join(", ");
    return "<p><strong>" + DC_UI.escapeHtml(DC.deliveryLabel(order.deliveryMethod)) + "</strong></p>" +
      (zone ? "<p>" + DC_UI.escapeHtml(zone) + "</p>" : "");
  }

  function render(order) {
    const root = document.getElementById("resultado");
    if (!order) {
      root.innerHTML = '<article class="panel track-message"><p>No hay un pedido con ese código. Revisa el número o elige uno de los ejemplos.</p></article>';
      return;
    }
    if (order.status === "anulado") {
      root.innerHTML =
        '<article class="panel track-order">' +
          '<header class="track-head"><div><p class="kicker">Pedido</p><h2>' + DC_UI.escapeHtml(order.code) + "</h2></div>" +
          '<p class="track-badge">Anulado</p></header>' +
          "<p>Este pedido fue anulado en la simulación. El stock asociado volvió al inventario de la maqueta.</p>" +
        "</article>";
      return;
    }
    const currentIndex = DC.statuses.findIndex(function (item) { return item.id === order.status; });
    const steps = DC.statuses.map(function (item, index) {
      const cls = index < currentIndex ? "is-done" : index === currentIndex ? "is-current" : "";
      const when = historyDate(order, item.id);
      return '<li class="' + cls + '"' + (index === currentIndex ? ' aria-current="step"' : "") + ">" +
        '<span class="track-mark">' + (index < currentIndex ? CHECK_ICON : String(index + 1)) + "</span>" +
        '<span class="track-label"><strong>' + DC_UI.escapeHtml(item.label) + "</strong>" +
        (when ? "<small>" + DC_UI.escapeHtml(when) + "</small>" : "") +
        "</span></li>";
    }).join("");
    const shipping = Number.isFinite(order.deliveryCost) ? order.deliveryCost : null;
    root.innerHTML =
      '<article class="panel track-order">' +
        '<header class="track-head"><div><p class="kicker">Pedido</p><h2>' + DC_UI.escapeHtml(order.code) + "</h2></div>" +
        '<p class="track-badge">' + DC_UI.escapeHtml(DC.statusLabel(order.status)) + "</p></header>" +
        '<ol class="track-progress" style="--track-step:' + Math.max(currentIndex, 0) + '" aria-label="Estado del pedido">' + steps + "</ol>" +
        '<div class="track-layout">' +
          "<section><h3>Productos</h3><ul>" + order.items.map(productLine).join("") + "</ul></section>" +
          '<aside class="track-summary"><h3>Resumen</h3>' +
            "<p><span>Entrega</span><strong>" + DC_UI.escapeHtml(DC.deliveryLabel(order.deliveryMethod)) + "</strong></p>" +
            "<p><span>Pago</span><strong>" + DC_UI.escapeHtml(DC.paymentLabel(order.paymentMethod)) + "</strong></p>" +
            (Number.isFinite(order.subtotal) ? "<p><span>Subtotal</span><strong>" + DC.formatCLP(order.subtotal) + "</strong></p>" : "") +
            (shipping !== null ? "<p><span>Despacho</span><strong>" + (shipping === 0 ? "Sin costo" : DC.formatCLP(shipping)) + "</strong></p>" : "") +
            '<p class="total"><span>Total</span><strong>' + DC.formatCLP(order.total) + "</strong></p>" +
            '<div class="track-ship">' + shippingCopy(order) + "</div>" +
          "</aside>" +
        "</div>" +
      "</article>";
  }

  function lookup(code) {
    const input = document.getElementById("codigo");
    const clean = String(code || "").trim().toUpperCase();
    if (input) input.value = clean;
    markSample(clean);
    render(clean ? DC.getOrder(clean) : null);
  }

  function init() {
    const form = document.getElementById("form-seguimiento");
    if (!form) return;
    const samples = document.getElementById("codigos-demo");
    const error = form.querySelector("[data-error-for='codigo']");
    samples.innerHTML = DC.sampleOrders().map(function (order) {
      return '<button type="button" class="chip" data-code="' + order.code + '" aria-pressed="false">' + order.code + " · " + DC_UI.escapeHtml(DC.statusLabel(order.status)) + "</button>";
    }).join("");
    samples.addEventListener("click", function (event) {
      const button = event.target.closest("[data-code]");
      if (!button) return;
      error.textContent = "";
      form.codigo.removeAttribute("aria-invalid");
      lookup(button.dataset.code);
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const code = form.codigo.value.trim();
      if (!code) {
        error.textContent = "Ingresa un código, por ejemplo DC-2401.";
        form.codigo.setAttribute("aria-invalid", "true");
        document.getElementById("resultado").innerHTML = "";
        markSample("");
        form.codigo.focus();
        return;
      }
      error.textContent = "";
      form.codigo.removeAttribute("aria-invalid");
      lookup(code);
    });
    const initial = new URLSearchParams(location.search).get("codigo");
    if (initial) lookup(initial);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
