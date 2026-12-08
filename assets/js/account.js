(function () {
  "use strict";

  function bindAuthForm(form, authenticate, destination) {
    const submitButton = form.querySelector('button[type="submit"]');
    const summary = form.querySelector(".form-error");
    const errors = Array.from(form.querySelectorAll("[data-error-for]"));

    form.addEventListener("input", function (event) {
      const field = event.target;
      if (!field.name) return;
      field.removeAttribute("aria-invalid");
      const error = errors.find(function (node) { return node.dataset.errorFor === field.name; });
      if (error) error.textContent = "";
      summary.hidden = true;
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (submitButton.disabled) return;
      summary.hidden = true;
      errors.forEach(function (error) {
        error.textContent = "";
        form.elements[error.dataset.errorFor].removeAttribute("aria-invalid");
      });
      submitButton.disabled = true;

      let result;
      try {
        result = await authenticate(Object.fromEntries(new FormData(form)));
      } catch (err) {
        result = { ok: false, error: "No se pudo acceder a la cuenta de demostración. Inténtalo de nuevo." };
      }

      if (result.ok) {
        form.reset();
        location.replace(destination);
        return;
      }
      submitButton.disabled = false;
      if (result.fields) {
        let firstInvalid;
        errors.forEach(function (error) {
          const name = error.dataset.errorFor;
          if (!result.fields[name]) return;
          error.textContent = result.fields[name];
          const field = form.elements[name];
          field.setAttribute("aria-invalid", "true");
          if (!firstInvalid) firstInvalid = field;
        });
        if (firstInvalid) firstInvalid.focus();
      } else {
        summary.textContent = result.error;
        summary.hidden = false;
        summary.focus();
      }
    });
  }

  function mountProfile(account) {
    const profile = document.getElementById("account-profile");
    const orders = document.getElementById("account-orders");
    const logout = document.getElementById("account-logout");
    const escape = DC_UI.escapeHtml;

    document.getElementById("account-name").textContent = account.nombre + " " + account.apellido;
    document.getElementById("account-email").textContent = account.email;

    function renderOrders() {
      const purchases = DC.getDemoAccountOrders();
      orders.innerHTML = purchases.length ? '<ul class="account-orders" role="list">' + purchases.map(function (order) {
        const products = order.items.map(function (item) { return item.qty + " × " + item.name; }).join(", ");
        return '<li class="panel account-order">' +
          '<div class="account-order-head"><h3>Pedido ' + escape(order.code) + '</h3>' +
            '<p class="track-badge">' + escape(DC.statusLabel(order.status)) + '</p></div>' +
          '<p class="note">' + escape(DC_UI.formatDate(order.createdAt)) + ' · ' + escape(DC.formatCLP(order.total)) + '</p>' +
          '<p>' + escape(products) + '</p>' +
          '<a href="seguimiento.html?codigo=' + encodeURIComponent(order.code) + '" aria-label="Seguir pedido ' + escape(order.code) + '">Seguir pedido</a>' +
        '</li>';
      }).join("") + '</ul>' :
        '<div class="panel"><p>Aquí aparecerán las compras que hagas con esta cuenta.</p><a href="productos.html">Ver productos</a></div>';
    }

    renderOrders();
    DC.subscribe(renderOrders);
    profile.hidden = false;
    logout.addEventListener("click", function () {
      const result = DC.logoutDemoAccount();
      if (result.ok) {
        location.replace("cuenta.html?modo=acceso");
        return;
      }
      const error = document.getElementById("account-logout-error");
      error.textContent = result.error;
      error.hidden = false;
    });
  }

  function init() {
    const heading = document.getElementById("account-heading");
    const params = new URLSearchParams(location.search);
    const productId = params.get("producto");
    const reviewPage = productId && DC.getProduct(productId)
      ? "producto.html?id=" + encodeURIComponent(productId) + "#escribir-resena"
      : "";
    const account = DC.getDemoAccount();
    if (account) {
      if (reviewPage) {
        location.replace(reviewPage);
        return;
      }
      mountProfile(account);
      return;
    }

    const registering = params.get("modo") === "registro";
    heading.textContent = registering ? "Registrarse" : "Iniciar sesión";
    document.title = heading.textContent + " · Don Cuchuflí";
    if (!DC.canUseDemoAuth()) {
      document.getElementById("account-unavailable").hidden = false;
      return;
    }
    const form = document.getElementById(registering ? "account-register" : "account-login");
    if (reviewPage) {
      const alternate = form.querySelector("[data-account-alternate]");
      alternate.href += "&producto=" + encodeURIComponent(productId);
    }
    bindAuthForm(form, registering ? DC.registerDemoAccount : DC.loginDemoAccount, reviewPage || "cuenta.html");
    form.hidden = false;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
