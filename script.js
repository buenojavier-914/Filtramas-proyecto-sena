const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const state = {
  products: [
    {
      id: createId(),
      name: "Embudo agrícola reforzado",
      category: "Embudos",
      price: 18000,
      stock: 25,
      description:
        "Embudo práctico para trasiego de líquidos y manejo de insumos.",
    },
    {
      id: createId(),
      name: "Collar de ganado ajustable",
      category: "Collares de ganado",
      price: 42000,
      stock: 12,
      description: "Collar resistente para identificación y manejo del ganado.",
    },
    {
      id: createId(),
      name: "Filtro para ordeño",
      category: "Filtros",
      price: 25000,
      stock: 18,
      description:
        "Filtro de alta calidad para procesos de ordeño y limpieza de leche.",
    },
    {
      id: createId(),
      name: "Filtro lineal de ordeño mecánico",
      category: "Ordeño mecánico",
      price: 89000,
      stock: 8,
      description:
        "Sistema lineal para ordeño mecánico con excelente flujo y filtrado.",
    },
  ],
  clients: [],
  cart: [],
  filter: "Todos",
};

const els = {
  productGrid: document.getElementById("productGrid"),
  clientTableBody: document.getElementById("clientTableBody"),
  cartContainer: document.getElementById("cartContainer"),
  categoryChips: document.getElementById("categoryChips"),
  toast: document.getElementById("toast"),
  totalProducts: document.getElementById("totalProducts"),
  totalClients: document.getElementById("totalClients"),
  totalCartItems: document.getElementById("totalCartItems"),
  cartTotal: document.getElementById("cartTotal"),
  cartCount: document.getElementById("cartCount"),
  cartGrandTotal: document.getElementById("cartGrandTotal"),
  clientForm: document.getElementById("clientForm"),
  productForm: document.getElementById("productForm"),
  clearCart: document.getElementById("clearCart"),
  clearClients: document.getElementById("clearClients"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  resetFilters: document.getElementById("resetFilters"),
};

const categories = [
  "Todos",
  "Embudos",
  "Collares de ganado",
  "Filtros",
  "Ordeño mecánico",
];

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 2200);
}

function formatMoney(value) {
  return currency.format(value);
}

function getFilteredProducts() {
  if (state.filter === "Todos") return state.products;
  return state.products.filter((product) => product.category === state.filter);
}

function renderChips() {
  els.categoryChips.innerHTML = "";
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `chip ${state.filter === category ? "active" : ""}`;
    button.textContent = category;
    button.addEventListener("click", () => {
      state.filter = category;
      renderChips();
      renderProducts();
      showToast(`Filtro aplicado: ${category}`);
    });
    els.categoryChips.appendChild(button);
  });
}

function renderProducts() {
  const products = getFilteredProducts();
  els.productGrid.innerHTML = "";

  if (!products.length) {
    els.productGrid.innerHTML =
      '<div class="empty">No hay productos en esta categoría.</div>';
    return;
  }

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product";
    card.innerHTML = `
          <div class="product-top">
            <div>
              <span class="badge">${product.category}</span>
              <h4 style="margin: 10px 0 6px;">${product.name}</h4>
            </div>
            <div class="price">${formatMoney(product.price)}</div>
          </div>
          <p>${product.description}</p>
          <div class="help">Inventario disponible: <strong>${product.stock}</strong></div>
          <button class="btn btn-primary" type="button">Agregar al carrito</button>
        `;

    card
      .querySelector("button")
      .addEventListener("click", () => addToCart(product.id));
    els.productGrid.appendChild(card);
  });
}

function renderClients() {
  els.clientTableBody.innerHTML = "";

  if (!state.clients.length) {
    els.clientTableBody.innerHTML = `
          <tr>
            <td colspan="4" class="empty">Aún no hay clientes guardados.</td>
          </tr>
        `;
    return;
  }

  state.clients.forEach((client) => {
    const row = document.createElement("tr");
    row.innerHTML = `
          <td>${client.name}</td>
          <td>${client.idNumber}</td>
          <td>${client.phone || "-"}</td>
          <td>${client.city || "-"}</td>
        `;
    els.clientTableBody.appendChild(row);
  });
}

function renderCart() {
  els.cartContainer.innerHTML = "";
  const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const grandTotal = state.cart.reduce(
    (sum, item) => sum + item.qty * item.price,
    0,
  );

  els.totalClients.textContent = state.clients.length;
  els.totalProducts.textContent = state.products.length;
  els.totalCartItems.textContent = totalItems;
  els.cartTotal.textContent = formatMoney(grandTotal);
  els.cartCount.textContent = totalItems;
  els.cartGrandTotal.textContent = formatMoney(grandTotal);

  if (!state.cart.length) {
    els.cartContainer.innerHTML =
      '<div class="empty">El carrito está vacío. Agrega un producto para iniciar la venta.</div>';
    return;
  }

  state.cart.forEach((item) => {
    const article = document.createElement("div");
    article.className = "cart-item";
    article.innerHTML = `
          <div>
            <h4>${item.name}</h4>
            <div class="cart-meta">${item.category} · ${formatMoney(item.price)} c/u</div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
            <div class="qty-controls">
              <button type="button" aria-label="Disminuir">-</button>
              <span>${item.qty}</span>
              <button type="button" aria-label="Aumentar">+</button>
            </div>
            <strong>${formatMoney(item.qty * item.price)}</strong>
            <button class="icon-btn" type="button" title="Eliminar">×</button>
          </div>
        `;

    const buttons = article.querySelectorAll("button");
    buttons[0].addEventListener("click", () => updateCartQty(item.id, -1));
    buttons[1].addEventListener("click", () => updateCartQty(item.id, 1));
    buttons[2].addEventListener("click", () => removeFromCart(item.id));
    els.cartContainer.appendChild(article);
  });
}

function syncCounters() {
  els.totalProducts.textContent = state.products.length;
  els.totalClients.textContent = state.clients.length;
  els.totalCartItems.textContent = state.cart.reduce(
    (sum, item) => sum + item.qty,
    0,
  );
  els.cartTotal.textContent = formatMoney(
    state.cart.reduce((sum, item) => sum + item.qty * item.price, 0),
  );
}

function addToCart(id) {
  const product = state.products.find((item) => item.id === id);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === id);
  if (existing) {
    if (existing.qty >= product.stock) {
      showToast("No hay más inventario disponible para este producto.");
      return;
    }
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      qty: 1,
      stock: product.stock,
    });
  }

  renderCart();
  showToast(`${product.name} agregado al carrito.`);
}

function updateCartQty(id, delta) {
  const item = state.cart.find((entry) => entry.id === id);
  if (!item) return;

  const product = state.products.find((entry) => entry.id === id);
  const maxQty = product ? product.stock : item.stock;
  const nextQty = item.qty + delta;

  if (nextQty < 1) {
    removeFromCart(id);
    return;
  }

  if (nextQty > maxQty) {
    showToast("Límite de inventario alcanzado.");
    return;
  }

  item.qty = nextQty;
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((item) => item.id !== id);
  renderCart();
  showToast("Producto eliminado del carrito.");
}

function addClient(client) {
  state.clients.unshift(client);
  renderClients();
  renderCart();
  showToast("Cliente guardado correctamente.");
}

function addProduct(product) {
  state.products.unshift(product);
  renderChips();
  renderProducts();
  renderCart();
  syncCounters();
  showToast("Producto agregado al catálogo.");
}

els.clientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(els.clientForm);
  addClient({
    name: formData.get("clientName").trim(),
    idNumber: formData.get("clientId").trim(),
    phone: formData.get("clientPhone").trim(),
    city: formData.get("clientCity").trim(),
    address: formData.get("clientAddress").trim(),
    notes: formData.get("clientNotes").trim(),
  });
  els.clientForm.reset();
});

els.productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("productName").value.trim();
  const category = document.getElementById("productCategory").value;
  const price = Number(document.getElementById("productPrice").value);
  const stock = Number(document.getElementById("productStock").value);
  const description = document
    .getElementById("productDescription")
    .value.trim();

  if (
    !name ||
    !category ||
    !description ||
    Number.isNaN(price) ||
    Number.isNaN(stock)
  ) {
    showToast("Completa todos los campos del producto.");
    return;
  }

  addProduct({
    id: createId(),
    name,
    category,
    price,
    stock,
    description,
  });

  els.productForm.reset();
  document.getElementById("productCategory").value = category;
  state.filter = "Todos";
  renderChips();
  renderProducts();
});

els.clearCart.addEventListener("click", () => {
  state.cart = [];
  renderCart();
  showToast("Carrito vaciado.");
});

els.clearClients.addEventListener("click", () => {
  state.clients = [];
  renderClients();
  renderCart();
  showToast("Clientes eliminados.");
});

els.checkoutBtn.addEventListener("click", () => {
  if (!state.cart.length) {
    showToast("Agrega productos al carrito primero.");
    return;
  }

  const total = state.cart.reduce(
    (sum, item) => sum + item.qty * item.price,
    0,
  );
  showToast(`Compra simulada por ${formatMoney(total)}.`);
});

els.resetFilters.addEventListener("click", () => {
  state.filter = "Todos";
  renderChips();
  renderProducts();
});

renderChips();
renderProducts();
renderClients();
renderCart();
syncCounters();
