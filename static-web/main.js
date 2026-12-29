const CONFIG = {
  DEFAULT_PEOPLE_COUNT: 1,
  MIN_PEOPLE_COUNT: 1,
  PRECISION: 2,
  MAX_ITEMS: 100,
  MAX_NAME_LENGTH: 80,
  MAX_QUANTITY: 99,
};

// A tax percentage like "14%" or "12.5%".
const TAX_PERCENT_PATTERN = /^\d{1,3}(\.\d{1,2})?%$/;

let receiptData = [];
let receiptTax = null; // Always percentage string like "14%"
let receiptServiceCharge = null; // Always fixed number for equal distribution
let numberOfPeopleForFixedService = CONFIG.DEFAULT_PEOPLE_COUNT;

const peopleInputContainer = document.getElementById("people-input-container");
const numberOfPeopleInput = document.getElementById("number-of-people");
const receiptItemsContainer = document.getElementById(
  "receipt-items-container"
);

function formatAmount(amount) {
  if (typeof amount !== "number" || isNaN(amount)) {
    return (0).toFixed(CONFIG.PRECISION);
  }
  return amount.toFixed(CONFIG.PRECISION);
}

function formatMoney(amount) {
  return `$${formatAmount(amount)}`;
}

function setText(id, text) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = text;
  }
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function createStepperButton(label, ariaLabel, onPress) {
  const button = createElement("button", "stepper__button", label);
  button.type = "button";
  button.disabled = true;
  button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", (event) => {
    // The row is a <label>: keep the click from also toggling the checkbox.
    event.preventDefault();
    onPress();
  });
  return button;
}

function changePeopleCount(index, delta) {
  const countDisplay = document.getElementById(`people-count-${index}`);
  const currentCount = parseInt(countDisplay.textContent || "1", 10);
  const nextCount = currentCount + delta;
  if (nextCount < CONFIG.MIN_PEOPLE_COUNT) {
    return;
  }
  countDisplay.textContent = nextCount.toString();
  calculateUserTotal();
}

// One receipt row: checkbox | name + caption | people stepper | your part.
function createItemRow(item, index) {
  const row = createElement("label", "item");
  row.dataset.index = index;

  const checkbox = createElement("input", "item__check");
  checkbox.type = "checkbox";
  checkbox.id = `item-${index}`;
  checkbox.dataset.unitPrice = item.price;
  checkbox.dataset.quantity = item.quantity;
  checkbox.addEventListener("change", calculateUserTotal);

  const info = createElement("span", "item__info");
  info.append(
    createElement("span", "item__name", item.name),
    createElement("span", "item__caption")
  );

  const stepper = createElement("span", "stepper");
  const countDisplay = createElement(
    "span",
    "stepper__count",
    CONFIG.DEFAULT_PEOPLE_COUNT.toString()
  );
  countDisplay.id = `people-count-${index}`;
  stepper.append(
    createStepperButton("−", `Fewer people sharing ${item.name}`, () =>
      changePeopleCount(index, -1)
    ),
    countDisplay,
    createStepperButton("+", `More people sharing ${item.name}`, () =>
      changePeopleCount(index, 1)
    )
  );

  const userShareDisplay = createElement("span", "item__part num");
  userShareDisplay.id = `share-${index}`;

  row.append(checkbox, info, stepper, userShareDisplay);
  return row;
}

function describeItem(item, peopleSharing) {
  const price =
    item.quantity > 1
      ? `${item.quantity} × ${formatMoney(item.price)}`
      : formatMoney(item.price);
  return peopleSharing > 1 ? `${price} · split ${peopleSharing} ways` : price;
}

function displayReceiptItems(items) {
  if (!receiptItemsContainer) {
    return;
  }
  receiptItemsContainer.replaceChildren();

  if (!items || items.length === 0) {
    receiptItemsContainer.append(
      createElement(
        "p",
        "receipt__empty",
        "No items here yet. Ask whoever paid to send the link again."
      )
    );
    return;
  }

  items.forEach((item, index) => {
    receiptItemsContainer.append(createItemRow(item, index));
  });
}

function renderItemRow(row, item, peopleSharing, checked, share) {
  row.querySelector(".item__caption").textContent = describeItem(
    item,
    peopleSharing
  );
  row.querySelectorAll(".stepper__button").forEach((button) => {
    button.disabled = !checked;
  });

  const shareElement = row.querySelector(".item__part");
  shareElement.textContent = checked ? formatMoney(share) : "—";
  shareElement.classList.toggle("item__part--empty", !checked);
}

function calculateUserTotal() {
  let currentUserSubtotal = 0;
  let currentUserTotalTax = 0;
  let currentUserTotalFixedServicePortion = 0;

  receiptData.forEach((itemData, index) => {
    const checkbox = document.getElementById(`item-${index}`);
    const peopleCountForItemDisplay = document.getElementById(
      `people-count-${index}`
    );
    if (!checkbox || !peopleCountForItemDisplay) {
      return;
    }

    const unitPrice = parseFloat(checkbox.dataset.unitPrice);
    const quantity = parseInt(checkbox.dataset.quantity, 10);
    const itemTotalPrice = unitPrice * quantity;

    const peopleSharingThisItem =
      parseInt(peopleCountForItemDisplay.textContent || "1", 10) || 1;
    const pricePerSharerForItem = itemTotalPrice / peopleSharingThisItem;

    let itemTax = 0;

    // Calculate tax - always percentage applied to this person's items
    if (
      receiptTax !== null &&
      typeof receiptTax === "string" &&
      receiptTax.includes("%")
    ) {
      const taxPercentage = parseFloat(receiptTax) / 100;
      if (!isNaN(taxPercentage)) {
        itemTax = pricePerSharerForItem * taxPercentage;
      }
    }

    if (checkbox.checked) {
      currentUserSubtotal += pricePerSharerForItem;
      currentUserTotalTax += itemTax;
    }

    renderItemRow(
      checkbox.closest(".item"),
      itemData,
      peopleSharingThisItem,
      checkbox.checked,
      pricePerSharerForItem + itemTax
    );
  });

  // Service charge is always fixed amount divided equally
  if (
    receiptServiceCharge &&
    typeof receiptServiceCharge === "number" &&
    numberOfPeopleForFixedService > 0 &&
    currentUserSubtotal > 0
  ) {
    currentUserTotalFixedServicePortion =
      receiptServiceCharge / numberOfPeopleForFixedService;
  }

  const finalUserTotal =
    currentUserSubtotal +
    currentUserTotalTax +
    currentUserTotalFixedServicePortion;

  updateTotalDisplay(
    finalUserTotal,
    currentUserSubtotal,
    currentUserTotalTax,
    currentUserTotalFixedServicePortion
  );
}

// Your share ticket: the total plus one "Items · Tax · Service" line.
function updateTotalDisplay(total, subtotal, tax, fixedServicePortion) {
  const parts = [`Items ${formatMoney(subtotal)}`];
  if (receiptTax !== null) {
    parts.push(`Tax ${formatMoney(tax)}`);
  }
  if (receiptServiceCharge > 0) {
    parts.push(`Service ${formatMoney(fixedServicePortion)}`);
  }

  setText("user-total-amount", formatAmount(total));
  setText("user-total-breakdown", parts.join(" · "));
}

function updateOverallSummary() {
  const overallSubtotal = receiptData.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  let overallTaxAmount = 0;
  let overallServiceAmount = 0;
  let taxLabel = "Tax";

  // Calculate tax amount - always percentage
  if (
    receiptTax !== null &&
    typeof receiptTax === "string" &&
    receiptTax.includes("%")
  ) {
    const taxPercentage = parseFloat(receiptTax) / 100;
    if (!isNaN(taxPercentage)) {
      overallTaxAmount = overallSubtotal * taxPercentage;
      taxLabel = `Tax (${receiptTax})`;
    }
  }

  // Calculate service amount - always fixed amount
  if (receiptServiceCharge && typeof receiptServiceCharge === "number") {
    overallServiceAmount = receiptServiceCharge;
  }

  const overallGrandTotal =
    overallSubtotal + overallTaxAmount + overallServiceAmount;

  setText("bill-subtotal", formatMoney(overallSubtotal));
  setText("bill-tax-label", taxLabel);
  setText("bill-tax", formatMoney(overallTaxAmount));
  setText("bill-service", formatMoney(overallServiceAmount));
  setText("bill-total", formatMoney(overallGrandTotal));
}

// The share link carries the receipt as JSON in the hash. Anyone can edit a
// link, so every field is checked here and anything odd is dropped.
function readShareData() {
  const hash = window.location.hash;
  if (!hash.startsWith("#data=")) {
    return {};
  }
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(6)));
    return data && typeof data === "object" ? data : {};
  } catch (error) {
    console.error("Could not read the shared receipt:", error);
    return {};
  }
}

function sanitizeItem(item) {
  if (!item || typeof item !== "object") {
    return null;
  }
  const { name, price, quantity } = item;
  if (!Number.isFinite(price) || price < 0) {
    return null;
  }
  const validQuantity =
    Number.isInteger(quantity) && quantity >= 1 && quantity <= CONFIG.MAX_QUANTITY;
  return {
    name: String(name ?? "").trim().slice(0, CONFIG.MAX_NAME_LENGTH) || "Item",
    price,
    quantity: validQuantity ? quantity : 1,
  };
}

// Tax is a percentage string ("14%", at most 100%) or an amount, which is
// turned into a percentage of the subtotal.
function sanitizeTax(tax, subtotal) {
  if (typeof tax === "string") {
    return TAX_PERCENT_PATTERN.test(tax) && parseFloat(tax) <= 100 ? tax : null;
  }
  if (Number.isFinite(tax) && tax >= 0 && subtotal > 0) {
    return `${((tax / subtotal) * 100).toFixed(1)}%`;
  }
  return null;
}

function loadReceipt() {
  const data = readShareData();
  const items = Array.isArray(data.items) ? data.items.slice(0, CONFIG.MAX_ITEMS) : [];
  receiptData = items.map(sanitizeItem).filter(Boolean);

  const subtotal = receiptData.reduce((acc, item) => acc + item.price * item.quantity, 0);
  receiptTax = sanitizeTax(data.tax, subtotal);
  // Service is a fixed amount split equally.
  receiptServiceCharge =
    Number.isFinite(data.service) && data.service >= 0 ? data.service : null;
  if (peopleInputContainer) {
    peopleInputContainer.hidden = !(receiptServiceCharge > 0);
  }

  displayReceiptItems(receiptData);
  calculateUserTotal();
  updateOverallSummary();
}

function setAllItemsChecked(checked) {
  document.querySelectorAll(".item__check").forEach((checkbox) => {
    checkbox.checked = checked;
  });
  calculateUserTotal();
}

function addQuickActionListeners() {
  document
    .getElementById("select-all-btn")
    ?.addEventListener("click", () => setAllItemsChecked(true));
  document
    .getElementById("clear-all-btn")
    ?.addEventListener("click", () => setAllItemsChecked(false));
}

document.addEventListener("DOMContentLoaded", () => {
  loadReceipt();
  addQuickActionListeners();
  if (numberOfPeopleInput) {
    numberOfPeopleInput.addEventListener("input", () => {
      const count = parseInt(numberOfPeopleInput.value, 10);
      if (!isNaN(count) && count >= CONFIG.MIN_PEOPLE_COUNT) {
        numberOfPeopleForFixedService = count;
        calculateUserTotal();
        updateOverallSummary();
      } else if (numberOfPeopleInput.value === "") {
        numberOfPeopleForFixedService = CONFIG.MIN_PEOPLE_COUNT;
        calculateUserTotal();
        updateOverallSummary();
      }
    });
  }
});
