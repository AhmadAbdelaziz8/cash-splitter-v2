const CONFIG = {
  DEFAULT_PEOPLE_COUNT: 1,
  MIN_PEOPLE_COUNT: 1,
  PRECISION: 2,
  NOTIFICATION_DURATION: 2000,
};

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

// Helper function to ensure tax is always a percentage string (only if tax exists)
function normalizeTax(taxValue, subtotal) {
  if (taxValue === null || taxValue === undefined) {
    return null; // No tax
  }

  if (typeof taxValue === "string" && taxValue.includes("%")) {
    return taxValue; // Already a percentage
  }

  if (typeof taxValue === "number" && subtotal > 0) {
    // Convert number to percentage by calculating percentage from subtotal
    const percentage = (taxValue / subtotal) * 100;
    return `${percentage.toFixed(1)}%`;
  }

  return null; // No valid tax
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
  row.dataset.itemId = item.id;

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

function parseURLParameters() {
  let itemsFromUrl = [];
  let taxFromUrl = null;
  let serviceFromUrl = null;

  const hash = window.location.hash;
  if (hash && hash.startsWith("#data=")) {
    const encodedData = hash.substring(6);
    try {
      const decodedData = decodeURIComponent(encodedData);
      const parsedDataObject = JSON.parse(decodedData);

      if (parsedDataObject && typeof parsedDataObject === "object") {
        if (Array.isArray(parsedDataObject.items)) {
          itemsFromUrl = parsedDataObject.items.map((item) => ({
            name: item.name || "Item",
            price: parseFloat(item.price) || 0,
            quantity: parseInt(item.quantity, 10) || 1,
            id: item.id || `item-${Math.random().toString(36).substr(2, 9)}`,
          }));
        }
        if (parsedDataObject.tax !== undefined) {
          taxFromUrl = parsedDataObject.tax;
        }
        if (parsedDataObject.service !== undefined) {
          serviceFromUrl = parsedDataObject.service;
        }
      }
    } catch (error) {
      console.error("Error parsing data from URL hash:", error);
    }
  }

  if (itemsFromUrl.length === 0) {
    const params = new URLSearchParams(window.location.search);
    const itemsParam = params.get("items");
    const taxParam = params.get("tax");
    const serviceParam = params.get("service");

    if (itemsParam) {
      try {
        const parsedItemsQuery = JSON.parse(decodeURIComponent(itemsParam));
        if (Array.isArray(parsedItemsQuery)) {
          itemsFromUrl = parsedItemsQuery.map((item) => ({
            name: item.name || "Item",
            price: parseFloat(item.price) || 0,
            quantity: parseInt(item.quantity, 10) || 1,
            id: item.id || `item-${Math.random().toString(36).substr(2, 9)}`,
          }));
        }
      } catch (error) {
        console.error("Error parsing items from URL query parameters:", error);
      }
    }
    if (taxFromUrl === null && taxParam !== null) {
      if (taxParam.includes("%")) {
        taxFromUrl = taxParam; // Keep as percentage string
      } else {
        const numericTax = parseFloat(taxParam);
        if (!isNaN(numericTax)) {
          taxFromUrl = numericTax;
        } else {
          taxFromUrl = null;
        }
      }
    }
    if (serviceFromUrl === null && serviceParam !== null) {
      const fixedServiceQuery = parseFloat(serviceParam);
      if (serviceParam.includes("%")) {
        serviceFromUrl = serviceParam;
      } else if (!isNaN(fixedServiceQuery)) {
        serviceFromUrl = fixedServiceQuery;
      } else {
        serviceFromUrl = null;
      }
    }
  }

  receiptData = itemsFromUrl;

  const currentOverallSubtotal = receiptData.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  // Handle tax - only if actually found (no defaults)
  if (taxFromUrl !== null) {
    if (typeof taxFromUrl === "string" && taxFromUrl.includes("%")) {
      // Tax is already a percentage string like "14%"
      receiptTax = taxFromUrl;
    } else if (!isNaN(parseFloat(taxFromUrl))) {
      // Tax is a numeric value - convert to percentage based on subtotal
      const numericTax = parseFloat(taxFromUrl);
      receiptTax = normalizeTax(numericTax, currentOverallSubtotal);
    } else {
      receiptTax = null;
    }
  } else {
    // No tax provided - don't default to anything
    receiptTax = null;
  }

  // Handle service - always treat as fixed amount (convert percentage to dollar amount if needed)
  if (serviceFromUrl !== null) {
    let fixedService;
    if (typeof serviceFromUrl === "string" && serviceFromUrl.includes("%")) {
      // Convert percentage to fixed amount based on subtotal
      const percentage = parseFloat(serviceFromUrl.replace("%", "")) / 100;
      if (!isNaN(percentage)) {
        fixedService = currentOverallSubtotal * percentage;
      } else {
        fixedService = 0;
      }
    } else {
      fixedService = parseFloat(serviceFromUrl.toString());
    }

    if (!isNaN(fixedService) && fixedService >= 0) {
      receiptServiceCharge = fixedService;
      if (peopleInputContainer) peopleInputContainer.hidden = fixedService <= 0;
    } else {
      receiptServiceCharge = null;
      if (peopleInputContainer) peopleInputContainer.hidden = true;
    }
  } else {
    receiptServiceCharge = null;
    if (peopleInputContainer) peopleInputContainer.hidden = true;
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

function showNotification(message) {
  const toast = createElement("div", "toast", message);
  toast.setAttribute("role", "status");
  document.body.append(toast);
  toast.getBoundingClientRect(); // Commit the hidden state so the fade-in runs.
  toast.classList.add("toast--visible");
  setTimeout(() => {
    toast.classList.remove("toast--visible");
    setTimeout(() => toast.remove(), 300);
  }, CONFIG.NOTIFICATION_DURATION);
}

document.addEventListener("DOMContentLoaded", () => {
  parseURLParameters();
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
