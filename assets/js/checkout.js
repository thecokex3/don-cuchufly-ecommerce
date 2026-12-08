(function () {
  "use strict";

  const CHECK_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const STEP_NAMES = ["Tus datos", "Entrega", "Pago", "Confirmación"];
  const PERSON_OK = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’\- ]{2,40}$/;

  function init() {
    const form = document.getElementById("form-checkout");
    if (!form) return;
    const summary = document.getElementById("checkout-resumen");
    const okBox = document.getElementById("checkout-ok");
    const review = document.getElementById("checkout-review");
    const status = document.getElementById("checkout-status");
    const prevBtn = form.querySelector("[data-checkout-prev]");
    const nextBtn = form.querySelector("[data-checkout-next]");
    const confirmBtn = form.querySelector("[data-checkout-confirm]");
    let step = 1;
    let confirming = false;

    const account = DC.getDemoAccount();
    if (account) {
      ["nombre", "apellido", "email"].forEach(function (field) {
        if (!form.elements[field].value) form.elements[field].value = account[field];
      });
    }

    DC.regions.forEach(function (region) {
      const option = document.createElement("option");
      option.value = region.name;
      option.textContent = region.name;
      form.region.appendChild(option);
    });
    form.region.value = "Metropolitana de Santiago";

    function fillComunas() {
      const region = DC.regions.find(function (item) { return item.name === form.region.value; });
      const current = form.comuna.value;
      form.comuna.innerHTML = '<option value="">Selecciona una comuna</option>';
      if (!region) return;
      region.comunas.forEach(function (comuna) {
        const option = document.createElement("option");
        option.value = comuna;
        option.textContent = comuna;
        form.comuna.appendChild(option);
      });
      if (region.comunas.indexOf(current) !== -1) form.comuna.value = current;
    }

    function selectedDelivery() {
      const checked = form.querySelector('input[name="entrega"]:checked');
      return checked ? checked.value : "despacho";
    }

    function selectedPayment() {
      const checked = form.querySelector('input[name="pago"]:checked');
      return checked ? checked.value : "";
    }

    function setFieldError(name, message) {
      const error = form.querySelector('[data-error-for="' + name + '"]');
      const input = form.elements[name];
      const fields = input && typeof input.length === "number" && !input.tagName
        ? Array.prototype.slice.call(input)
        : [input];
      if (error) error.textContent = message || "";
      fields.forEach(function (field) {
        if (!field || !field.setAttribute) return;
        if (message) field.setAttribute("aria-invalid", "true");
        else field.removeAttribute("aria-invalid");
      });
    }

    function clearStepErrors(names) {
      names.forEach(function (name) { setFieldError(name, ""); });
    }

    function focusInvalid() {
      const invalid = form.querySelector("[aria-invalid='true']");
      if (!invalid || !invalid.focus) return;
      invalid.focus();
    }

    function validateStep(number) {
      if (number === 1) {
        clearStepErrors(["nombre", "apellido", "email", "telefono"]);
        const nombre = form.nombre.value.trim().replace(/\s+/g, " ");
        const apellido = form.apellido.value.trim().replace(/\s+/g, " ");
        const email = form.email.value.trim();
        const digits = form.telefono.value.replace(/\D/g, "");
        if (!PERSON_OK.test(nombre)) setFieldError("nombre", "Revisa el nombre.");
        if (!PERSON_OK.test(apellido)) setFieldError("apellido", "Revisa el apellido.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) setFieldError("email", "Revisa el correo electrónico.");
        if (digits.length < 8 || digits.length > 12) setFieldError("telefono", "Revisa el teléfono.");
      }
      if (number === 2) {
        clearStepErrors(["entrega", "region", "comuna", "direccion"]);
        if (selectedDelivery() === "despacho") {
          const region = DC.regions.find(function (item) { return item.name === form.region.value; });
          if (!region || region.comunas.indexOf(form.comuna.value) === -1) setFieldError("comuna", "Elige región y comuna.");
          if (form.direccion.value.trim().length < 5) setFieldError("direccion", "Ingresa la dirección de entrega.");
        }
      }
      if (number === 3) {
        clearStepErrors(["pago"]);
        if (!selectedPayment()) setFieldError("pago", "Elige un método de pago demostrativo.");
      }
      const stage = form.querySelector('[data-step="' + number + '"]');
      return !stage.querySelector("[aria-invalid='true']");
    }

    function paintChoices() {
      form.querySelectorAll(".option-card").forEach(function (card) {
        const input = card.querySelector("input");
        card.classList.toggle("is-selected", !!(input && input.checked));
      });
    }

    function toggleAddress() {
      const despacho = selectedDelivery() === "despacho";
      form.querySelector('[data-delivery="despacho"]').hidden = !despacho;
      form.querySelector('[data-delivery="retiro"]').hidden = despacho;
    }

    function lineHtml(line) {
      const photo = line.image
        ? '<img src="' + DC_UI.escapeHtml(DC_UI.assetUrl(line.image)) + '" alt="" width="48" height="48">'
        : '<span class="checkout-line-fallback" aria-hidden="true"></span>';
      return '<li><div class="checkout-line">' + photo +
        "<span><strong>" + DC_UI.escapeHtml(line.name) + "</strong>" +
        (line.format ? '<small class="format">' + DC_UI.escapeHtml(line.format) + "</small>" : "") +
        "<small>" + line.qty + (line.qty === 1 ? " unidad" : " unidades") + "</small></span>" +
        "<b>" + DC.formatCLP(line.lineTotal) + "</b></div></li>";
    }

    function renderSummary() {
      if (!okBox.hidden) return;
      const lines = DC.getCartDetailed();
      const issues = DC.cartIssues();
      if (!lines.length) {
        summary.hidden = false;
        summary.classList.add("is-empty");
        form.hidden = true;
        summary.innerHTML =
          "<h2>Tu carrito está vacío</h2>" +
          "<p>Agrega productos antes de continuar con el pedido.</p>" +
          '<a class="btn" href="productos.html">Explorar productos</a>';
        return;
      }
      form.hidden = false;
      summary.classList.remove("is-empty");
      const subtotal = DC.cartSubtotal();
      const shipping = DC.deliveryCost(subtotal, selectedDelivery());
      const shippingLabel = shipping === 0 ? "Sin costo" : DC.formatCLP(shipping);
      summary.innerHTML =
        "<h2>Resumen del pedido</h2>" +
        "<ul>" + lines.map(lineHtml).join("") + "</ul>" +
        "<p><span>Subtotal</span><strong>" + DC.formatCLP(subtotal) + "</strong></p>" +
        "<p><span>Despacho</span><strong>" + shippingLabel + "</strong></p>" +
        '<p class="total"><span>Total</span><strong>' + DC.formatCLP(subtotal + shipping) + "</strong></p>" +
        '<p class="note">Confirmación de prueba. No se realiza ningún cobro ni se envía el pedido a Don Cuchuflí.</p>' +
        (issues.length ? '<p class="form-error">' + DC_UI.escapeHtml(issues[0]) + "</p>" : "") +
        '<a class="cart-continue" href="carrito.html">Volver al carrito</a>';
      if (step === 4) confirmBtn.disabled = confirming || issues.length > 0;
    }

    function renderReview() {
      const delivery = selectedDelivery();
      const payment = selectedPayment();
      const lines = DC.getCartDetailed();
      const subtotal = DC.cartSubtotal();
      const shipping = DC.deliveryCost(subtotal, delivery);
      const issues = DC.cartIssues();
      const comment = form.comentario.value.trim();
      const customer = "<p><strong>" + DC_UI.escapeHtml(form.nombre.value.trim() + " " + form.apellido.value.trim()) + "</strong><br>" +
        DC_UI.escapeHtml(form.email.value.trim()) + "<br>" +
        DC_UI.escapeHtml(form.telefono.value.trim()) + "</p>";
      const deliveryBody = delivery === "despacho"
        ? "<p><strong>" + DC_UI.escapeHtml(DC.deliveryLabel(delivery)) + "</strong><br>" +
          DC_UI.escapeHtml(form.direccion.value.trim()) + "<br>" +
          DC_UI.escapeHtml(form.comuna.value + ", " + form.region.value) +
          (comment ? "<br>" + DC_UI.escapeHtml(comment) : "") + "</p>"
        : "<p><strong>" + DC_UI.escapeHtml(DC.deliveryLabel(delivery)) + "</strong><br>El retiro debe coordinarse. No hay dirección de despacho.</p>";
      review.innerHTML =
        '<section class="review-block"><header><h3>Productos</h3><a href="carrito.html">Editar</a></header><ul>' +
          lines.map(lineHtml).join("") + "</ul></section>" +
        reviewBlock("Tus datos", 1, customer) +
        reviewBlock("Entrega", 2, deliveryBody) +
        reviewBlock("Pago", 3, "<p>" + DC_UI.escapeHtml(DC.paymentLabel(payment)) + "</p>") +
        '<section class="review-block review-totals">' +
          "<p><span>Subtotal</span><strong>" + DC.formatCLP(subtotal) + "</strong></p>" +
          "<p><span>Despacho</span><strong>" + (shipping === 0 ? "Sin costo" : DC.formatCLP(shipping)) + "</strong></p>" +
          '<p class="total"><span>Total</span><strong>' + DC.formatCLP(subtotal + shipping) + "</strong></p>" +
        "</section>" +
        (issues.length ? '<p class="form-error">' + DC_UI.escapeHtml(issues[0]) + "</p>" : "");
      confirmBtn.disabled = confirming || issues.length > 0;
    }

    function reviewBlock(title, number, body) {
      return '<section class="review-block"><header><h3>' + title + '</h3><button type="button" data-edit-step="' + number + '">Editar</button></header>' + body + "</section>";
    }

    function showStep(number, moveFocus) {
      step = number;
      form.querySelectorAll(".checkout-stage").forEach(function (stage) {
        const active = Number(stage.getAttribute("data-step")) === step;
        stage.hidden = !active;
        stage.classList.remove("is-entering");
        if (active) {
          window.requestAnimationFrame(function () { stage.classList.add("is-entering"); });
        }
      });
      form.querySelectorAll("[data-indicator]").forEach(function (item) {
        const itemStep = Number(item.getAttribute("data-indicator"));
        const button = item.querySelector("button");
        const mark = item.querySelector(".checkout-step-mark");
        item.classList.toggle("is-current", itemStep === step);
        item.classList.toggle("is-done", itemStep < step);
        button.disabled = itemStep > step;
        if (itemStep === step) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
        mark.innerHTML = itemStep < step ? CHECK_ICON : String(itemStep);
      });
      prevBtn.hidden = step === 1;
      nextBtn.hidden = step === 4;
      confirmBtn.hidden = step !== 4;
      status.textContent = "Paso " + step + " de 4: " + STEP_NAMES[step - 1];
      if (step === 4) renderReview();
      renderSummary();
      if (!moveFocus) return;
      const heading = form.querySelector('[data-step="' + step + '"] h2');
      if (heading) heading.focus();
    }

    function advance() {
      if (!validateStep(step)) {
        focusInvalid();
        return;
      }
      if (step < 4) showStep(step + 1, true);
    }

    function retreat(number) {
      const target = number || Math.max(1, step - 1);
      if (target >= step) return;
      showStep(target, true);
    }

    function placeOrder() {
      if (confirming) return;
      if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
        const invalidStep = [1, 2, 3].filter(function (number) {
          return form.querySelector('[data-step="' + number + '"] [aria-invalid="true"]');
        })[0] || 1;
        showStep(invalidStep, true);
        return;
      }
      const issues = DC.cartIssues();
      if (issues.length) {
        DC_UI.toast(issues[0], "error");
        renderSummary();
        renderReview();
        return;
      }
      confirming = true;
      confirmBtn.disabled = true;
      const delivery = selectedDelivery();
      const result = DC.createOrder({
        nombre: form.nombre.value,
        apellido: form.apellido.value,
        email: form.email.value,
        telefono: form.telefono.value,
        direccion: delivery === "retiro" ? "" : form.direccion.value,
        comuna: delivery === "retiro" ? "" : form.comuna.value,
        region: delivery === "retiro" ? "" : form.region.value,
        deliveryMethod: delivery,
        paymentMethod: selectedPayment(),
        comment: delivery === "retiro" ? "" : form.comentario.value
      });
      if (!result.ok) {
        confirming = false;
        const map = {
          "Revisa el nombre.": ["nombre", 1],
          "Revisa el apellido.": ["apellido", 1],
          "Revisa el correo electrónico.": ["email", 1],
          "Revisa el teléfono.": ["telefono", 1],
          "Ingresa la dirección de entrega.": ["direccion", 2],
          "Elige región y comuna.": ["comuna", 2],
          "Elige un método de entrega.": ["entrega", 2],
          "Elige un método de pago demostrativo.": ["pago", 3]
        };
        const field = map[result.error];
        if (field) {
          showStep(field[1], false);
          setFieldError(field[0], result.error);
          focusInvalid();
        } else if (step === 4) {
          renderReview();
        }
        confirmBtn.disabled = false;
        DC_UI.toast(result.error, "error");
        renderSummary();
        return;
      }
      form.hidden = true;
      summary.hidden = true;
      okBox.hidden = false;
      document.getElementById("ok-code").textContent = result.order.code;
      document.getElementById("ok-total").textContent = DC.formatCLP(result.order.total);
      document.getElementById("ok-track").href = "seguimiento.html?codigo=" + encodeURIComponent(result.order.code);
      okBox.focus();
    }

    form.region.addEventListener("change", function () {
      fillComunas();
      setFieldError("comuna", "");
    });
    form.addEventListener("input", function (event) {
      if (event.target.name) setFieldError(event.target.name, "");
    });
    form.addEventListener("change", function (event) {
      paintChoices();
      if (event.target.name === "entrega") {
        toggleAddress();
        renderSummary();
        if (step === 4) renderReview();
      }
      if (event.target.name === "pago" && step === 4) renderReview();
    });
    form.addEventListener("click", function (event) {
      const edit = event.target.closest("[data-edit-step]");
      if (edit) {
        showStep(Number(edit.getAttribute("data-edit-step")), true);
        return;
      }
      const jump = event.target.closest("[data-goto]");
      if (!jump || jump.disabled) return;
      const target = Number(jump.getAttribute("data-goto"));
      if (target < step) retreat(target);
    });
    prevBtn.addEventListener("click", function () { retreat(); });
    nextBtn.addEventListener("click", advance);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (step < 4) advance();
      else placeOrder();
    });

    fillComunas();
    paintChoices();
    toggleAddress();
    showStep(1, false);
    DC.subscribe(function () {
      if (!okBox.hidden) return;
      renderSummary();
      if (step === 4 && !form.hidden) renderReview();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
