(function () {
  "use strict";

  function renderCart() {
    const root = document.getElementById("carrito-app");
    if (!root) return;
    const lines = DC.getCartDetailed();
    if (!lines.length) {
      root.innerHTML =
        '<div class="cart-empty">' +
          '<span class="cart-empty-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8">' +
              '<path d="M14.5 18h19l-1.5 16.2a2 2 0 0 1-2 1.8H18a2 2 0 0 1-2-1.8L14.5 18z"/>' +
              '<path d="M18 18v-2.5a6 6 0 0 1 12 0V18"/>' +
            "</svg>" +
          "</span>" +
          "<h2>Tu carrito está vacío</h2>" +
          "<p>Todavía no has agregado productos. Descubre nuestros cuchuflís y encuentra algo delicioso para disfrutar o compartir.</p>" +
          '<a class="btn" href="productos.html">Explorar productos</a>' +
        "</div>";
      return;
    }
    const subtotal = DC.cartSubtotal();
    const issues = DC.cartIssues();
    const totalUnits = DC.cartCount();
    root.innerHTML =
      '<div class="cart-layout">' +
        '<div class="cart-lines">' +
          lines.map(function (line) {
            const stock = line.product ? line.product.stock : 0;
            const href = "producto.html?id=" + encodeURIComponent(line.productId);
            return (
              '<article class="cart-item">' +
                '<a class="cart-thumb" href="' + href + '">' +
                  '<img src="' + DC_UI.assetUrl(line.image) + '" alt="' + DC_UI.escapeHtml(line.name) + '">' +
                "</a>" +
                '<div class="cart-item-body">' +
                  "<div>" +
                    "<h3><a href=\"" + href + "\">" + DC_UI.escapeHtml(line.name) + "</a></h3>" +
                    '<p class="format">' + DC_UI.escapeHtml(line.format) + "</p>" +
                    '<p class="unit-price">' + DC.formatCLP(line.price) + " c/u</p>" +
                    (line.ok ? "" : '<p class="stock stock-low">Revisa la cantidad disponible.</p>') +
                  "</div>" +
                  '<div class="cart-item-actions">' +
                    '<div class="qty-control">' +
                      '<button type="button" data-cart-minus="' + DC_UI.escapeHtml(line.productId) + '" aria-label="Disminuir cantidad"' + (line.qty <= 1 ? " disabled" : "") + ">−</button>" +
                      '<input data-cart-qty="' + DC_UI.escapeHtml(line.productId) + '" type="number" inputmode="numeric" min="1" max="' + Math.max(stock, 1) + '" value="' + line.qty + '" aria-label="Cantidad de ' + DC_UI.escapeHtml(line.name) + '">' +
                      '<button type="button" data-cart-plus="' + DC_UI.escapeHtml(line.productId) + '" aria-label="Aumentar cantidad"' + (line.product && line.qty >= stock ? " disabled" : "") + ">+</button>" +
                    "</div>" +
                    '<p class="line-total">' + DC.formatCLP(line.lineTotal) + "</p>" +
                    '<button type="button" class="text-danger" data-remove="' + DC_UI.escapeHtml(line.productId) + '">Eliminar</button>' +
                  "</div>" +
                "</div>" +
              "</article>"
            );
          }).join("") +
        "</div>" +
        '<aside class="summary">' +
          "<h2>Resumen del pedido</h2>" +
          "<p><span>Cantidad</span><strong>" + totalUnits + "</strong></p>" +
          "<p><span>Subtotal</span><strong>" + DC.formatCLP(subtotal) + "</strong></p>" +
          '<p class="total"><span>Total</span><strong>' + DC.formatCLP(subtotal) + "</strong></p>" +
          '<p class="cart-note">El despacho se confirma al continuar con el pedido.</p>' +
          (issues.length ? '<p class="form-error">' + DC_UI.escapeHtml(issues[0]) + "</p>" : "") +
          '<div class="cart-summary-actions">' +
            (issues.length ? '<button class="btn" type="button" disabled>Continuar con el pedido</button>' : '<a class="btn" href="checkout.html">Continuar con el pedido</a>') +
            '<a class="cart-continue" href="productos.html">Seguir comprando</a>' +
          "</div>" +
        "</aside>" +
      "</div>";
  }

  function notifyAdd(productId, qty, result) {
    const product = DC.getProduct(productId);
    const added = Math.max(1, Math.round(Number(qty) || 1));
    if (result.ok) {
      DC_UI.toast({
        type: "ok",
        title: "¡Producto agregado al carrito!",
        name: product ? product.name : "Producto",
        meta: added + (added === 1 ? " unidad" : " unidades") + " · " + DC.formatCLP((product ? product.price : 0) * added),
        actionHref: "carrito.html",
        actionLabel: "Ver carrito"
      });
      return;
    }
    if (!product || !product.available || product.stock <= 0) {
      DC_UI.toast({
        type: "error",
        title: "Producto agotado",
        name: product ? product.name : "",
        text: "No hay unidades disponibles."
      });
      return;
    }
    if (result.error && result.error.indexOf("Solo quedan") === 0) {
      DC_UI.toast({
        type: "warn",
        title: "Stock máximo alcanzado",
        name: product.name,
        text: "No se agregó. Solo quedan " + product.stock + " unidades."
      });
      return;
    }
    DC_UI.toast({
      type: "error",
      title: "No se pudo agregar",
      text: result.error || "Inténtalo de nuevo."
    });
  }

  function changeQty(id, qty) {
    const result = DC.setCartQty(id, qty);
    if (!result.ok) DC_UI.toast(result.error, "error");
  }

  document.addEventListener("click", function (event) {
    const add = event.target.closest("[data-add]");
    if (add) {
      const scope = add.closest("[data-product]");
      const qtyInput = scope ? scope.querySelector("[data-qty]") : null;
      const qty = qtyInput ? Number(qtyInput.value) : 1;
      const result = DC.addToCart(add.dataset.add, qty);
      notifyAdd(add.dataset.add, qty, result);
      return;
    }
    const minus = event.target.closest("[data-cart-minus]");
    if (minus) {
      const input = document.querySelector('[data-cart-qty="' + minus.dataset.cartMinus + '"]');
      changeQty(minus.dataset.cartMinus, Number(input.value) - 1);
      return;
    }
    const plus = event.target.closest("[data-cart-plus]");
    if (plus) {
      const input = document.querySelector('[data-cart-qty="' + plus.dataset.cartPlus + '"]');
      changeQty(plus.dataset.cartPlus, Number(input.value) + 1);
      return;
    }
    const remove = event.target.closest("[data-remove]");
    if (remove) DC.removeFromCart(remove.dataset.remove);
  });

  document.addEventListener("change", function (event) {
    const input = event.target.closest("[data-cart-qty]");
    if (!input) return;
    changeQty(input.dataset.cartQty, Number(input.value));
  });

  function init() {
    if (!document.getElementById("carrito-app")) return;
    renderCart();
    DC.subscribe(renderCart);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
