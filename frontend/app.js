
// ========================================
// CloudCart - Serverless E-Commerce
// ========================================

const API_URL = "https://lwlpk1t6qf.execute-api.us-east-1.amazonaws.com";

// Session Management

let sessionId = localStorage.getItem("cloudcart_session");

if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("cloudcart_session", sessionId);
}

// Application State

let products = [];
let cart = [];
let activeCategory = "all";
let currentSlide = 0;
let cartBusy = false;
let toastTimer;

// DOM Elements

const $ = (id) => document.getElementById(id);

const productList = $("product-list");
const searchInput = $("search-input");
const categoryFilter = $("category-filter");
const sortFilter = $("sort-filter");
const cartDialog = $("cart-dialog");
const orderDialog = $("order-dialog");

// Utility Functions

function money(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function notify(message, type = "success") {
    const toast = $("toast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = `toast show ${type}`;

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

function categoryIcon(category) {
    const icons = {
        "Smartphones": "smartphone",
        "Laptops": "laptop",
        "Electronics": "headphones",
        "Fashion": "shirt",
        "Home Appliances": "refrigerator",
        "Smartwatches": "watch"
    };

    return icons[category] || "package";
}

function discount(product) {
    const original = Number(product.original_price);
    const price = Number(product.price);

    return original > price
        ? Math.round((original - price) / original * 100)
        : 0;
}

// AWS API Integration

async function api(path, method = "GET", body) {
    const options = { method };

    if (body !== undefined) {
        options.headers = {
            "Content-Type": "application/json"
        };

        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${path}`, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || data.error || `Request failed: ${response.status}`
        );
    }

    return data;
}

// Product Images

function productImage(product) {
    const icon = categoryIcon(product.category);

    return `
        <div class="image-fallback">
            <i data-lucide="${icon}"></i>
            <span>${escapeHTML(product.category || "Product")}</span>
        </div>
    `;
}

// Load Products

async function loadProducts() {
    try {
        const data = await api("/products");

        products = Array.isArray(data)
            ? data
            : data.products || data.items || [];

        renderProducts();

    } catch (error) {
        productList.innerHTML = `
            <div class="error-state">
                <i data-lucide="wifi-off"></i>
                <h3>Unable to load products</h3>
                <p>Please refresh the page and try again.</p>
            </div>
        `;

        refreshIcons();
        notify(error.message, "error");
    }
}

// Product Filtering and Sorting

function renderProducts() {
    const query = searchInput.value.trim().toLowerCase();

    let filtered = products.filter(product => {
        const matchesCategory =
            activeCategory === "all" ||
            product.category === activeCategory;

        const searchable = [
            product.name,
            product.brand,
            product.category
        ].join(" ").toLowerCase();

        return matchesCategory && searchable.includes(query);
    });

    switch (sortFilter.value) {
        case "price-low":
            filtered.sort((a, b) => Number(a.price) - Number(b.price));
            break;

        case "price-high":
            filtered.sort((a, b) => Number(b.price) - Number(a.price));
            break;

        case "discount":
            filtered.sort((a, b) => discount(b) - discount(a));
            break;

        case "name":
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }

    $("section-title").textContent =
        activeCategory === "all"
            ? "Explore Our Products"
            : activeCategory;

    $("product-count").textContent =
        `Showing ${filtered.length} of ${products.length} products`;

    if (!filtered.length) {
        productList.innerHTML = `
            <div class="empty-state">
                <i data-lucide="search-x"></i>
                <h3>No products found</h3>
                <p>Try a different search or category.</p>
            </div>
        `;

        refreshIcons();
        return;
    }

    productList.innerHTML = filtered.map(product => {
        const off = discount(product);
        const inStock = Number(product.stock) > 0;

        return `
            <article class="product-card">

                <div class="product-image">

                    ${off > 0 ? `
                        <span class="discount-badge">
                            ${off}% OFF
                        </span>
                    ` : ""}

                    ${productImage(product)}

                </div>

                <div class="product-info">

                    <span class="product-brand">
                        ${escapeHTML(product.brand || product.category)}
                    </span>

                    <h3 class="product-name">
                        ${escapeHTML(product.name)}
                    </h3>

                    ${product.rating ? `
                        <span class="rating" title="Demo rating">
                            ${escapeHTML(product.rating)}
                            <i data-lucide="star"></i>
                        </span>
                    ` : ""}

                    <div class="price-row">

                        <span class="price">
                            ${money(product.price)}
                        </span>

                        ${off > 0 ? `
                            <span class="original-price">
                                ${money(product.original_price)}
                            </span>
                        ` : ""}

                    </div>

                    <span class="stock ${inStock ? "" : "out-of-stock"}">
                        ${inStock ? "In Stock" : "Out of Stock"}
                    </span>

                    <button
                        class="add-to-cart"
                        data-add="${escapeHTML(product.product_id)}"
                        ${inStock && !cartBusy ? "" : "disabled"}
                    >
                        <i data-lucide="shopping-cart"></i>
                        ${inStock ? "Add to Cart" : "Unavailable"}
                    </button>

                </div>

            </article>
        `;
    }).join("");

    refreshIcons();
}

// Category Navigation

function selectCategory(category, scroll = false) {
    activeCategory = category;
    categoryFilter.value = category;

    document.querySelectorAll(".category-item").forEach(button => {
        const selected = button.dataset.category === category;

        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });

    renderProducts();

    if (scroll) {
        $("products").scrollIntoView({
            behavior: "smooth"
        });
    }
}

searchInput.addEventListener("input", renderProducts);

categoryFilter.addEventListener("change", event => {
    selectCategory(event.target.value);
});

sortFilter.addEventListener("change", renderProducts);

document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
        selectCategory(button.dataset.category);
    });
});

document.querySelectorAll("[data-shop]").forEach(button => {
    button.addEventListener("click", () => {
        searchInput.value = "";
        selectCategory(button.dataset.shop, true);
    });
});

// Promotional Carousel

const slides = document.querySelectorAll(".hero-slide");
const dots = document.querySelectorAll(".dot");

function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === currentSlide);
        slide.setAttribute("aria-hidden", String(i !== currentSlide));
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentSlide);
    });
}

$("prev-slide").addEventListener("click", () => {
    showSlide(currentSlide - 1);
});

$("next-slide").addEventListener("click", () => {
    showSlide(currentSlide + 1);
});

dots.forEach(dot => {
    dot.addEventListener("click", () => {
        showSlide(Number(dot.dataset.slide));
    });
});

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
        const hero = document.querySelector(".hero-carousel");

        if (!hero.matches(":hover") && !hero.contains(document.activeElement)) {
            showSlide(currentSlide + 1);
        }
    }, 6000);
}

// Shopping Cart

async function loadCart() {
    const data = await api(
        `/cart?session_id=${encodeURIComponent(sessionId)}`
    );

    cart = Array.isArray(data)
        ? data
        : data.items || data.cart || [];

    renderCart();
}

function getProduct(productId) {
    return products.find(product => product.product_id === productId);
}

function renderCart() {
    const count = cart.reduce(
        (sum, item) => sum + Number(item.quantity), 0
    );

    const total = cart.reduce((sum, item) => {
        const product = getProduct(item.product_id);
        const price = Number(product?.price ?? item.price ?? 0);

        return sum + price * Number(item.quantity);
    }, 0);

    $("cart-count").textContent = count;
    $("cart-total").textContent = money(total);

    $("checkout-btn").disabled =
        cartBusy || cart.length === 0 ||
        cart.some(item => !getProduct(item.product_id));

    if (!cart.length) {
        $("cart-items").innerHTML = `
            <div class="empty-state">
                <i data-lucide="shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add your favourite products to get started.</p>
            </div>
        `;

        refreshIcons();
        return;
    }

    $("cart-items").innerHTML = cart.map(item => {
        const product = getProduct(item.product_id) || item;
        const quantity = Number(item.quantity);
        const id = escapeHTML(item.product_id);

        return `
            <div class="cart-item">

                <div class="cart-item-image">
                    <i data-lucide="${categoryIcon(product.category)}"></i>
                </div>

                <div class="cart-item-info">

                    <h3>
                        ${escapeHTML(product.name || item.product_id)}
                    </h3>

                    <p>
                        ${money(Number(product.price) * quantity)}
                    </p>

                    <div class="quantity-control">

                        <button
                            data-minus="${id}"
                            aria-label="Decrease quantity"
                            ${cartBusy ? "disabled" : ""}
                        >
                            <i data-lucide="minus"></i>
                        </button>

                        <span>${quantity}</span>

                        <button
                            data-plus="${id}"
                            aria-label="Increase quantity"
                            ${cartBusy || quantity >= Number(product.stock)
                                ? "disabled" : ""}
                        >
                            <i data-lucide="plus"></i>
                        </button>

                    </div>

                </div>

                <button
                    class="remove-btn"
                    data-remove="${id}"
                    aria-label="Remove product"
                    ${cartBusy ? "disabled" : ""}
                >
                    <i data-lucide="trash-2"></i>
                </button>

            </div>
        `;
    }).join("");

    refreshIcons();
}

function setCartBusy(busy) {
    cartBusy = busy;
    renderProducts();
    renderCart();
}

async function updateCart(productId, quantity) {
    if (cartBusy) return;

    const product = getProduct(productId);

    if (quantity > 0 && (!product || quantity > Number(product.stock))) {
        notify("Requested quantity is unavailable", "error");
        return;
    }

    setCartBusy(true);

    try {
        if (quantity <= 0) {
            await api("/cart", "DELETE", {
                session_id: sessionId,
                product_id: productId
            });

            notify("Product removed from cart");

        } else {
            await api("/cart", "POST", {
                session_id: sessionId,
                product_id: productId,
                quantity: quantity
            });

            notify("Shopping cart updated");
        }

        await loadCart();

    } catch (error) {
        notify(error.message, "error");

    } finally {
        setCartBusy(false);
    }
}

function currentQuantity(productId) {
    const item = cart.find(item => item.product_id === productId);
    return Number(item?.quantity || 0);
}

// Product Button Events

productList.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");

    if (!button) return;

    const id = button.dataset.add;

    updateCart(id, currentQuantity(id) + 1);
});

// Cart Button Events

$("cart-items").addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button || cartBusy) return;

    if (button.dataset.plus) {
        const id = button.dataset.plus;
        updateCart(id, currentQuantity(id) + 1);
    }

    if (button.dataset.minus) {
        const id = button.dataset.minus;
        updateCart(id, currentQuantity(id) - 1);
    }

    if (button.dataset.remove) {
        updateCart(button.dataset.remove, 0);
    }
});

$("cart-btn").addEventListener("click", async () => {
    cartDialog.showModal();

    try {
        if (!cartBusy) await loadCart();
    } catch (error) {
        notify(error.message, "error");
    }
});

$("close-cart").addEventListener("click", () => {
    cartDialog.close();
});

// Place Order

$("checkout-btn").addEventListener("click", async () => {
    if (!cart.length || cartBusy) return;

    const items = cart.map(item => ({
        product_id: item.product_id,
        quantity: Number(item.quantity)
    }));

    setCartBusy(true);

    let orderCreated = false;

    try {
        const order = await api("/orders", "POST", {
            session_id: sessionId,
            items: items
        });

        orderCreated = true;

        const orderId = order.order_id || order.order?.order_id;

        // Clear purchased products from cart

        const results = await Promise.allSettled(
            items.map(item =>
                api("/cart", "DELETE", {
                    session_id: sessionId,
                    product_id: item.product_id
                })
            )
        );

        await loadCart();
        await loadProducts();

        cartDialog.close();

        $("order-id").value = orderId || "";

        $("order-result").innerHTML = `
            <h3>Order placed successfully!</h3>
            <p>Order ID: ${escapeHTML(orderId || "Unavailable")}</p>
            <p>Status: ${escapeHTML(order.status || order.order?.status || "Created")}</p>
        `;

        orderDialog.showModal();

        if (results.some(result => result.status === "rejected")) {
            notify("Order placed, but some cart items could not be cleared", "error");
        } else {
            notify("Order placed successfully!");
        }

    } catch (error) {
        notify(
            orderCreated
                ? "Order created. Refresh to update your cart."
                : error.message,
            "error"
        );

    } finally {
        setCartBusy(false);
    }
});

// Order Tracking

$("track-order-btn").addEventListener("click", () => {
    orderDialog.showModal();
});

$("close-order").addEventListener("click", () => {
    orderDialog.close();
});

$("track-order-form").addEventListener("submit", async event => {
    event.preventDefault();

    const orderId = $("order-id").value.trim();
    const result = $("order-result");
    const button = event.target.querySelector("button");

    if (!orderId) return;

    button.disabled = true;
    result.textContent = "Tracking your order...";

    try {
        const data = await api(
            `/orders?order_id=${encodeURIComponent(orderId)}`
        );

        const order = data.order || data;

        result.innerHTML = `
            <h3>Order Details</h3>

            <p>
                <strong>Order ID:</strong>
                ${escapeHTML(order.order_id || orderId)}
            </p>

            <p>
                <strong>Status:</strong>
                <span class="order-status">
                    ${escapeHTML(order.status || "Unknown")}
                </span>
            </p>

            ${order.total_amount != null ? `
                <p>
                    <strong>Total:</strong>
                    ${money(order.total_amount)}
                </p>
            ` : ""}

            ${order.created_at ? `
                <p>
                    <strong>Created:</strong>
                    ${escapeHTML(order.created_at)}
                </p>
            ` : ""}
        `;

    } catch (error) {
        result.textContent = error.message;

    } finally {
        button.disabled = false;
    }
});

// Application Initialization

async function initialize() {
    refreshIcons();
    showSlide(0);

    await loadProducts();

    try {
        await loadCart();
    } catch (error) {
        notify("Unable to load shopping cart", "error");
    }
}

initialize();
