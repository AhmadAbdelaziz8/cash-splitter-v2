const money = (value) => `$${value.toFixed(2)}`;

/* ---------- The shelf: not yours, yours, shared by two ---------- */

const products = [...document.querySelectorAll(".product")];
const STATES = ["not yours", "yours", "shared by two"];

function renderShelf() {
  let total = 0;
  for (const product of products) {
    const state = Number(product.dataset.state);
    const price = Number(product.dataset.price);
    total += state === 1 ? price : state === 2 ? price / 2 : 0;
    product.setAttribute("aria-label", `${product.dataset.name}, ${money(price)}, ${STATES[state]}`);
  }
  document.getElementById("shelf-total").textContent = money(total);
}

for (const product of products) {
  product.addEventListener("click", () => {
    product.dataset.state = (Number(product.dataset.state) + 1) % STATES.length;
    renderShelf();
  });
}
renderShelf();

/* ---------- The phone: a small copy of the share page ---------- */

const items = [
  { name: "Olive oil", price: 8.5, people: 3 },
  { name: "Eggs, 12 pack", price: 4.2, people: 3 },
  { name: "Whole milk", price: 2.4, people: 0 },
  { name: "Chicken breast", price: 9.8, people: 1 },
  { name: "Dish soap", price: 3.3, people: 0 },
  { name: "Shampoo", price: 5.4, people: 1 },
  { name: "Coffee beans", price: 11.2, people: 2 },
];

function button(className, text, label, onClick) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = className;
  node.textContent = text;
  if (label) node.setAttribute("aria-label", label);
  node.addEventListener("click", () => {
    onClick();
    renderDemo();
  });
  return node;
}

// people is how many share the item; 0 means it isn't yours.
const rows = items.map((item) => {
  const row = document.createElement("li");
  const tag = button("demo__tag", item.name, "", () => (item.people = item.people ? 0 : 1));
  const fewer = button("demo__step", "−", `Fewer people sharing ${item.name}`, () => (item.people -= 1));
  const count = document.createElement("span");
  const more = button("demo__step", "+", `More people sharing ${item.name}`, () => (item.people += 1));
  const price = document.createElement("strong");
  row.append(tag, fewer, count, more, price);
  document.getElementById("demo-items").append(row);
  return { row, tag, fewer, count, more, price };
});

function renderDemo() {
  let total = 0;
  items.forEach((item, index) => {
    const { row, tag, fewer, count, more, price } = rows[index];
    const mine = item.people > 0;
    const part = mine ? item.price / item.people : item.price;
    if (mine) total += part;
    row.classList.toggle("is-shared", item.people > 1);
    tag.setAttribute("aria-pressed", mine);
    for (const node of [fewer, count, more]) node.hidden = !mine;
    fewer.disabled = item.people <= 1;
    count.textContent = item.people;
    price.textContent = part.toFixed(2);
  });
  document.getElementById("demo-total").textContent = money(total);
}
renderDemo();

/* ---------- Google Analytics (gtag.js loads from index.html) ---------- */

window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "G-NDXP73T6CT");

document.getElementById("download-button").addEventListener("click", () => {
  gtag("event", "click", { event_category: "Button", event_label: "APK Download" });
});
