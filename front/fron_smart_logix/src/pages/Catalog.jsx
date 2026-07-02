import { useEffect, useMemo, useState } from "react";
import { getInventory } from "../service/inventoryService";
import { createOrder } from "../service/orderService";
import { getSaveUser } from "../service/authService";


const IMAGE_BY_SKU = {
  "SKU-1001": "/images/audifono-gamer.jpg",
  "SKU-2001": "/images/mousepad-grande.jpg",
  "SKU-3001": "/images/ram-16gb.jpg",
  "AA": "/images/default-product.jpg",
  "SKU-4001": "/images/teclado-mecanico.jpg",
  "SKU-4002": "/images/mouse-gamer.jpg",
  "SKU-4003": "/images/monitor-24.jpg",
  "SKU-4004": "/images/monitor-27.jpg",
  "SKU-4005": "/images/ssd-500gb.jpg",
  "SKU-4006": "/images/ssd-1tb.jpg",
  "SKU-4007": "/images/hdd-2tb.jpg",
  "SKU-4008": "/images/ram-8gb.jpg",
  "SKU-4009": "/images/ram-16gb-alt.jpg",
  "SKU-4010": "/images/ram-32gb.jpg",
  "SKU-4011": "/images/rtx-4060.jpg",
  "SKU-4012": "/images/rtx-4070.jpg",
  "SKU-4013": "/images/fuente-650w.jpg",
  "SKU-4014": "/images/fuente-750w.jpg",
  "SKU-4015": "/images/gabinete-atx.jpg",
  "SKU-4016": "/images/cable-hdmi.jpg",
  "SKU-4017": "/images/cable-usb-c.jpg",
  "SKU-4018": "/images/hub-usb.jpg",
  "SKU-4019": "/images/webcam.jpg",
  "SKU-4020": "/images/audifonos-gamer.jpg",
  "SKU-4021": "/images/microfono-usb.jpg",
  "SKU-4022": "/images/ryzen-5.jpg",
  "SKU-4023": "/images/ryzen-7.jpg",
  "SKU-4024": "/images/placa-b550.jpg",
  "SKU-4025": "/images/placa-z790.jpg",
  "SKU-4026": "/images/cooler-rgb.jpg",
  "SKU-4027": "/images/pasta-termica.jpg",
  "SKU-4028": "/images/router-wifi6.jpg",
  "SKU-4029": "/images/switch-8p.jpg",
  "SKU-4030": "/images/impresora.jpg",
};

const PRICE_BY_SKU = {
  "SKU-1001": 24990,
  "SKU-2001": 9990,
  "SKU-3001": 39990,
};

const CATEGORY_BY_WORD = [
  { keyword: "mouse", category: "Periféricos", icon: "🖱️" },
  { keyword: "teclado", category: "Periféricos", icon: "⌨️" },
  { keyword: "monitor", category: "Monitores", icon: "🖥️" },
  { keyword: "ssd", category: "Almacenamiento", icon: "💾" },
  { keyword: "disco", category: "Almacenamiento", icon: "💾" },
  { keyword: "ram", category: "Componentes", icon: "🧩" },
  { keyword: "rtx", category: "Componentes", icon: "🎮" },
  { keyword: "notebook", category: "Computadores", icon: "💻" },
];

const PAYMENT_OPTIONS = [
  { value: "WEBPAY", label: "WebPay", detail: "Pago online simulado" },
  { value: "MERCADO_PAGO", label: "Mercado Pago", detail: "Billetera digital simulada" },
  { value: "DEBIT_CARD", label: "Tarjeta de débito", detail: "Aprobación inmediata" },
  { value: "CREDIT_CARD", label: "Tarjeta de crédito", detail: "Compra en cuotas simulada" },
  { value: "CASH_ON_DELIVERY", label: "Pago contra entrega", detail: "Paga al recibir" },
];

function getProductImage(item) {
  return item.imageUrl || item.image_url || IMAGE_BY_SKU[item.sku] || "/images/default-product.jpg";
}

function getProductPrice(item) {
  if (PRICE_BY_SKU[item.sku]) return PRICE_BY_SKU[item.sku];
  return 14990;
}

function getProductMeta(item) {
  const name = `${item.productName || ""} ${item.sku || ""}`.toLowerCase();
  const found = CATEGORY_BY_WORD.find((entry) => name.includes(entry.keyword));
  return found || { category: "Tecnología", icon: "📦" };
}

function formatMoney(value) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function CatalogPage() {
  const user = getSaveUser();
  const favoritesKey = `smartlogix_favorites_${user?.userId || "guest"}`;
  const reviewsKey = `smartlogix_reviews_${user?.userId || "guest"}`;

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem(favoritesKey) || "[]"));
  const [reviews, setReviews] = useState(() => JSON.parse(localStorage.getItem(reviewsKey) || "{}"));
  const [checkout, setCheckout] = useState({
    customerName: user?.username || "",
    customerEmail: "cliente@email.com",
    shippingAddress: "",
    paymentMethod: "WEBPAY",
  });
  const [buying, setBuying] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [activeShopSection, setActiveShopSection] = useState("products");

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      setProducts(await getInventory());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem(favoritesKey, JSON.stringify(favorites));
  }, [favorites, favoritesKey]);

  useEffect(() => {
    localStorage.setItem(reviewsKey, JSON.stringify(reviews));
  }, [reviews, reviewsKey]);

  const productsWithMeta = useMemo(
    () => products.map((product) => ({ ...product, ...getProductMeta(product), price: getProductPrice(product), imageUrl: getProductImage(product) })),
    [products]
  );

  const categories = useMemo(
    () => ["Todas", ...new Set(productsWithMeta.map((product) => product.category))],
    [productsWithMeta]
  );

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return productsWithMeta.filter((product) => {
      const matchesSearch = !term || `${product.productName} ${product.sku} ${product.category}`.toLowerCase().includes(term);
      const matchesCategory = category === "Todas" || product.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [productsWithMeta, search, category]);

  const favoriteProducts = useMemo(
    () => productsWithMeta.filter((product) => favorites.includes(product.sku)),
    [productsWithMeta, favorites]
  );

  const reviewedProducts = useMemo(
    () => productsWithMeta.filter((product) => reviews[product.sku]),
    [productsWithMeta, reviews]
  );

  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const shippingCost = cartTotal >= 50000 ? 0 : cart.length > 0 ? 2990 : 0;
  const grandTotal = cartTotal + shippingCost;

  function addToCart(product) {
    setMsg({ text: "", type: "" });
    setCart((current) => {
      const existing = current.find((item) => item.sku === product.sku);
      if (existing) {
        return current.map((item) =>
          item.sku === product.sku
            ? { ...item, quantity: Math.min(item.quantity + 1, product.availableQuantity) }
            : item
        );
      }

      return [
        ...current,
        {
          sku: product.sku,
          productName: product.productName,
          imageUrl: product.imageUrl,
          quantity: 1,
          unitPrice: product.price,
          availableQuantity: product.availableQuantity,
        },
      ];
    });
  }

  function updateQuantity(sku, quantity) {
    setCart((current) =>
      current.map((item) =>
        item.sku === sku
          ? {
              ...item,
              quantity: Math.max(1, Math.min(Number(quantity), item.availableQuantity)),
            }
          : item
      )
    );
  }

  function removeFromCart(sku) {
    setCart((current) => current.filter((item) => item.sku !== sku));
  }

  function toggleFavorite(sku) {
    setFavorites((current) => current.includes(sku) ? current.filter((item) => item !== sku) : [...current, sku]);
  }

  function rateProduct(sku, rating) {
    setReviews((current) => ({ ...current, [sku]: Number(rating) }));
  }

  async function handleBuy(e) {
    e.preventDefault();

    if (!user?.userId) {
      setMsg({ text: "No se encontró el usuario. Cierra sesión y vuelve a iniciar.", type: "error" });
      return;
    }

    if (cart.length === 0) {
      setMsg({ text: "Agrega al menos un producto al carrito.", type: "error" });
      return;
    }

    if (!checkout.customerName.trim() || !checkout.customerEmail.trim() || !checkout.shippingAddress.trim()) {
      setMsg({ text: "Completa nombre, email y dirección de envío.", type: "error" });
      return;
    }

    setBuying(true);
    setMsg({ text: "", type: "" });

    try {
      const order = await createOrder({
        userId: user.userId,
        customerName: checkout.customerName.trim(),
        customerEmail: checkout.customerEmail.trim(),
        shippingAddress: checkout.shippingAddress.trim(),
        paymentMethod: checkout.paymentMethod,
        shippingCost,
        lines: cart.map((item) => ({
          sku: item.sku,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      });

      setCart([]);
      setCheckout((current) => ({ ...current, shippingAddress: "" }));
      await loadProducts();
      setMsg({
        text: `Compra realizada con ${PAYMENT_OPTIONS.find((p) => p.value === checkout.paymentMethod)?.label}. Orden ${order.orderNumber}${order.trackingCode ? `, tracking ${order.trackingCode}` : ""}.`,
        type: "success",
      });
    } catch (e) {
      setMsg({ text: e.message, type: "error" });
    } finally {
      setBuying(false);
    }
  }

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h2>🛍️ Comprar productos</h2>
          <p className="page-subtitle">Catálogo, favoritos, reseñas, carrito y pago simulado.</p>
        </div>
        <span className="cart-pill">🛒 {cart.length} productos</span>
      </div>

      <nav className="shop-tabs" aria-label="Secciones de compra">
        <button
          type="button"
          className={activeShopSection === "products" ? "active" : ""}
          onClick={() => setActiveShopSection("products")}
        >
          🛍️ Catálogo
        </button>
        <button
          type="button"
          className={activeShopSection === "favorites" ? "active" : ""}
          onClick={() => setActiveShopSection("favorites")}
        >
          ❤️ Favoritos
          {favoriteProducts.length > 0 && <span>{favoriteProducts.length}</span>}
        </button>
        <button
          type="button"
          className={activeShopSection === "reviews" ? "active" : ""}
          onClick={() => setActiveShopSection("reviews")}
        >
          ⭐ Reseñas
          {reviewedProducts.length > 0 && <span>{reviewedProducts.length}</span>}
        </button>
        <button
          type="button"
          className={activeShopSection === "cart" ? "active" : ""}
          onClick={() => setActiveShopSection("cart")}
        >
          🛒 Carrito
          {cart.length > 0 && <span>{cart.length}</span>}
        </button>
      </nav>

      {activeShopSection === "products" && (
        <section className="shop-toolbar">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar producto, SKU o categoría..." />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        </section>
      )}

      {msg.text && <p className={`msg msg--${msg.type}`}>{msg.text}</p>}
      {loading && <p className="loading">Cargando productos...</p>}
      {error && <p className="msg msg--error">{error}</p>}

      {!loading && !error && activeShopSection === "products" && (
        <section className="catalog-section">
          <div className="section-title-row">
            <div>
              <h3>Productos disponibles</h3>
              <p>Elige productos, agrega favoritos y revisa el stock disponible.</p>
            </div>
            <button className="btn-secondary" type="button" onClick={() => setActiveShopSection("cart")}>
              Ver carrito 🛒
            </button>
          </div>

          <div className="catalog-grid">
            {filteredProducts.length === 0 ? (
              <p className="empty-row">No hay productos para esta búsqueda</p>
            ) : (
              filteredProducts.map((product) => (
                <article key={product.sku} className="product-card">
                  <div className="product-image-wrap">
                    <img src={product.imageUrl} alt={product.productName} className="product-image" loading="lazy" />
                  </div>
                  <div className="product-card-top">
                    <div className="product-icon">{product.icon}</div>
                    <button className={`favorite-btn ${favorites.includes(product.sku) ? "active" : ""}`} onClick={() => toggleFavorite(product.sku)}>
                      {favorites.includes(product.sku) ? "♥" : "♡"}
                    </button>
                  </div>
                  <div>
                    <h3>{product.productName}</h3>
                    <div className="product-meta">
                      <code>{product.sku}</code>
                      <span>{product.category}</span>
                    </div>
                  </div>
                  <p className="product-price">{formatMoney(product.price)}</p>
                  <p className="product-stock">Stock disponible: <strong>{product.availableQuantity}</strong></p>
                  <div className="rating-row">
                    <span>⭐ Reseña</span>
                    <select value={reviews[product.sku] || ""} onChange={(e) => rateProduct(product.sku, e.target.value)}>
                      <option value="">Sin nota</option>
                      <option value="5">5</option>
                      <option value="4">4</option>
                      <option value="3">3</option>
                      <option value="2">2</option>
                      <option value="1">1</option>
                    </select>
                  </div>
                  <button className="btn-primary" disabled={product.availableQuantity <= 0} onClick={() => addToCart(product)}>
                    {product.availableQuantity <= 0 ? "Sin stock" : "Agregar al carrito"}
                  </button>
                </article>
              ))
            )}
          </div>
        </section>
      )}



      {!loading && !error && activeShopSection === "favorites" && (
        <section className="catalog-section">
          <div className="section-title-row">
            <div>
              <h3>❤️ Mis favoritos</h3>
              <p>Productos guardados para comprar después.</p>
            </div>
            <button className="btn-secondary" type="button" onClick={() => setActiveShopSection("products")}>
              Volver al catálogo 🛍️
            </button>
          </div>

          <div className="catalog-grid">
            {favoriteProducts.length === 0 ? (
              <p className="empty-row">Todavía no tienes favoritos. Marca productos con el corazón.</p>
            ) : (
              favoriteProducts.map((product) => (
                <article key={product.sku} className="product-card">
                  <div className="product-image-wrap">
                    <img src={product.imageUrl} alt={product.productName} className="product-image" loading="lazy" />
                  </div>
                  <div className="product-card-top">
                    <div className="product-icon">{product.icon}</div>
                    <button className="favorite-btn active" onClick={() => toggleFavorite(product.sku)}>♥</button>
                  </div>
                  <div>
                    <h3>{product.productName}</h3>
                    <div className="product-meta">
                      <code>{product.sku}</code>
                      <span>{product.category}</span>
                    </div>
                  </div>
                  <p className="product-price">{formatMoney(product.price)}</p>
                  <p className="product-stock">Stock disponible: <strong>{product.availableQuantity}</strong></p>
                  <button className="btn-primary" disabled={product.availableQuantity <= 0} onClick={() => addToCart(product)}>
                    {product.availableQuantity <= 0 ? "Sin stock" : "Agregar al carrito"}
                  </button>
                </article>
              ))
            )}
          </div>
        </section>
      )}

      {!loading && !error && activeShopSection === "reviews" && (
        <section className="catalog-section">
          <div className="section-title-row">
            <div>
              <h3>⭐ Reseñas de productos</h3>
              <p>Califica productos del catálogo y revisa tus notas guardadas.</p>
            </div>
            <button className="btn-secondary" type="button" onClick={() => setActiveShopSection("products")}>
              Calificar productos 🛍️
            </button>
          </div>

          {reviewedProducts.length === 0 ? (
            <p className="cart-empty">Aún no tienes reseñas. En el catálogo puedes poner una nota de 1 a 5 estrellas.</p>
          ) : (
            <div className="reviews-list">
              {reviewedProducts.map((product) => (
                <article className="review-card" key={product.sku}>
                  <img src={product.imageUrl} alt={product.productName} className="cart-item-image" />
                  <div>
                    <strong>{product.productName}</strong>
                    <small>{product.sku} · {product.category}</small>
                  </div>
                  <div className="review-stars">{'⭐'.repeat(reviews[product.sku])}</div>
                  <select value={reviews[product.sku]} onChange={(e) => rateProduct(product.sku, e.target.value)}>
                    <option value="5">5 estrellas</option>
                    <option value="4">4 estrellas</option>
                    <option value="3">3 estrellas</option>
                    <option value="2">2 estrellas</option>
                    <option value="1">1 estrella</option>
                  </select>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {!loading && !error && activeShopSection === "cart" && (
        <section className="cart-card cart-page-card">
          <div className="section-title-row">
            <div>
              <h3>🛒 Carrito y pago</h3>
              <p>Revisa cantidades, envío y completa los datos para crear la orden.</p>
            </div>
            <button className="btn-secondary" type="button" onClick={() => setActiveShopSection("products")}>
              Seguir comprando 🛍️
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="cart-empty">Aún no agregas productos.</p>
          ) : (
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.sku}>
                  <img src={item.imageUrl || "/images/default-product.jpg"} alt={item.productName} className="cart-item-image" />
                  <div>
                    <strong>{item.productName}</strong>
                    <small>{item.sku} · {formatMoney(item.unitPrice)}</small>
                  </div>
                  <input type="number" min="1" max={item.availableQuantity} value={item.quantity} onChange={(e) => updateQuantity(item.sku, e.target.value)} />
                  <button className="btn-clear" onClick={() => removeFromCart(item.sku)}>✕</button>
                </div>
              ))}
            </div>
          )}

          <div className="cart-summary">
            <div><span>Subtotal</span><strong>{formatMoney(cartTotal)}</strong></div>
            <div><span>Envío</span><strong>{shippingCost === 0 ? "Gratis" : formatMoney(shippingCost)}</strong></div>
            <div className="cart-total"><span>Total</span><strong>{formatMoney(grandTotal)}</strong></div>
          </div>

          <form onSubmit={handleBuy} className="checkout-form">
            <label>Nombre<input value={checkout.customerName} onChange={(e) => setCheckout({ ...checkout, customerName: e.target.value })} placeholder="Nombre del cliente" /></label>
            <label>Email<input type="email" value={checkout.customerEmail} onChange={(e) => setCheckout({ ...checkout, customerEmail: e.target.value })} placeholder="cliente@email.com" /></label>
            <label>Dirección de envío<input value={checkout.shippingAddress} onChange={(e) => setCheckout({ ...checkout, shippingAddress: e.target.value })} placeholder="Av. Principal 123" /></label>
            <label>Método de pago
              <select value={checkout.paymentMethod} onChange={(e) => setCheckout({ ...checkout, paymentMethod: e.target.value })}>
                {PAYMENT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <div className="payment-preview">
              <strong>{PAYMENT_OPTIONS.find((option) => option.value === checkout.paymentMethod)?.label}</strong>
              <span>{PAYMENT_OPTIONS.find((option) => option.value === checkout.paymentMethod)?.detail}</span>
            </div>
            <button className="btn-primary" disabled={buying || cart.length === 0}>{buying ? "Procesando pago..." : "Pagar y comprar"}</button>
          </form>
        </section>
      )}
    </main>
  );
}

export default CatalogPage;
