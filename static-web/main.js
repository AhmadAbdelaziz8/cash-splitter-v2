const MAX_ITEMS = 100;
const MAX_NAME_LENGTH = 80;
const MAX_QUANTITY = 99;
const MAX_PEOPLE = 99;
// A tax percentage like "14%" or "12.5%".
const TAX_PERCENT = /^\d{1,3}(\.\d{1,2})?%$/;

const byId = (id) => document.getElementById(id);
const amount = (value) => value.toFixed(2);

/* ---------- Reading the link ---------- */

// The link carries the bill as JSON after the #. Anyone can edit a link, so
// every field is checked here and anything odd is dropped.
function readBill(hash) {
  let data;
  try {
    data = JSON.parse(decodeURIComponent(hash.replace(/^#data=/, "")));
  } catch {
    data = null;
  }
  const rawItems = Array.isArray(data?.items) ? data.items.slice(0, MAX_ITEMS) : [];
  const items = rawItems.map(readItem).filter(Boolean);
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return {
    items,
    subtotal,
    taxRate: readTaxRate(data?.tax, subtotal),
    service: Number.isFinite(data?.service) && data.service > 0 ? data.service : 0,
  };
}

function readItem(item) {
  if (!item || !Number.isFinite(item.price) || item.price < 0) return null;
  const valid = Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= MAX_QUANTITY;
  const quantity = valid ? item.quantity : 1;
  return {
    name: String(item.name ?? "").trim().slice(0, MAX_NAME_LENGTH) || "Item",
    unitPrice: item.price,
    quantity,
    price: item.price * quantity,
  };
}

// Tax is a percentage ("14%", at most 100%), or an amount in old links.
function readTaxRate(tax, subtotal) {
  if (typeof tax === "string" && TAX_PERCENT.test(tax) && parseFloat(tax) <= 100) return parseFloat(tax);
  if (Number.isFinite(tax) && tax >= 0 && subtotal > 0) return Math.round((tax / subtotal) * 1000) / 10;
  return 0;
}

/* ---------- The page ---------- */

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** − 2 +, calling onChange with the new number. */
function createStepper(label, value, onChange) {
  const stepper = element("div", "stepper");
  const count = element("output", "", value);
  const button = (text, name, step) => {
    const node = element("button", "", text);
    node.type = "button";
    node.setAttribute("aria-label", `${name} people ${label}`);
    node.addEventListener("click", () => {
      value += step;
      update();
      onChange(value);
    });
    return node;
  };
  const fewer = button("−", "Fewer", -1);
  const more = button("+", "More", 1);
  const update = () => {
    count.textContent = value;
    fewer.disabled = value <= 1;
    more.disabled = value >= MAX_PEOPLE;
  };
  update();
  stepper.append(fewer, count, more);
  return stepper;
}

function showBill(bill) {
  const state = bill.items.map(() => ({ mine: false, people: 1 }));
  let servicePeople = 1;

  const rows = bill.items.map((item, index) => {
    const row = element("li", "item");
    const tag = element("button", "item__tag");
    tag.type = "button";
    const text = element("span", "", item.name);
    const note = element("span", "note");
    text.append(note);
    tag.append(element("span", "sticker"), text);
    tag.addEventListener("click", () => {
      state[index].mine = !state[index].mine;
      render();
    });
    const stepper = createStepper(`sharing ${item.name}`, 1, (people) => {
      state[index].people = people;
      render();
    });
    const price = element("span", "item__price");
    row.append(tag, stepper, price);
    byId("items").append(row);
    return { row, tag, note, stepper, price };
  });

  const setAll = (mine) => {
    state.forEach((entry) => (entry.mine = mine));
    render();
  };
  byId("select-all").addEventListener("click", () => setAll(true));
  byId("clear").addEventListener("click", () => setAll(false));

  if (bill.service > 0) {
    byId("service-amount").textContent = amount(bill.service);
    byId("service").append(
      createStepper("splitting the service charge", 1, (people) => {
        servicePeople = people;
        render();
      })
    );
    byId("service").hidden = false;
  }

  const billTax = (bill.subtotal * bill.taxRate) / 100;
  byId("bill-subtotal").textContent = amount(bill.subtotal);
  byId("bill-tax-label").textContent = bill.taxRate ? `Tax, ${bill.taxRate}%` : "Tax";
  byId("bill-tax").textContent = amount(billTax);
  byId("bill-service").textContent = amount(bill.service);
  byId("bill-service-row").hidden = bill.service === 0;
  byId("my-service-row").hidden = bill.service === 0;
  byId("bill-total").textContent = amount(bill.subtotal + billTax + bill.service);

  function render() {
    let mine = 0;
    bill.items.forEach((item, index) => {
      const { row, tag, note, stepper, price } = rows[index];
      const { mine: isMine, people } = state[index];
      const shared = isMine && people > 1;
      const part = isMine ? item.price / people : item.price;
      if (isMine) mine += part;

      row.classList.toggle("item--shared", shared);
      tag.setAttribute("aria-pressed", isMine);
      stepper.hidden = !isMine;
      price.textContent = amount(part);
      note.textContent =
        item.quantity > 1 ? `${item.quantity} × ${amount(item.unitPrice)}` : shared ? `of ${amount(item.price)}` : "";
    });

    const tax = (mine * bill.taxRate) / 100;
    const service = mine > 0 ? bill.service / servicePeople : 0;
    byId("total").textContent = `$${amount(mine + tax + service)}`;
    byId("my-items").textContent = amount(mine);
    byId("my-tax").textContent = amount(tax);
    byId("my-service").textContent = amount(service);
  }

  render();
  byId("bill").hidden = false;
  byId("owe").hidden = false;
}

const bill = readBill(window.location.hash);
if (bill.items.length > 0) showBill(bill);
else byId("no-bill").hidden = false;

// Opening another bill in the same tab only changes the part after the #.
window.addEventListener("hashchange", () => window.location.reload());
