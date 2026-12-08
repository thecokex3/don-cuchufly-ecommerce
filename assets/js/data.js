/* Datos de demostración de la maqueta Don Cuchuflí.
   Precios, stock, clientes, pedidos y opiniones son ficticios.
   No representan el catálogo, la historia ni la operación real. */
(function () {
  "use strict";

  const STORAGE_KEY = "don-cuchufli-demo-v1";
  const SHIPPING_COST = 3490;
  const FREE_SHIPPING_FROM = 25000;
  const PERSON_NAME_PATTERN = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’\- ]{2,40}$/;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PASSWORD_ITERATIONS = 600000;
  const REVIEW_COMMENT_LIMIT = 500;

  const config = {
    name: "Don Cuchuflí",
    slogan: "El sabor de la tradición",
    instagram: "https://www.instagram.com/doncuchufli/",
    instagramHandle: "@doncuchufli",
    threads: "https://www.threads.com/@doncuchufli",
    whatsappPublicLink: "https://wa.link/ta39pp",
    categoryLine: "Barquillos y cuchuflís · Santiago",
    bioQuote: "3 generaciones y más de 70 años de tradición."
  };

  // Una futura fuente debe adaptar sus opiniones a este formato y aportar su atribución en el aviso.
  const homeReviews = {
    notice: "Ejemplos de demostración. Los nombres, comentarios y valoraciones son ficticios.",
    items: [
      { authorName: "Lucía", comment: "Me gustó el contraste entre el barquillo crujiente y el relleno de manjar.", rating: 5 },
      { authorName: "Mateo", comment: "Llevé la caja surtida para compartir. Cada persona terminó con un sabor favorito.", rating: 5 },
      { authorName: "Sofía", comment: "Mis favoritos fueron los bañados en chocolate. Los habría preferido un poco menos dulces.", rating: 4 }
    ]
  };

  const categories = [
    { id: "clasicos", name: "Clásicos" },
    { id: "chocolate", name: "Bañados en chocolate" },
    { id: "regalos", name: "Cajas de regalo" },
    { id: "barquillos", name: "Barquillos" },
    { id: "corporativo", name: "Regalos corporativos" }
  ];

  const statuses = [
    { id: "recibido", label: "Pedido recibido" },
    { id: "confirmado", label: "Pedido confirmado" },
    { id: "preparacion", label: "En preparación" },
    { id: "enviado", label: "Enviado" },
    { id: "entregado", label: "Entregado" }
  ];

  const paymentMethods = [
    { id: "transferencia", name: "Transferencia simulada" },
    { id: "tarjeta", name: "Tarjeta simulada, sin cargo" },
    { id: "contraentrega", name: "Pago al recibir, simulado" }
  ];

  const deliveryMethods = [
    {
      id: "despacho",
      name: "Despacho a domicilio (simulado)",
      detail: "Regla de demostración: $3.490. Sin costo desde $25.000. No es una tarifa real ni hay un transportista integrado."
    },
    {
      id: "retiro",
      name: "Retiro coordinado (simulado)",
      detail: "La maqueta no publica dirección ni horario. El punto de retiro queda pendiente de confirmación del emprendimiento."
    }
  ];

  const provisionalImages = [
    { src: "assets/img/prod-manjar.jpg", label: "Cuchuflí de manjar (provisional)" },
    { src: "assets/img/prod-chocolate.jpg", label: "Bañado en chocolate (provisional)" },
    { src: "assets/img/prod-blanco.jpg", label: "Chocolate blanco (provisional)" },
    { src: "assets/img/prod-surtido.jpg", label: "Caja surtida (provisional)" },
    { src: "assets/img/prod-barquillo.jpg", label: "Barquillos (provisional)" },
    { src: "assets/img/prod-regalo.jpg", label: "Caja de regalo (provisional)" },
    { src: "assets/img/prod-corporativo.jpg", label: "Caja corporativa (provisional)" },
    { src: "assets/img/prod-unidad.jpg", label: "Unidad (provisional)" },
    { src: "assets/img/hero-cuchuflis.jpg", label: "Conjunto (provisional)" }
  ];

  const regions = [
    { name: "Arica y Parinacota", comunas: ["Arica", "Putre", "Camarones"] },
    { name: "Tarapacá", comunas: ["Iquique", "Alto Hospicio", "Pozo Almonte"] },
    { name: "Antofagasta", comunas: ["Antofagasta", "Calama", "Tocopilla", "Mejillones"] },
    { name: "Atacama", comunas: ["Copiapó", "Vallenar", "Caldera"] },
    { name: "Coquimbo", comunas: ["La Serena", "Coquimbo", "Ovalle", "Illapel"] },
    { name: "Valparaíso", comunas: ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana", "San Antonio", "Quillota", "Concón"] },
    {
      name: "Metropolitana de Santiago",
      comunas: ["Santiago", "Puente Alto", "Maipú", "La Florida", "Las Condes", "Providencia", "Ñuñoa", "San Bernardo", "Peñalolén", "La Reina", "Vitacura", "Recoleta", "Independencia", "Estación Central", "Quilicura", "Pudahuel", "Macul", "San Miguel", "La Cisterna", "El Bosque", "Lo Barnechea", "Huechuraba", "Cerrillos", "La Pintana", "San Joaquín"]
    },
    { name: "Libertador General Bernardo O'Higgins", comunas: ["Rancagua", "San Fernando", "Rengo", "Machalí", "Santa Cruz"] },
    { name: "Maule", comunas: ["Talca", "Curicó", "Linares", "Constitución", "Cauquenes"] },
    { name: "Ñuble", comunas: ["Chillán", "Chillán Viejo", "San Carlos"] },
    { name: "Biobío", comunas: ["Concepción", "Talcahuano", "Los Ángeles", "Chiguayante", "San Pedro de la Paz", "Coronel"] },
    { name: "La Araucanía", comunas: ["Temuco", "Padre Las Casas", "Villarrica", "Pucón", "Angol"] },
    { name: "Los Ríos", comunas: ["Valdivia", "La Unión", "Río Bueno", "Panguipulli"] },
    { name: "Los Lagos", comunas: ["Puerto Montt", "Osorno", "Castro", "Puerto Varas", "Ancud"] },
    { name: "Aysén del General Carlos Ibáñez del Campo", comunas: ["Coyhaique", "Puerto Aysén", "Chile Chico"] },
    { name: "Magallanes y de la Antártica Chilena", comunas: ["Punta Arenas", "Puerto Natales", "Porvenir"] }
  ];

  const listeners = new Set();
  let state = null;
  let emitting = false;

  function hoursAgo(hours) {
    return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  }

  function buildProductReviewSeed() {
    return [
      { productId: "cuchufli-manjar", authorName: "Antonia", rating: 5, comment: "Me gustó el barquillo crujiente y el relleno de manjar.", createdAt: hoursAgo(48), demo: true },
      { productId: "cuchufli-manjar", authorName: "Nicolás", rating: 4, comment: "Fue un buen acompañamiento para el café. Lo preferiría un poco menos dulce.", createdAt: hoursAgo(96), demo: true },
      { productId: "caja-surtida", authorName: "Valentina", rating: 5, comment: "La llevé para compartir y pudimos probar sabores distintos.", createdAt: hoursAgo(72), demo: true }
    ];
  }

  function productDefs() {
    return [
      {
        id: "cuchufli-manjar",
        name: "Cuchuflí de manjar",
        category: "clasicos",
        price: 5900,
        format: "Caja de 12 unidades",
        stock: 40,
        lowStock: 8,
        available: true,
        featured: true,
        image: "assets/img/prod-manjar.jpg",
        description: "Oblea enrollada y crocante, rellena con manjar. Formato de referencia para una caja de once. Producto y precio demostrativos, no son un código oficial."
      },
      {
        id: "cuchufli-chocolate",
        name: "Cuchuflí bañado en chocolate",
        category: "chocolate",
        price: 7900,
        format: "Caja de 12 unidades",
        stock: 24,
        lowStock: 8,
        available: true,
        featured: true,
        image: "assets/img/prod-chocolate.jpg",
        description: "Cuchuflí de manjar con un extremo bañado en chocolate. Formato habitual en Chile. Precio de demostración."
      },
      {
        id: "cuchufli-blanco",
        name: "Cuchuflí con chocolate blanco",
        category: "chocolate",
        price: 7900,
        format: "Caja de 12 unidades",
        stock: 7,
        lowStock: 8,
        available: true,
        featured: false,
        image: "assets/img/prod-blanco.jpg",
        description: "Variante demostrativa con cobertura de chocolate blanco y relleno de manjar. No forma parte de un catálogo oficial."
      },
      {
        id: "caja-surtida",
        name: "Caja surtida de cuchuflís",
        category: "regalos",
        price: 12990,
        format: "Caja de 18 unidades",
        stock: 18,
        lowStock: 6,
        available: true,
        featured: true,
        image: "assets/img/prod-surtido.jpg",
        description: "Mezcla de referencia entre cuchuflís de manjar y bañados en chocolate, pensada para regalar. Contenido y precio demostrativos."
      },
      {
        id: "barquillo-manjar",
        name: "Barquillo relleno de manjar",
        category: "barquillos",
        price: 4500,
        format: "Bolsa de 10 unidades",
        stock: 30,
        lowStock: 8,
        available: true,
        featured: false,
        image: "assets/img/prod-barquillo.jpg",
        description: "Barquillo de oblea relleno con manjar. Se incluye porque el perfil oficial se presenta como barquillos y cuchuflís. Formato demostrativo."
      },
      {
        id: "caja-regalo",
        name: "Caja de regalo para compartir",
        category: "regalos",
        price: 15990,
        format: "Caja de presentación",
        stock: 14,
        lowStock: 5,
        available: true,
        featured: true,
        image: "assets/img/prod-regalo.jpg",
        description: "Caja de referencia para regalo, alineada con las cajas que el emprendimiento menciona en Instagram. El armado real no está definido en esta maqueta."
      },
      {
        id: "caja-corporativa",
        name: "Caja corporativa demostrativa",
        category: "corporativo",
        price: 24990,
        format: "Set de referencia",
        stock: 6,
        lowStock: 6,
        available: true,
        featured: false,
        image: "assets/img/prod-corporativo.jpg",
        description: "Formato de ejemplo para regalos de empresa. La personalización con logo del cliente no está operativa en la maqueta."
      },
      {
        id: "cuchufli-unidad",
        name: "Cuchuflí tradicional por unidad",
        category: "clasicos",
        price: 700,
        format: "Unidad",
        stock: 100,
        lowStock: 15,
        available: true,
        featured: false,
        image: "assets/img/prod-unidad.jpg",
        description: "Un cuchuflí de manjar, al paso. Precio unitario solo para la simulación de compra."
      }
    ];
  }

  function buildSeed() {
    const products = productDefs().map(function (item) {
      return Object.assign({}, item);
    });
    const customers = [
      { id: "c1", nombre: "Ana", apellido: "Morales", email: "ana.morales@demo.local", telefono: "56900000001", direccion: "Pasaje de la Maqueta 120, depto. 4", comuna: "Puente Alto", region: "Metropolitana de Santiago", ficticio: true },
      { id: "c2", nombre: "Pedro", apellido: "Soto", email: "pedro.soto@demo.local", telefono: "56900000002", direccion: "Calle Demostración 45", comuna: "Maipú", region: "Metropolitana de Santiago", ficticio: true },
      { id: "c3", nombre: "Camila", apellido: "Rojas", email: "camila.rojas@demo.local", telefono: "56900000003", direccion: "Avenida de la Once 890", comuna: "La Florida", region: "Metropolitana de Santiago", ficticio: true },
      { id: "c4", nombre: "Javier", apellido: "Muñoz", email: "javier.munoz@demo.local", telefono: "56900000004", direccion: "Retiro coordinado. Sin dirección de despacho.", comuna: "Santiago", region: "Metropolitana de Santiago", ficticio: true },
      { id: "c5", nombre: "Lorena", apellido: "Díaz", email: "lorena.diaz@demo.local", telefono: "56900000005", direccion: "Pasaje Ficticio 15, oficina 2", comuna: "Ñuñoa", region: "Metropolitana de Santiago", ficticio: true }
    ];

    function byId(id) {
      return products.find(function (p) { return p.id === id; });
    }

    function makeItems(pairs) {
      return pairs.map(function (pair) {
        const p = byId(pair[0]);
        return { productId: p.id, name: p.name, price: p.price, qty: pair[1], image: p.image, format: p.format };
      });
    }

    function makeOrder(base, pairs) {
      const items = makeItems(pairs);
      const subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
      const deliveryCost = base.deliveryMethod === "retiro" || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
      const customer = customers.find(function (c) { return c.id === base.customerId; });
      return Object.assign({}, base, {
        items: items,
        subtotal: subtotal,
        deliveryCost: deliveryCost,
        total: subtotal + deliveryCost,
        customer: Object.assign({}, customer),
        comment: base.comment || "",
        demo: true
      });
    }

    const orders = [
      makeOrder({
        code: "DC-2401",
        createdAt: hoursAgo(140),
        status: "entregado",
        customerId: "c1",
        deliveryMethod: "despacho",
        paymentMethod: "transferencia",
        statusHistory: [
          { status: "recibido", date: hoursAgo(140) },
          { status: "confirmado", date: hoursAgo(120) },
          { status: "preparacion", date: hoursAgo(96) },
          { status: "enviado", date: hoursAgo(60) },
          { status: "entregado", date: hoursAgo(24) }
        ]
      }, [["cuchufli-manjar", 2], ["cuchufli-unidad", 6]]),
      makeOrder({
        code: "DC-2402",
        createdAt: hoursAgo(70),
        status: "enviado",
        customerId: "c2",
        deliveryMethod: "despacho",
        paymentMethod: "tarjeta",
        statusHistory: [
          { status: "recibido", date: hoursAgo(70) },
          { status: "confirmado", date: hoursAgo(60) },
          { status: "preparacion", date: hoursAgo(40) },
          { status: "enviado", date: hoursAgo(18) }
        ]
      }, [["caja-regalo", 1]]),
      makeOrder({
        code: "DC-2403",
        createdAt: hoursAgo(40),
        status: "preparacion",
        customerId: "c3",
        deliveryMethod: "despacho",
        paymentMethod: "contraentrega",
        statusHistory: [
          { status: "recibido", date: hoursAgo(40) },
          { status: "confirmado", date: hoursAgo(30) },
          { status: "preparacion", date: hoursAgo(8) }
        ]
      }, [["cuchufli-chocolate", 2], ["barquillo-manjar", 1]]),
      makeOrder({
        code: "DC-2404",
        createdAt: hoursAgo(20),
        status: "confirmado",
        customerId: "c4",
        deliveryMethod: "retiro",
        paymentMethod: "transferencia",
        statusHistory: [
          { status: "recibido", date: hoursAgo(20) },
          { status: "confirmado", date: hoursAgo(10) }
        ]
      }, [["caja-corporativa", 1]]),
      makeOrder({
        code: "DC-2405",
        createdAt: hoursAgo(2),
        status: "recibido",
        customerId: "c5",
        deliveryMethod: "despacho",
        paymentMethod: "transferencia",
        comment: "Pedido ficticio para mostrar un regalo corporativo.",
        statusHistory: [{ status: "recibido", date: hoursAgo(2) }]
      }, [["caja-surtida", 2], ["cuchufli-manjar", 1]])
    ];

    const movements = [];
    products.forEach(function (product) {
      movements.push({
        id: "m-ini-" + product.id,
        productId: product.id,
        productName: product.name,
        type: "ingreso",
        delta: product.stock,
        stockAfter: product.stock,
        reason: "Carga inicial de demostración",
        date: hoursAgo(500)
      });
    });

    orders.forEach(function (order) {
      order.items.forEach(function (item) {
        const product = byId(item.productId);
        product.stock -= item.qty;
        movements.push({
          id: "m-" + order.code + "-" + item.productId,
          productId: product.id,
          productName: product.name,
          type: "venta",
          delta: -item.qty,
          stockAfter: product.stock,
          reason: "Venta simulada " + order.code,
          date: order.createdAt
        });
      });
    });

    return {
      version: 1,
      products: products,
      customers: customers,
      orders: orders,
      movements: movements,
      cart: [],
      accounts: [],
      sessionAccountId: null,
      productReviews: buildProductReviewSeed(),
      settings: { whatsappNumber: "" }
    };
  }

  function persist(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch (err) {
      /* La maqueta sigue funcionando en memoria si el navegador bloquea el almacenamiento. */
      return false;
    }
  }

  function emit() {
    if (emitting) return;
    emitting = true;
    listeners.forEach(function (fn) {
      try { fn(state); } catch (err) { console.error(err); }
    });
    emitting = false;
  }

  function load() {
    if (state) return state;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && Array.isArray(parsed.products) && Array.isArray(parsed.orders) && Array.isArray(parsed.cart)) {
          state = parsed;
          state.customers = state.customers || [];
          state.movements = state.movements || [];
          state.settings = state.settings || { whatsappNumber: "" };
          state.accounts = Array.isArray(state.accounts) ? state.accounts : [];
          state.sessionAccountId = typeof state.sessionAccountId === "string" ? state.sessionAccountId : null;
          if (!Array.isArray(state.productReviews)) state.productReviews = buildProductReviewSeed();
          return state;
        }
      }
    } catch (err) {
      state = null;
    }
    state = buildSeed();
    persist(state);
    return state;
  }

  function save(next) {
    state = next;
    persist(state);
    emit();
  }

  function reset() {
    state = buildSeed();
    persist(state);
    emit();
    return state;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return function () { listeners.delete(fn); };
  }

  function formatCLP(value) {
    const amount = Math.round(Number(value) || 0);
    const body = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return "$" + body;
  }

  function formatPhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("56")) {
      return "+56 " + digits.slice(2, 3) + " " + digits.slice(3, 7) + " " + digits.slice(7);
    }
    if (digits.length === 9 && digits.startsWith("9")) {
      return "+56 " + digits.slice(0, 1) + " " + digits.slice(1, 5) + " " + digits.slice(5);
    }
    return value || "";
  }

  function categoryName(id) {
    const found = categories.find(function (item) { return item.id === id; });
    return found ? found.name : "General";
  }

  function statusLabel(id) {
    if (id === "anulado") return "Anulado";
    const found = statuses.find(function (item) { return item.id === id; });
    return found ? found.label : id;
  }

  function paymentLabel(id) {
    const found = paymentMethods.find(function (item) { return item.id === id; });
    return found ? found.name : id;
  }

  function deliveryLabel(id) {
    const found = deliveryMethods.find(function (item) { return item.id === id; });
    return found ? found.name : id;
  }

  function deliveryCost(subtotal, method) {
    if (method === "retiro") return 0;
    if (subtotal >= FREE_SHIPPING_FROM) return 0;
    return SHIPPING_COST;
  }

  function getProduct(id) {
    return load().products.find(function (item) { return item.id === id; }) || null;
  }

  function getCartDetailed() {
    const current = load();
    return current.cart.map(function (line) {
      const product = current.products.find(function (item) { return item.id === line.productId; }) || null;
      const price = product ? product.price : 0;
      return {
        productId: line.productId,
        qty: line.qty,
        product: product,
        name: product ? product.name : "Producto no disponible",
        price: price,
        image: product ? product.image : "",
        format: product ? product.format : "",
        lineTotal: price * line.qty,
        ok: !!(product && product.available && line.qty <= product.stock && product.stock > 0)
      };
    });
  }

  function cartCount() {
    return load().cart.reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function cartSubtotal() {
    return getCartDetailed().reduce(function (sum, line) {
      return line.product ? sum + line.lineTotal : sum;
    }, 0);
  }

  function cartIssues() {
    const current = load();
    const issues = [];
    if (!current.cart.length) issues.push("El carro está vacío.");
    current.cart.forEach(function (line) {
      const product = current.products.find(function (item) { return item.id === line.productId; });
      if (!product || !product.available) {
        issues.push("Hay un producto del carro que ya no está disponible.");
      } else if (line.qty > product.stock) {
        issues.push(product.name + ": solo quedan " + product.stock + " unidades en la simulación.");
      }
    });
    return issues;
  }

  function addToCart(productId, qty) {
    qty = Math.round(Number(qty) || 1);
    if (qty < 1) return { ok: false, error: "La cantidad debe ser al menos 1." };
    const current = load();
    const product = current.products.find(function (item) { return item.id === productId; });
    if (!product || !product.available) {
      return { ok: false, error: "Este producto no está disponible en la simulación." };
    }
    const line = current.cart.find(function (item) { return item.productId === productId; });
    const nextQty = (line ? line.qty : 0) + qty;
    if (nextQty > product.stock) {
      const message = product.stock > 0
        ? "Solo quedan " + product.stock + " unidades de " + product.name + " en la simulación."
        : product.name + " está sin stock en la simulación.";
      return { ok: false, error: message };
    }
    if (line) line.qty = nextQty;
    else current.cart.push({ productId: productId, qty: qty });
    save(current);
    return { ok: true };
  }

  function setCartQty(productId, qty) {
    qty = Math.round(Number(qty) || 0);
    const current = load();
    const line = current.cart.find(function (item) { return item.productId === productId; });
    if (!line) return { ok: false, error: "Ese producto no está en el carro." };
    if (qty <= 0) {
      current.cart = current.cart.filter(function (item) { return item.productId !== productId; });
      save(current);
      return { ok: true };
    }
    const product = current.products.find(function (item) { return item.id === productId; });
    if (product && qty > product.stock) {
      return { ok: false, error: "Solo quedan " + product.stock + " unidades en la simulación." };
    }
    line.qty = qty;
    save(current);
    return { ok: true };
  }

  function removeFromCart(productId) {
    const current = load();
    current.cart = current.cart.filter(function (item) { return item.productId !== productId; });
    save(current);
    return { ok: true };
  }

  function clearCart() {
    const current = load();
    current.cart = [];
    save(current);
  }

  function pushMovement(current, product, delta, type, reason) {
    product.stock += delta;
    current.movements.push({
      id: "m-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      productId: product.id,
      productName: product.name,
      type: type,
      delta: delta,
      stockAfter: product.stock,
      reason: reason,
      date: new Date().toISOString()
    });
  }

  function nextCode(orders) {
    let max = 2400;
    orders.forEach(function (order) {
      const num = parseInt(String(order.code).replace(/\D/g, ""), 10);
      if (num > max) max = num;
    });
    return "DC-" + String(max + 1);
  }

  function cleanPerson(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
  }

  function normalizeEmail(value) {
    return String(value || "").trim().toLowerCase();
  }

  function activeAccount(current) {
    if (!current.sessionAccountId) return null;
    return current.accounts.find(function (account) { return account.id === current.sessionAccountId; }) || null;
  }

  function getDemoAccount() {
    const account = activeAccount(load());
    if (!account) return null;
    return { nombre: account.nombre, apellido: account.apellido, email: account.email };
  }

  function getDemoAccountOrders() {
    const current = load();
    const account = activeAccount(current);
    if (!account) return [];
    return current.orders.filter(function (order) { return order.accountId === account.id; })
      .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  function saveAccountChanges(changes) {
    const next = Object.assign({}, load(), changes);
    if (!persist(next)) {
      return { ok: false, error: "El navegador bloqueó el almacenamiento local de la cuenta." };
    }
    state = next;
    emit();
    return { ok: true };
  }

  function canUseDemoAuth() {
    return Boolean(window.crypto?.subtle);
  }

  function toHex(bytes) {
    return Array.from(bytes, function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
  }

  async function deriveDemoVerifier(password, salt) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: salt, iterations: PASSWORD_ITERATIONS, hash: "SHA-256" }, key, 256);
    return toHex(new Uint8Array(bits));
  }

  async function registerDemoAccount(input) {
    const nombre = cleanPerson(input.nombre);
    const apellido = cleanPerson(input.apellido);
    const email = normalizeEmail(input.email);
    const password = String(input.password || "");
    const errors = {};
    if (!PERSON_NAME_PATTERN.test(nombre)) errors.nombre = "Ingresa un nombre de 2 a 40 caracteres.";
    if (!PERSON_NAME_PATTERN.test(apellido)) errors.apellido = "Ingresa un apellido de 2 a 40 caracteres.";
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = "Ingresa un correo electrónico válido.";
    if (password.length < 8 || password.length > 128) errors.password = "Usa entre 8 y 128 caracteres.";
    if (!input.confirmPassword) errors.confirmPassword = "Repite tu contraseña.";
    else if (password !== input.confirmPassword) errors.confirmPassword = "Las contraseñas deben coincidir.";
    if (Object.keys(errors).length) return { ok: false, fields: errors };

    if (load().accounts.some(function (account) { return account.email === email; })) {
      return { ok: false, fields: { email: "Ya existe una cuenta con este correo." } };
    }
    if (!canUseDemoAuth()) return { ok: false, error: "Abre la tienda desde localhost o HTTPS para usar la cuenta de demostración." };

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const verifier = await deriveDemoVerifier(password, salt);
    const current = load();
    if (current.accounts.some(function (account) { return account.email === email; })) {
      return { ok: false, fields: { email: "Ya existe una cuenta con este correo." } };
    }
    const account = {
      id: toHex(crypto.getRandomValues(new Uint8Array(16))),
      nombre: nombre,
      apellido: apellido,
      email: email,
      salt: toHex(salt),
      verifier: verifier
    };
    return saveAccountChanges({ accounts: current.accounts.concat(account), sessionAccountId: account.id });
  }

  async function loginDemoAccount(input) {
    const email = normalizeEmail(input.email);
    const password = String(input.password || "");
    const errors = {};
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = "Ingresa un correo electrónico válido.";
    if (!password || password.length > 128) errors.password = "Ingresa tu contraseña de demostración.";
    if (Object.keys(errors).length) return { ok: false, fields: errors };
    if (!canUseDemoAuth()) return { ok: false, error: "Abre la tienda desde localhost o HTTPS para usar la cuenta de demostración." };

    const invalidCredentials = { ok: false, error: "El correo o la contraseña no coinciden." };
    const account = load().accounts.find(function (entry) { return entry.email === email; });
    if (!account || !/^[0-9a-f]{32}$/.test(account.salt)) return invalidCredentials;
    const salt = Uint8Array.from(account.salt.match(/../g), function (byte) { return parseInt(byte, 16); });
    if (await deriveDemoVerifier(password, salt) !== account.verifier || !load().accounts.includes(account)) {
      return invalidCredentials;
    }
    return saveAccountChanges({ sessionAccountId: account.id });
  }

  function logoutDemoAccount() {
    return saveAccountChanges({ sessionAccountId: null });
  }

  function getProductReviews(productId) {
    return load().productReviews.filter(function (review) { return review.productId === productId; })
      .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  function publishProductReview(productId, input) {
    const current = load();
    const account = activeAccount(current);
    if (!account) return { ok: false, requiresLogin: true };
    if (!getProduct(productId)) return { ok: false, error: "Ese producto ya no está en el catálogo." };

    const rating = Number(input.rating);
    const comment = String(input.comment || "").trim();
    const fields = {};
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) fields.rating = "Elige una puntuación de 1 a 5 estrellas.";
    if (!comment) fields.comment = "Escribe un comentario sobre el producto.";
    else if (comment.length > REVIEW_COMMENT_LIMIT) fields.comment = "Usa un máximo de 500 caracteres.";
    if (Object.keys(fields).length) return { ok: false, fields: fields };

    const review = {
      productId: productId,
      authorName: account.nombre + " " + account.apellido,
      rating: rating,
      comment: comment,
      createdAt: new Date().toISOString(),
      demo: false
    };
    const next = Object.assign({}, current, { productReviews: current.productReviews.concat(review) });
    if (!persist(next)) return { ok: false, error: "El navegador bloqueó el almacenamiento de la reseña. Inténtalo de nuevo." };
    state = next;
    return { ok: true };
  }

  function createOrder(input) {
    const current = load();
    const issues = cartIssues();
    if (issues.length) return { ok: false, error: issues[0] };

    const nombre = cleanPerson(input.nombre);
    const apellido = cleanPerson(input.apellido);
    const email = normalizeEmail(input.email);
    const telefono = String(input.telefono || "").trim();
    const phoneDigits = telefono.replace(/\D/g, "");
    const direccion = String(input.direccion || "").trim();
    const comuna = String(input.comuna || "").trim();
    const regionName = String(input.region || "").trim();
    const deliveryMethod = input.deliveryMethod;
    const paymentMethod = input.paymentMethod;
    const comment = String(input.comment || "").trim().slice(0, 280);
    if (!PERSON_NAME_PATTERN.test(nombre)) return { ok: false, error: "Revisa el nombre." };
    if (!PERSON_NAME_PATTERN.test(apellido)) return { ok: false, error: "Revisa el apellido." };
    if (!EMAIL_PATTERN.test(email)) return { ok: false, error: "Revisa el correo electrónico." };
    if (phoneDigits.length < 8 || phoneDigits.length > 12) return { ok: false, error: "Revisa el teléfono." };
    if (!deliveryMethods.some(function (item) { return item.id === deliveryMethod; })) {
      return { ok: false, error: "Elige un método de entrega." };
    }
    if (!paymentMethods.some(function (item) { return item.id === paymentMethod; })) {
      return { ok: false, error: "Elige un método de pago demostrativo." };
    }
    if (deliveryMethod === "despacho") {
      const region = regions.find(function (item) { return item.name === regionName; });
      if (!region || region.comunas.indexOf(comuna) === -1) {
        return { ok: false, error: "Elige región y comuna." };
      }
      if (direccion.length < 5) {
        return { ok: false, error: "Ingresa la dirección de entrega." };
      }
    }

    const items = current.cart.map(function (line) {
      const product = current.products.find(function (item) { return item.id === line.productId; });
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        qty: line.qty,
        image: product.image,
        format: product.format
      };
    });
    const subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    const shipping = deliveryCost(subtotal, deliveryMethod);
    const now = new Date().toISOString();

    items.forEach(function (item) {
      const product = current.products.find(function (entry) { return entry.id === item.productId; });
      pushMovement(current, product, -item.qty, "venta", "Venta simulada pendiente de código");
    });

    let customer = current.customers.find(function (item) { return item.email === email; });
    if (!customer) {
      customer = {
        id: "c-" + Date.now(),
        ficticio: true,
        origen: "maqueta",
        createdAt: now
      };
      current.customers.unshift(customer);
    }
    Object.assign(customer, {
      nombre: nombre,
      apellido: apellido,
      email: email,
      telefono: phoneDigits,
      direccion: deliveryMethod === "retiro" && !direccion ? "Retiro coordinado. Sin dirección de despacho." : direccion,
      comuna: comuna,
      region: regionName
    });

    const order = {
      code: nextCode(current.orders),
      createdAt: now,
      status: "recibido",
      statusHistory: [{ status: "recibido", date: now }],
      customerId: customer.id,
      customer: Object.assign({}, customer),
      items: items,
      deliveryMethod: deliveryMethod,
      deliveryCost: shipping,
      paymentMethod: paymentMethod,
      comment: comment,
      subtotal: subtotal,
      total: subtotal + shipping,
      demo: true
    };
    const account = activeAccount(current);
    if (account) order.accountId = account.id;

    current.movements.forEach(function (movement) {
      if (movement.reason === "Venta simulada pendiente de código") {
        movement.reason = "Venta simulada " + order.code;
      }
    });

    current.orders.push(order);
    current.cart = [];
    save(current);
    return { ok: true, order: order };
  }

  function getOrder(code) {
    const key = String(code || "").trim().toUpperCase();
    if (!key) return null;
    return load().orders.find(function (order) { return order.code.toUpperCase() === key; }) || null;
  }

  function setOrderStatus(code, status) {
    const allowed = ["recibido", "confirmado", "preparacion", "enviado", "entregado", "anulado"];
    if (allowed.indexOf(status) === -1) return { ok: false, error: "Estado no válido." };
    const current = load();
    const order = current.orders.find(function (item) { return item.code.toUpperCase() === String(code).trim().toUpperCase(); });
    if (!order) return { ok: false, error: "Pedido no encontrado." };
    if (order.status === status) return { ok: true, order: order };

    if (status === "anulado" && order.status !== "anulado") {
      order.items.forEach(function (item) {
        const product = current.products.find(function (entry) { return entry.id === item.productId; });
        if (product) pushMovement(current, product, item.qty, "anulacion", "Anulación " + order.code);
      });
    }

    if (order.status === "anulado" && status !== "anulado") {
      const missing = order.items.some(function (item) {
        const product = current.products.find(function (entry) { return entry.id === item.productId; });
        return !product || product.stock < item.qty;
      });
      if (missing) return { ok: false, error: "No hay stock suficiente para reactivar el pedido." };
      order.items.forEach(function (item) {
        const product = current.products.find(function (entry) { return entry.id === item.productId; });
        pushMovement(current, product, -item.qty, "venta", "Reactivación " + order.code);
      });
    }

    order.status = status;
    order.statusHistory.push({ status: status, date: new Date().toISOString() });
    save(current);
    return { ok: true, order: order };
  }

  function updateStock(productId, newQty, reason) {
    const current = load();
    const product = current.products.find(function (item) { return item.id === productId; });
    if (!product) return { ok: false, error: "Producto no encontrado." };
    newQty = Math.round(Number(newQty));
    if (!Number.isFinite(newQty) || newQty < 0) return { ok: false, error: "El stock no puede ser negativo." };
    const delta = newQty - product.stock;
    if (delta !== 0) {
      pushMovement(current, product, delta, "ajuste", reason || "Ajuste manual de demostración");
    }
    save(current);
    return { ok: true, product: product };
  }

  function saveProduct(data) {
    const current = load();
    const name = cleanPerson(data.name);
    const description = String(data.description || "").trim();
    const price = Math.round(Number(data.price));
    const stock = Math.round(Number(data.stock));
    const lowStock = Math.round(Number(data.lowStock));
    const category = data.category;
    const format = String(data.format || "").trim() || "Formato demostrativo";
    const image = String(data.image || "").trim() || provisionalImages[0].src;
    if (name.length < 3) return { ok: false, error: "El nombre es muy corto." };
    if (description.length < 10) return { ok: false, error: "Agrega una descripción breve." };
    if (!categories.some(function (item) { return item.id === category; })) return { ok: false, error: "Elige una categoría." };
    if (!Number.isFinite(price) || price <= 0) return { ok: false, error: "Ingresa un precio válido en pesos." };
    if (!Number.isFinite(stock) || stock < 0) return { ok: false, error: "El stock no puede ser negativo." };
    if (!Number.isFinite(lowStock) || lowStock < 0) return { ok: false, error: "Revisa el umbral de stock bajo." };

    if (data.id) {
      const product = current.products.find(function (item) { return item.id === data.id; });
      if (!product) return { ok: false, error: "Producto no encontrado." };
      const delta = stock - product.stock;
      Object.assign(product, {
        name: name,
        description: description,
        price: price,
        category: category,
        format: format,
        image: image,
        lowStock: lowStock,
        available: !!data.available,
        featured: !!data.featured
      });
      if (delta !== 0) pushMovement(current, product, delta, "ajuste", "Ajuste al editar el producto");
      save(current);
      return { ok: true, product: product };
    }

    const product = {
      id: "p-" + Date.now(),
      name: name,
      description: description,
      price: price,
      category: category,
      format: format,
      image: image,
      lowStock: lowStock,
      available: !!data.available,
      featured: !!data.featured,
      stock: 0
    };
    current.products.unshift(product);
    if (stock > 0) pushMovement(current, product, stock, "ingreso", "Alta de producto demostrativo");
    save(current);
    return { ok: true, product: product };
  }

  function deleteProduct(id) {
    const current = load();
    const index = current.products.findIndex(function (item) { return item.id === id; });
    if (index === -1) return { ok: false, error: "Producto no encontrado." };
    current.products.splice(index, 1);
    current.cart = current.cart.filter(function (line) { return line.productId !== id; });
    save(current);
    return { ok: true };
  }

  function setWhatsapp(number) {
    const current = load();
    const raw = String(number || "").trim();
    if (!raw) {
      current.settings.whatsappNumber = "";
      save(current);
      return { ok: true, cleared: true };
    }
    const digits = raw.replace(/\D/g, "");
    let normalized = "";
    if (digits.length === 9 && digits.startsWith("9")) normalized = "56" + digits;
    else if (digits.length === 11 && digits.startsWith("569")) normalized = digits;
    else return { ok: false, error: "Usa un móvil chileno de 9 dígitos, por ejemplo 9 1234 5678. Déjalo vacío para volver al enlace de Instagram." };
    current.settings.whatsappNumber = normalized;
    save(current);
    return { ok: true, number: normalized };
  }

  function whatsappHref(message) {
    const digits = String(load().settings.whatsappNumber || "").replace(/\D/g, "");
    const text = message || "Hola, escribo desde la maqueta de Don Cuchuflí. Quiero hacer una consulta.";
    if (digits) return "https://wa.me/" + digits + "?text=" + encodeURIComponent(text);
    return config.whatsappPublicLink;
  }

  function sampleOrders() {
    return load().orders.slice().sort(function (a, b) {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }).slice(0, 5);
  }

  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY) location.reload();
  });

  window.addEventListener("pageshow", function (event) {
    if (!event.persisted || !state) return;
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const storedSession = stored?.sessionAccountId || null;
      const page = document.body.dataset.page;
      const reviewsChanged = page === "producto" && Array.isArray(stored?.productReviews) &&
        JSON.stringify(stored.productReviews) !== JSON.stringify(state.productReviews);
      if (storedSession !== state.sessionAccountId || (storedSession && page === "cuenta") || reviewsChanged) {
        location.reload();
      }
    } catch (err) {
      /* Sin almacenamiento local, las páginas pueden conservar su estado en memoria. */
    }
  });

  window.DC = {
    config: config,
    homeReviews: homeReviews,
    categories: categories,
    statuses: statuses,
    paymentMethods: paymentMethods,
    deliveryMethods: deliveryMethods,
    provisionalImages: provisionalImages,
    regions: regions,
    SHIPPING_COST: SHIPPING_COST,
    FREE_SHIPPING_FROM: FREE_SHIPPING_FROM,
    load: load,
    getState: load,
    reset: reset,
    subscribe: subscribe,
    canUseDemoAuth: canUseDemoAuth,
    getDemoAccount: getDemoAccount,
    getDemoAccountOrders: getDemoAccountOrders,
    registerDemoAccount: registerDemoAccount,
    loginDemoAccount: loginDemoAccount,
    logoutDemoAccount: logoutDemoAccount,
    getProductReviews: getProductReviews,
    publishProductReview: publishProductReview,
    formatCLP: formatCLP,
    formatPhone: formatPhone,
    categoryName: categoryName,
    statusLabel: statusLabel,
    paymentLabel: paymentLabel,
    deliveryLabel: deliveryLabel,
    deliveryCost: deliveryCost,
    getProduct: getProduct,
    getCartDetailed: getCartDetailed,
    cartCount: cartCount,
    cartSubtotal: cartSubtotal,
    cartIssues: cartIssues,
    addToCart: addToCart,
    setCartQty: setCartQty,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    createOrder: createOrder,
    getOrder: getOrder,
    setOrderStatus: setOrderStatus,
    updateStock: updateStock,
    saveProduct: saveProduct,
    deleteProduct: deleteProduct,
    setWhatsapp: setWhatsapp,
    whatsappHref: whatsappHref,
    sampleOrders: sampleOrders
  };
})();
