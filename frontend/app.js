
const API_URL = "https://lwlpk1t6qf.execute-api.us-east-1.amazonaws.com";

// Unique shopping session
let sessionId = localStorage.getItem("cloudcart_session");

if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("cloudcart_session", sessionId);
}

let products = [];
let cart = [];
let busy = false;
let toastTimer;

const $ = (id) => document.getElementById(id);

const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);

// Prevent HTML injection
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// API request helper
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
        throw new Error(data.message || "Request failed");
    }

    return data;
}

// Notifications
function notify(message) {
    const toast = $("toast");

    const dialog = document.querySelector("dialog[open]");
    (dialog || document.body).appendChild(toast);

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 5000);
}

// Prevent overlapping cart operations
async function runAction(action) {
    if (busy) return;

    busy = true;

    try {
        await action();
    } catch (error) {
        notify(error.message);
    } finally {
        busy = false;
    }
}

// Load products
async function loadProducts() {
    products = await api("/products");

    const categories = [
        ...new Set(products.map(p => p.category))
    ].filter(Boolean);

    const filter = $("category-filter");

    filter.replaceChildren(new Option("All Categories", "all"));

    categories.forEach(category => {
        filter.add(new Option(category, category));
    });

    renderProducts();
}

// Display products
function renderProducts() {
    const search = $("search-input").value.toLowerCase();
    const category = $("category-filter").value;

    const filtered = products.filter(product => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(search);

        const matchesCategory =
            category === "all" ||
            product.category === category;

        return matchesSearch && matchesCategory;
    });

    $("product-list").innerHTML = filtered.length
        ? filtered.map(product => `
            <article class="product-card">
                <div class="product-image">
                    ${product.category === "Electronics" ? "📱" : "📦"}
                </div>

                <div class="product-info">
                    <span class="product-category">
                        ${escapeHTML(product.category)}
                    </span>

                    <h3 class="product-name">
                        ${escapeHTML(product.name)}
                    </h3>

                    <p class="product-price">
                        ${currency(product.price)}
                    </p>

                    <p class="product-stock">
                        ${product.stock > 0
                            ? `${escapeHTML(product.stock)} in stock`
                            : "Out of stock"}
                    </p>

                    <button
                        class="add-to-cart"
                        data-product="${escapeHTML(product.product_id)}"
                        ${product.stock <= 0 ? "disabled" : ""}>
                        Add to Cart
                    </button>
                </div>
            </article>
        `).join("")
        : '<p class="empty-state">No products found.</p>';
}

// Retrieve shopping cart
async function loadCart() {
    cart = await api(
        `/cart?session_id=${encodeURIComponent(sessionId)}`
    );

    renderCart();
}

// Add product to cart
async function addToCart(productId) {
    await loadCart();

    const product = products.find(
        p => p.product_id === productId
    );

    const existing = cart.find(
        item => item.product_id === productId
    );

    const quantity = (existing?.quantity || 0) + 1;

    if (!product || quantity > product.stock) {
        notify("Requested quantity is unavailable.");
        return;
    }

    await api("/cart", "POST", {
        session_id: sessionId,
        product_id: productId,
        quantity
    });

    await loadCart();
    notify("Product added to cart.");
}

// Remove product
async function removeFromCart(productId) {
    await api("/cart", "DELETE", {
        session_id: sessionId,
        product_id: productId
    });

    await loadCart();
    notify("Product removed from cart.");
}

// Display shopping cart
function renderCart() {
    let total = 0;
    let count = 0;
    let unavailable = false;

    $("cart-items").innerHTML = cart.length
        ? cart.map(item => {
            const product = products.find(
                p => p.product_id === item.product_id
            );

            const price = Number(product?.price || 0);
            const subtotal = price * item.quantity;

            total += subtotal;
            count += item.quantity;

            if (!product || item.quantity > product.stock) {
                unavailable = true;
            }

            return `
                <div class="cart-item">
                    <div>
                        <strong>
                            ${escapeHTML(product?.name || item.product_id)}
                        </strong>

                        <p>Quantity: ${escapeHTML(item.quantity)}</p>
                        <p>${product ? currency(subtotal) : "Unavailable"}</p>
                    </div>

                    <button
                        class="remove-btn"
                        data-remove="${escapeHTML(item.product_id)}">
                        Remove
                    </button>
                </div>
            `;
        }).join("")
        : '<p class="empty-state">Your cart is empty.</p>';

    $("cart-count").textContent = count;
    $("cart-total").textContent = currency(total);
    $("checkout-btn").disabled = !cart.length || unavailable;
}

// Place order
async function placeOrder() {
    const button = $("checkout-btn");

    button.disabled = true;
    button.textContent = "Placing order...";

    try {
        await loadCart();

        if (!cart.length || button.disabled) return;

        button.disabled = true;

        const items = cart.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity
        }));

        const order = await api("/orders", "POST", {
            session_id: sessionId,
            items
        });

        $("cart-dialog").close();
        $("order-id").value = order.order_id;
        $("order-dialog").showModal();

        $("order-result").innerHTML = `
            <h3>Order placed successfully!</h3>
            <p>Save your order ID:</p>
            <strong>${escapeHTML(order.order_id)}</strong>
            <p class="order-status">PENDING</p>
        `;

        // Clear cart only after successful order creation
        try {
            for (const item of items) {
                await api("/cart", "DELETE", {
                    session_id: sessionId,
                    product_id: item.product_id
                });
            }

            await loadCart();
            notify("Order placed successfully!");
        } catch {
            notify("Order saved, but cart cleanup failed.");
        }

    } finally {
        button.textContent = "Place Order";
        renderCart();
    }
}

// Track order
async function trackOrder(event) {
    event.preventDefault();

    const orderId = $("order-id").value.trim();

    $("order-result").textContent = "Fetching order...";

    try {
        const order = await api(
            `/orders?order_id=${encodeURIComponent(orderId)}`
        );

        $("order-result").innerHTML = `
            <h3>Order Details</h3>

            <p><strong>Order ID:</strong></p>
            <p>${escapeHTML(order.order_id)}</p>

            <p>
                <strong>Created:</strong>
                ${escapeHTML(new Date(order.created_at).toLocaleString())}
            </p>

            <p>
                <strong>Status:</strong>
                <span class="order-status">
                    ${escapeHTML(order.status)}
                </span>
            </p>

            <h4>Ordered Items</h4>

            ${order.items.map(item => {
                const product = products.find(
                    p => p.product_id === item.product_id
                );

                return `
                    <p>
                        ${escapeHTML(product?.name || item.product_id)}
                        × ${escapeHTML(item.quantity)}
                    </p>
                `;
            }).join("")}
        `;

    } catch (error) {
        $("order-result").textContent = error.message;
    }
}

// Event listeners
$("search-input").addEventListener("input", renderProducts);

$("category-filter").addEventListener("change", renderProducts);

$("product-list").addEventListener("click", event => {
    const button = event.target.closest("[data-product]");

    if (button) {
        runAction(() => addToCart(button.dataset.product));
    }
});

$("cart-items").addEventListener("click", event => {
    const button = event.target.closest("[data-remove]");

    if (button) {
        runAction(() => removeFromCart(button.dataset.remove));
    }
});

$("cart-btn").addEventListener("click", () => {
    runAction(async () => {
        await loadCart();
        $("cart-dialog").showModal();
    });
});

$("close-cart").addEventListener("click", () => {
    $("cart-dialog").close();
});

$("checkout-btn").addEventListener("click", () => {
    runAction(placeOrder);
});

$("track-order-btn").addEventListener("click", () => {
    $("order-dialog").showModal();
});

$("close-order").addEventListener("click", () => {
    $("order-dialog").close();
});

$("track-order-form").addEventListener("submit", trackOrder);

// Initialize application
async function init() {
    try {
        await loadProducts();
        await loadCart();
    } catch (error) {
        $("product-list").textContent =
            "Unable to connect to CloudCart backend.";

        notify(error.message);
    }
}

init();
