(function () {
  "use strict";

  const decimal = new Intl.NumberFormat("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const dateFormat = new Intl.DateTimeFormat("es-CL", { dateStyle: "medium" });

  function stars(rating) {
    return '<span class="product-review-stars" aria-hidden="true" style="--review-fill:' + (rating * 20) + '%">' +
      '<span>★★★★★</span><span class="product-review-stars-fill">★★★★★</span></span>';
  }

  function init() {
    const section = document.getElementById("resenas-producto");
    const id = new URLSearchParams(location.search).get("id");
    if (!section || !DC.getProduct(id)) return;

    const summary = section.querySelector("#review-summary");
    const list = section.querySelector("#review-list");
    const demoNotice = section.querySelector("#review-demo");
    const result = section.querySelector("#review-result");
    const write = section.querySelector("#write-review");
    const login = section.querySelector("#review-login");
    const form = section.querySelector("#escribir-resena");
    const error = section.querySelector("#review-error");
    const escape = DC_UI.escapeHtml;

    login.querySelector("a").href = "cuenta.html?modo=acceso&producto=" + encodeURIComponent(id);

    function renderReviews() {
      const reviews = DC.getProductReviews(id);
      demoNotice.hidden = !reviews.some(function (review) { return review.demo; });
      if (!reviews.length) {
        summary.textContent = "0 reseñas";
        list.innerHTML = '<p class="panel">Este producto todavía no tiene reseñas.</p>';
        return;
      }

      const average = reviews.reduce(function (sum, review) { return sum + review.rating; }, 0) / reviews.length;
      const count = reviews.length + (reviews.length === 1 ? " reseña" : " reseñas");
      summary.innerHTML = stars(average) + '<strong>' + decimal.format(average) + ' de 5</strong><span class="note">' + count + '</span>';
      list.innerHTML = '<div class="product-review-list">' + reviews.map(function (review) {
        const date = new Date(review.createdAt);
        const dateText = Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
        return '<article class="card product-review-card">' +
          '<div class="product-review-byline"><h3>' + escape(review.authorName) + '</h3>' +
            (review.demo ? '<span class="tag">Demostración</span>' : '') +
            (dateText ? '<time class="note" datetime="' + escape(review.createdAt) + '">' + escape(dateText) + '</time>' : '') +
          '</div>' +
          '<p class="product-review-score">' + stars(review.rating) + '<span class="sr-only">Valoración: ' + review.rating + ' de 5 estrellas</span></p>' +
          '<p class="product-review-comment">' + escape(review.comment) + '</p></article>';
      }).join("") + '</div>';
    }

    function showEditor(open) {
      const signedIn = Boolean(DC.getDemoAccount());
      write.setAttribute("aria-expanded", String(open));
      form.hidden = !open || !signedIn;
      login.hidden = !open || signedIn;
      if (open) (signedIn ? form.elements.rating : login).focus();
      else write.focus();
    }

    function setFieldError(name, message) {
      const field = form.elements[name];
      form.querySelector('[data-error-for="' + name + '"]').textContent = message;
      if (message) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }

    write.addEventListener("click", function () {
      result.textContent = "";
      showEditor(write.getAttribute("aria-expanded") !== "true");
    });
    section.querySelector("#cancel-review").addEventListener("click", function () { showEditor(false); });
    form.addEventListener("input", function (event) {
      if (event.target.name) setFieldError(event.target.name, "");
      error.hidden = true;
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      setFieldError("rating", "");
      setFieldError("comment", "");
      error.hidden = true;

      const published = DC.publishProductReview(id, { rating: form.elements.rating.value, comment: form.elements.comment.value });
      if (published.requiresLogin) {
        showEditor(true);
      } else if (published.fields) {
        Object.keys(published.fields).forEach(function (name) { setFieldError(name, published.fields[name]); });
        form.querySelector('[aria-invalid="true"]').focus();
      } else if (!published.ok) {
        error.textContent = published.error;
        error.hidden = false;
      } else {
        form.reset();
        renderReviews();
        showEditor(false);
        result.textContent = "Tu reseña se guardó en este navegador.";
      }
    });

    renderReviews();
    section.hidden = false;
    if (location.hash === "#escribir-resena") showEditor(true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
