const STORAGE_KEY = "shoptrack_products_v1";
const SALES_KEY = "shoptrack_sales_v1";
const LOW_STOCK_LIMIT = 5;

let products = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let sales = JSON.parse(localStorage.getItem(SALES_KEY) || "[]");
let toastTimer;

const $ = (id) => document.getElementById(id);
const money = (amount) => `EC$${Number(amount).toFixed(2)}`;
const save = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
};
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function statusBadge(quantity) {
  return quantity <= LOW_STOCK_LIMIT
    ? '<span class="badge low">Low stock</span>'
    : '<span class="badge good">In stock</span>';
}
function showPage(name) {
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.page === name));
  $(`${name}-page`).classList.add("active");
  const titles = {dashboard:"Dashboard",products:"Products",sales:"Record a Sale",lowstock:"Low Stock"};
  $("page-title").textContent = titles[name];
  renderAll();
}
function openProductDialog() {
  $("product-form").reset();
  $("product-dialog").showModal();
  $("product-id").focus();
}
function renderDashboard() {
  $("stat-products").textContent = products.length;
  $("stat-units").textContent = products.reduce((sum, p) => sum + p.quantity, 0);
  $("stat-sales").textContent = sales.length;
  $("stat-low").textContent = products.filter(p => p.quantity <= LOW_STOCK_LIMIT).length;
  const recent = [...products].slice(-5).reverse();
  $("recent-products").innerHTML = recent.length ? recent.map(p => `
    <tr><td class="product-name">${escapeHTML(p.name)}</td><td>${money(p.price)}</td><td>${p.quantity}</td><td>${statusBadge(p.quantity)}</td></tr>
  `).join("") : '<tr><td colspan="4" class="empty-cell">No products yet. Add your first product.</td></tr>';
}
function renderProducts() {
  const query = $("product-search").value.trim().toLowerCase();
  const filtered = products.filter(p => p.id.toLowerCase().includes(query) || p.name.toLowerCase().includes(query));
  $("product-count").textContent = `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
  $("products-table").innerHTML = filtered.length ? filtered.map(p => `
    <tr><td>${escapeHTML(p.id)}</td><td class="product-name">${escapeHTML(p.name)}</td><td>${money(p.price)}</td><td>${p.quantity}</td><td>${statusBadge(p.quantity)}</td><td><button class="text-btn delete-product" data-id="${escapeHTML(p.id)}">Delete</button></td></tr>
  `).join("") : '<tr><td colspan="6" class="empty-cell">No matching products found.</td></tr>';
  document.querySelectorAll(".delete-product").forEach(button => button.addEventListener("click", () => deleteProduct(button.dataset.id)));
}
function renderSaleOptions() {
  const select = $("sale-product");
  const selected = select.value;
  select.innerHTML = '<option value="">Choose a product</option>' + products.map(p =>
    `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)} (${p.quantity} in stock)</option>`
  ).join("");
  if (products.some(p => p.id === selected)) select.value = selected;
  updateSalePreview();
}
function updateSalePreview() {
  const product = products.find(p => p.id === $("sale-product").value);
  $("sale-preview").textContent = product
    ? `Available stock: ${product.quantity} · Unit price: ${money(product.price)}`
    : "Choose a product to see its available stock.";
}
function renderSales() {
  $("sales-history").innerHTML = sales.length ? [...sales].reverse().map(s => `
    <div class="history-item"><div><b>${escapeHTML(s.productName)}</b><small>${s.quantity} unit(s) · ${new Date(s.date).toLocaleString()}</small></div><span class="history-amount">${money(s.total)}</span></div>
  `).join("") : '<p class="muted">No sales recorded yet.</p>';
  $("undo-sale").disabled = sales.length === 0;
  $("undo-sale").style.opacity = sales.length ? "1" : ".5";
}
function renderLowStock() {
  const low = products.filter(p => p.quantity <= LOW_STOCK_LIMIT).sort((a,b) => a.quantity - b.quantity);
  $("lowstock-table").innerHTML = low.length ? low.map(p => `
    <tr><td>${escapeHTML(p.id)}</td><td class="product-name">${escapeHTML(p.name)}</td><td>${money(p.price)}</td><td><b>${p.quantity}</b></td><td>${statusBadge(p.quantity)}</td></tr>
  `).join("") : '<tr><td colspan="5" class="empty-cell">All products have more than 5 units in stock.</td></tr>';
}
function renderAll() {
  renderDashboard(); renderProducts(); renderSaleOptions(); renderSales(); renderLowStock();
}
function deleteProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product || !confirm(`Delete ${product.name} from inventory?`)) return;
  products = products.filter(p => p.id !== id);
  save(); renderAll(); notify("Product deleted.");
}

document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => showPage(button.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(button => button.addEventListener("click", () => showPage(button.dataset.goto)));
$("quick-add").addEventListener("click", openProductDialog);
$("add-product-btn").addEventListener("click", openProductDialog);
$("close-dialog").addEventListener("click", () => $("product-dialog").close());
$("cancel-dialog").addEventListener("click", () => $("product-dialog").close());
$("product-search").addEventListener("input", renderProducts);
$("sale-product").addEventListener("change", updateSalePreview);

$("product-form").addEventListener("submit", event => {
  event.preventDefault();
  const id = $("product-id").value.trim();
  const name = $("product-name").value.trim();
  const price = Number($("product-price").value);
  const quantity = Number($("product-quantity").value);
  if (!id || !name || !Number.isFinite(price) || price < 0 || !Number.isInteger(quantity) || quantity < 0) {
    notify("Please enter valid product details."); return;
  }
  if (products.some(p => p.id.toLowerCase() === id.toLowerCase())) {
    notify("That product ID already exists."); $("product-id").focus(); return;
  }
  products.push({id, name, price, quantity});
  save(); $("product-dialog").close(); renderAll(); notify("Product added successfully.");
});

$("sale-form").addEventListener("submit", event => {
  event.preventDefault();
  const product = products.find(p => p.id === $("sale-product").value);
  const quantity = Number($("sale-quantity").value);
  if (!product) { notify("Please choose a product."); return; }
  if (!Number.isInteger(quantity) || quantity < 1) { notify("Enter a valid quantity."); return; }
  if (quantity > product.quantity) { notify("Not enough stock available."); return; }
  product.quantity -= quantity;
  sales.push({productId:product.id, productName:product.name, quantity, total:quantity*product.price, date:new Date().toISOString()});
  save(); $("sale-form").reset(); renderAll(); notify("Sale recorded and stock updated.");
});
$("undo-sale").addEventListener("click", () => {
  if (!sales.length) return;
  const last = sales.pop();
  const product = products.find(p => p.id === last.productId);
  if (product) product.quantity += last.quantity;
  save(); renderAll(); notify("Last sale undone and stock restored.");
});

$("today-label").textContent = new Date().toLocaleDateString(undefined, {weekday:"short", month:"short", day:"numeric", year:"numeric"});
renderAll();
