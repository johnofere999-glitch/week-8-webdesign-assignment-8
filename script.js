const STORAGE_KEYS = {
  expenses: "spendwise_expenses_v1",
  budget: "spendwise_budget_v1",
};

let expenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.expenses)) || [];
let monthlyBudget = Number(localStorage.getItem(STORAGE_KEYS.budget)) || 0;

const budgetInput = document.getElementById("budget-input");
const saveBudgetBtn = document.getElementById("save-budget-btn");
const budgetDisplay = document.getElementById("budget-display");
const spentDisplay = document.getElementById("spent-display");
const remainingDisplay = document.getElementById("remaining-display");

const expenseForm = document.getElementById("expense-form");
const titleInput = document.getElementById("title-input");
const amountInput = document.getElementById("amount-input");
const categoryInput = document.getElementById("category-input");
const dateInput = document.getElementById("date-input");

const filterCategory = document.getElementById("filter-category");
const clearAllBtn = document.getElementById("clear-all-btn");
const expenseList = document.getElementById("expense-list");
const emptyState = document.getElementById("empty-state");

function formatMoney(value) {
  return `KES ${Number(value).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
  localStorage.setItem(STORAGE_KEYS.budget, String(monthlyBudget));
}

function renderSummary() {
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const remaining = monthlyBudget - totalSpent;

  budgetDisplay.textContent = formatMoney(monthlyBudget);
  spentDisplay.textContent = formatMoney(totalSpent);
  remainingDisplay.textContent = formatMoney(remaining);

  remainingDisplay.classList.toggle("over-budget", remaining < 0);
}

function renderExpenses() {
  const selectedCategory = filterCategory.value;
  const visibleExpenses =
    selectedCategory === "All"
      ? expenses
      : expenses.filter((item) => item.category === selectedCategory);

  expenseList.innerHTML = "";

  if (visibleExpenses.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  visibleExpenses.forEach((item) => {
    const li = document.createElement("li");
    li.className = "expense-item";

    const leftDiv = document.createElement("div");
    const titleEl = document.createElement("div");
    titleEl.className = "expense-title";
    titleEl.textContent = item.title;

    const metaEl = document.createElement("div");
    metaEl.className = "expense-meta";

    const badge = document.createElement("span");
    badge.className = "expense-badge";
    badge.textContent = item.category;

    const dateText = document.createTextNode(item.date);
    metaEl.append(badge, dateText);
    leftDiv.append(titleEl, metaEl);

    const rightDiv = document.createElement("div");
    rightDiv.className = "expense-right";

    const amountEl = document.createElement("span");
    amountEl.className = "expense-amount";
    amountEl.textContent = formatMoney(item.amount);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", `Delete ${item.title}`);
    deleteBtn.textContent = "×";
    deleteBtn.addEventListener("click", () => {
      expenses = expenses.filter((entry) => entry.id !== item.id);
      saveState();
      render();
    });

    rightDiv.append(amountEl, deleteBtn);
    li.append(leftDiv, rightDiv);
    expenseList.appendChild(li);
  });
}

function render() {
  renderSummary();
  renderExpenses();
}

saveBudgetBtn.addEventListener("click", () => {
  const parsed = Number(budgetInput.value);
  if (Number.isNaN(parsed) || parsed < 0) {
    return;
  }
  monthlyBudget = parsed;
  saveState();
  renderSummary();
});

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!title || Number.isNaN(amount) || amount <= 0 || !date) {
    return;
  }

  expenses.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title,
    amount,
    category,
    date,
  });

  saveState();
  render();

  expenseForm.reset();
  dateInput.value = new Date().toISOString().split("T")[0];
  titleInput.focus();
});

filterCategory.addEventListener("change", renderExpenses);

clearAllBtn.addEventListener("click", () => {
  if (expenses.length === 0) return;
  expenses = [];
  saveState();
  render();
});

// Initialize default date and saved budget value
dateInput.value = new Date().toISOString().split("T")[0];
if (monthlyBudget > 0) {
  budgetInput.value = monthlyBudget;
}
render();
