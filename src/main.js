import "./styles.css";

const CATEGORIES = [
  "Food & Dining",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Parents",
  "Other",
];

const CATEGORY_COLORS = {
  "Food & Dining": "#f2a65a",
  Transport: "#6d8df5",
  Shopping: "#b28ae3",
  Bills: "#48b7a5",
  Health: "#ee7e88",
  Entertainment: "#e5bd4f",
  Parents: "#cc79a7",
  Other: "#9aa4b2",
};

const ICONS = {
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  receipt: '<path d="M5 3.5h14v17l-3.5-2-3.5 2-3.5-2L5 20.5z"/><path d="M8.5 8h7M8.5 12h7M8.5 16h3"/>',
  chart: '<path d="M4 19.5h16"/><path d="M7 16v-4M12 16V6M17 16V9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.2 4.2"/>',
  chevronLeft: '<path d="m14.5 18-6-6 6-6"/>',
  chevronRight: '<path d="m9.5 18 6-6-6-6"/>',
  close: '<path d="m18 6-12 12M6 6l12 12"/>',
  wallet: '<rect x="3.5" y="5.5" width="17" height="14" rx="2.5"/><path d="M3.5 8V6.5A2.5 2.5 0 0 1 6 4h12"/><path d="M20.5 11h-5a2 2 0 0 0 0 4h5"/><path d="M15.5 13h.01"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 14h11l1-14M9 7V4h6v3"/>',
  edit: '<path d="m15 5 4 4"/><path d="M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20z"/>',
};

let initialStorageError = "";

const state = {
  expenses: readArray("spendwise-expenses", "expenses"),
  incomes: readObject("spendwise-incomes", "incomes"),
  theme: readTheme(),
  month: monthKey(new Date()),
  search: "",
  category: "All categories",
  modal: "",
  editingExpenseId: "",
  formValues: null,
  formError: "",
  incomeFormError: "",
  exportError: "",
  storageError: initialStorageError,
};

function readArray(key, label) {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) return parsed;
    initialStorageError = `Saved ${label} data could not be read.`;
  } catch {
    initialStorageError = `Browser storage is unavailable or ${label} data could not be read.`;
  }
  return [];
}

function readObject(key, label) {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return {};
    const parsed = JSON.parse(stored);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    initialStorageError = `Saved ${label} data could not be read.`;
  } catch {
    initialStorageError = `Browser storage is unavailable or ${label} data could not be read.`;
  }
  return {};
}

function readTheme() {
  try {
    const theme = localStorage.getItem("spendwise-theme");
    return ["light", "dark", "creative"].includes(theme) ? theme : "light";
  } catch {
    initialStorageError = "Browser storage is unavailable. Your theme preference may not be saved.";
    return "light";
  }
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function dateToInput(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function readableDate(dateString, options = { month: "short", day: "numeric", year: "numeric" }) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, options).format(new Date(year, month - 1, day));
}

function monthTitle(key) {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
}

function categoryIcon(category) {
  return {
    "Food & Dining": "🍜",
    Parents: "👨‍👩‍👧‍👦",
    Transport: "🚕",
    Shopping: "🛍️",
    Bills: "🧾",
    Health: "💊",
    Entertainment: "🎬",
    Other: "✦",
  }[category] || "✦";
}

function currentMonthExpenses() {
  return state.expenses.filter((expense) => expense.date?.slice(0, 7) === state.month);
}

function filteredMonthExpenses() {
  const query = state.search.toLowerCase();
  return currentMonthExpenses()
    .filter((expense) => state.category === "All categories" || expense.category === state.category)
    .filter((expense) => `${expense.title} ${expense.category} ${expense.note || ""}`.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || "").localeCompare(a.createdAt || ""));
}

function getIncome() {
  const amount = Number(state.incomes[state.month] ?? 35000);
  return Number.isFinite(amount) && amount >= 0 ? amount : 35000;
}

function saveExpenses(nextExpenses) {
  state.expenses = nextExpenses;
  try {
    localStorage.setItem("spendwise-expenses", JSON.stringify(nextExpenses));
    state.storageError = "";
  } catch {
    state.storageError = "Could not save expenses to browser storage. Check your browser settings or available space.";
  }
}

function renderAlert(total, income, remaining) {
  if (income <= 0) {
    return { tone: "neutral", message: "Set a monthly income to see your remaining balance and spending alerts." };
  }
  const usedPercent = (total / income) * 100;
  if (total >= income) {
    return { tone: "warning", message: `You've spent more than your monthly income. You're over by ${money(Math.abs(remaining))}. Pause non-essential spending and review your expenses.` };
  }
  if (usedPercent >= 90) {
    return { tone: "warning", message: `You've used ${Math.floor(usedPercent)}% of your income, with ${money(remaining)} left. Consider pausing non-essential spending.` };
  }
  if (usedPercent >= 70) {
    return { tone: "caution", message: `You've used ${Math.floor(usedPercent)}% of your income. ${money(remaining)} remains, so try keeping the rest of the month light.` };
  }
  return null;
}

function renderModal() {
  if (state.modal === "expense") {
    const editing = Boolean(state.editingExpenseId);
    const values = state.formValues || {
      title: "",
      amount: "",
      category: CATEGORIES[0],
      date: dateToInput(new Date()),
      note: "",
    };
    return `
      <div class="modal-backdrop" data-action="backdrop-close">
        <section class="expense-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-header">
            <div><span class="modal-kicker">${editing ? "EDIT TRANSACTION" : "NEW TRANSACTION"}</span><h2 id="modal-title">${editing ? "Edit expense" : "Add an expense"}</h2><p>${editing ? "Update the details for this expense." : "Keep track of where your money goes."}</p></div>
            <button class="icon-button modal-close" data-action="close-modal" aria-label="Close">${icon("close")}</button>
          </div>
          <form data-form="expense">
            <label class="form-label">What did you spend on?
              <input name="title" autofocus value="${escapeHtml(values.title)}" placeholder="e.g. Lunch with friends" maxlength="70" required>
            </label>
            <div class="form-row">
              <label class="form-label">Amount
                <span class="amount-input"><span>₹</span><input name="amount" type="number" min="0.01" step="0.01" value="${escapeHtml(values.amount)}" placeholder="0.00" required></span>
              </label>
              <label class="form-label">Date
                <input name="date" type="date" max="${dateToInput(new Date())}" value="${escapeHtml(values.date)}" required>
              </label>
            </div>
            <label class="form-label">Category
              <select name="category">${CATEGORIES.map((category) => `<option${values.category === category ? " selected" : ""}>${escapeHtml(category)}</option>`).join("")}</select>
            </label>
            <label class="form-label">Note <span class="optional-label">OPTIONAL</span>
              <input name="note" value="${escapeHtml(values.note)}" placeholder="Add a little detail" maxlength="100">
            </label>
            ${state.formError ? `<p class="form-error" role="alert">${escapeHtml(state.formError)}</p>` : ""}
            <div class="modal-actions">
              <button type="button" class="secondary-button" data-action="close-modal">Cancel</button>
              <button type="submit" class="primary-button">${icon(editing ? "edit" : "plus", 17)} ${editing ? "Save changes" : "Save expense"}</button>
            </div>
          </form>
        </section>
      </div>`;
  }

  if (state.modal === "income") {
    return `
      <div class="modal-backdrop" data-action="backdrop-close">
        <section class="expense-modal income-modal" role="dialog" aria-modal="true" aria-labelledby="income-modal-title">
          <div class="modal-header">
            <div><span class="modal-kicker">MONTHLY BUDGET</span><h2 id="income-modal-title">Set your income</h2><p>${escapeHtml(monthTitle(state.month))} take-home income.</p></div>
            <button class="icon-button modal-close" data-action="close-modal" aria-label="Close">${icon("close")}</button>
          </div>
          <form data-form="income">
            <label class="form-label">Monthly income
              <span class="amount-input"><span>₹</span><input name="income" autofocus type="number" min="0" step="0.01" value="${getIncome()}" placeholder="35000" required></span>
            </label>
            ${state.incomeFormError ? `<p class="form-error" role="alert">${escapeHtml(state.incomeFormError)}</p>` : ""}
            <div class="modal-actions">
              <button type="button" class="secondary-button" data-action="close-modal">Cancel</button>
              <button type="submit" class="primary-button">Save income</button>
            </div>
          </form>
        </section>
      </div>`;
  }
  return "";
}

function renderApp() {
  const now = new Date();
  const expenses = currentMonthExpenses();
  const visibleExpenses = filteredMonthExpenses();
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const visibleTotal = visibleExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const income = getIncome();
  const remaining = income - total;
  const daysInMonth = new Date(
    Number(state.month.slice(0, 4)),
    Number(state.month.slice(5, 7)),
    0,
  ).getDate();
  const dailyAverage = total / Math.max(1, daysInMonth);
  const categoryTotals = CATEGORIES
    .map((category) => ({
      category,
      total: expenses.filter((expense) => expense.category === category)
        .reduce((sum, expense) => sum + Number(expense.amount || 0), 0),
    }))
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);
  const highestCategory = categoryTotals[0];
  const weeklyTotals = [0, 0, 0, 0, 0];
  expenses.forEach((expense) => {
    const day = Number(expense.date.slice(8, 10));
    weeklyTotals[Math.min(4, Math.floor((day - 1) / 7))] += Number(expense.amount || 0);
  });
  const maxWeek = Math.max(...weeklyTotals, 1);
  const alert = renderAlert(total, income, remaining);
  const categoryOptions = CATEGORIES.map((category) =>
    `<option${state.category === category ? " selected" : ""}>${escapeHtml(category)}</option>`,
  ).join("");

  document.querySelector("#root").innerHTML = `
    <div class="app-shell" data-theme="${escapeHtml(state.theme)}">
      <aside class="sidebar">
        <a class="brand" href="#" aria-label="Spendwise home">
          <span class="brand-mark">${icon("wallet", 22)}</span><span>spendwise<span class="brand-dot">.</span></span>
        </a>
        <div class="nav-label">WORKSPACE</div>
        <nav class="side-nav" aria-label="Main navigation">
          <a class="nav-item active" href="#overview">${icon("grid")} Overview</a>
          <a class="nav-item" href="#transactions">${icon("receipt")} Transactions</a>
          <a class="nav-item" href="#insights">${icon("chart")} Insights</a>
        </nav>
        <div class="sidebar-bottom">
          <div class="tip-card"><div class="tip-spark">✳</div><p class="tip-title">Small steps add up.</p><p class="tip-copy">Keep track of today, feel good about tomorrow.</p></div>
          <div class="profile"><div class="profile-avatar">Y</div><div class="profile-copy"><strong>Your space</strong><span>Personal account</span></div><button class="icon-button profile-menu" aria-label="Account options">${icon("more")}</button></div>
        </div>
      </aside>

      <main class="main-content" id="overview">
        <header class="topbar">
          <div class="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div>
          <div class="topbar-right">
            <span class="today-label"><span class="status-dot"></span> All changes saved</span>
            <label class="theme-picker"><span aria-hidden="true">✦</span>
              <select aria-label="Color theme" data-field="theme">
                <option value="light"${state.theme === "light" ? " selected" : ""}>Light</option>
                <option value="dark"${state.theme === "dark" ? " selected" : ""}>Dark</option>
                <option value="creative"${state.theme === "creative" ? " selected" : ""}>Creative colors</option>
              </select>
            </label>
            <div class="topbar-avatar">Y</div>
          </div>
        </header>

        <div class="page-content">
          <section class="page-heading">
            <div><p class="eyebrow">${escapeHtml(new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(now))}</p>
              <h1>Your money, <span>in focus.</span></h1><p class="heading-subtitle">A little clarity goes a long way. Here's your spending at a glance.</p>
            </div>
            <button class="primary-button" data-action="add-expense">${icon("plus", 18)} Add expense</button>
          </section>

          ${state.storageError ? `<div class="storage-warning" role="status">${escapeHtml(state.storageError)}</div>` : ""}

          <section class="month-toolbar" aria-label="Choose a month">
            <div><div class="section-kicker">MONTHLY OVERVIEW</div>
              <div class="month-picker">
                <button class="icon-button month-arrow" data-action="previous-month" aria-label="Previous month">${icon("chevronLeft")}</button>
                <h2>${escapeHtml(monthTitle(state.month))}</h2>
                <button class="icon-button month-arrow" data-action="next-month" aria-label="Next month">${icon("chevronRight")}</button>
              </div>
            </div>
            <div class="period-pill">${icon("calendar", 16)} ${state.month === monthKey(now) ? "From the 1st to today" : "Full calendar month"}</div>
          </section>

          <section class="summary-grid" aria-label="Monthly spending summary">
            <article class="summary-card total-card">
              <div class="summary-top"><span class="summary-label">Total spent</span><span class="summary-icon peach">${icon("wallet")}</span></div>
              <div class="summary-value">${money(total)}</div><div class="summary-foot"><span class="soft-chip">${icon("calendar", 14)} ${escapeHtml(monthTitle(state.month).split(" ")[0])}</span><span>since the 1st</span></div><div class="card-decoration" aria-hidden="true"></div>
            </article>
            <article class="summary-card">
              <div class="summary-top"><span class="summary-label">Expenses logged</span><span class="summary-icon lavender">${icon("receipt")}</span></div>
              <div class="summary-value">${expenses.length}<span class="value-unit">${expenses.length === 1 ? " entry" : " entries"}</span></div><div class="summary-foot"><span class="summary-note">Your monthly activity</span></div>
            </article>
            <article class="summary-card">
              <div class="summary-top"><span class="summary-label">Daily average</span><span class="summary-icon mint">${icon("chart")}</span></div>
              <div class="summary-value">${money(dailyAverage)}</div><div class="summary-foot"><span class="trend-mark">${icon("arrowUp", 14)}</span><span class="summary-note">Based on all days this month</span></div>
            </article>
            <article class="summary-card">
              <div class="summary-top"><span class="summary-label">Top category</span><span class="summary-icon yellow">${highestCategory ? categoryIcon(highestCategory.category) : "✦"}</span></div>
              <div class="summary-value category-value">${escapeHtml(highestCategory?.category || "—")}</div><div class="summary-foot"><span class="summary-note">${highestCategory ? `${money(highestCategory.total)} this month` : "Add an expense to get started"}</span></div>
            </article>
            <article class="summary-card income-card">
              <div class="summary-top"><span class="summary-label">Monthly income</span><span class="summary-icon mint">${icon("wallet")}</span></div>
              <div class="summary-value">${money(income)}</div><div class="summary-foot"><span class="summary-note">Your monthly take-home</span><button class="edit-income-button" data-action="edit-income">Edit</button></div>
            </article>
            <article class="summary-card remaining-card ${remaining < 0 ? "over-budget" : ""}">
              <div class="summary-top"><span class="summary-label">Remaining</span><span class="summary-icon ${remaining < 0 ? "peach" : "mint"}">${icon("wallet")}</span></div>
              <div class="summary-value">${money(remaining)}</div><div class="summary-foot"><span class="summary-note">Income minus expenses</span></div>
            </article>
          </section>

          ${alert ? `<div class="spending-alert ${alert.tone}" role="status"><span class="alert-symbol">${alert.tone === "warning" ? "!" : "✳"}</span><p>${escapeHtml(alert.message)}</p></div>` : ""}

          <section class="content-grid">
            <article class="panel spending-panel" id="insights">
              <div class="panel-header"><div><h3>Spending overview</h3><p>Your expenses, week by week</p></div><span class="panel-period">${escapeHtml(monthTitle(state.month).split(" ")[0])}</span></div>
              <div class="chart-total"><strong>${money(total)}</strong><span>total this month</span></div>
              <div class="bar-chart" role="img" aria-label="Weekly spending for ${escapeHtml(monthTitle(state.month))}">
                ${weeklyTotals.map((amount, index) => `<div class="bar-column"><div class="bar-track"><div class="bar-fill ${amount > 0 ? "has-value" : ""}" style="height:${amount ? Math.max(8, (amount / maxWeek) * 100) : 3}%" title="${money(amount)}"></div></div><span class="bar-label">${["1–7", "8–14", "15–21", "22–28", "29–31"][index]}</span></div>`).join("")}
              </div>
              <div class="chart-axis"><span>Days of the month</span><span>INR (₹)</span></div>
            </article>

            <article class="panel category-panel">
              <div class="panel-header"><div><h3>By category</h3><p>Where your money goes</p></div><button class="icon-button subtle-button" aria-label="Category options">${icon("more")}</button></div>
              ${categoryTotals.length ? `<div class="category-total">${money(total)} <span>total</span></div><div class="category-list">${categoryTotals.slice(0, 4).map(({ category, total: amount }) => `<div class="category-row"><span class="category-emoji">${categoryIcon(category)}</span><div class="category-info"><div class="category-heading"><span>${escapeHtml(category)}</span><strong>${money(amount)}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${(amount / total) * 100}%;background-color:${CATEGORY_COLORS[category]}"></div></div></div></div>`).join("")}</div>` : `<div class="empty-mini"><span class="empty-mini-icon">✳</span><strong>No categories yet</strong><span>Your spending breakdown will appear here.</span></div>`}
            </article>
          </section>

          <section class="panel transactions-panel" id="transactions">
            <div class="transactions-header">
              <div><h3>Recent transactions</h3><p>Your expense activity for ${escapeHtml(monthTitle(state.month))}</p></div>
              <div class="transaction-tools">
                <label class="search-field">${icon("search", 17)}<input data-field="search" value="${escapeHtml(state.search)}" placeholder="Search expenses" aria-label="Search expenses"></label>
                <select class="filter-select" data-field="category-filter" aria-label="Filter by category">
                  <option${state.category === "All categories" ? " selected" : ""}>All categories</option>${categoryOptions}
                </select>
                <div class="export-actions" aria-label="Download transactions">
                  <button class="export-button" data-action="export-csv" ${visibleExpenses.length ? "" : "disabled"}>CSV</button>
                  <button class="export-button" data-action="export-pdf" ${visibleExpenses.length ? "" : "disabled"}>PDF</button>
                </div>
              </div>
            </div>
            ${state.exportError ? `<p class="export-error" role="alert">${escapeHtml(state.exportError)}</p>` : ""}
            ${visibleExpenses.length ? `
              <div class="transaction-table-wrap">
                <table class="transaction-table">
                  <thead><tr><th>Expense</th><th>Category</th><th>Date</th><th>Amount</th><th><span class="sr-only">Actions</span></th></tr></thead>
                  <tbody>${visibleExpenses.map((expense) => `
                    <tr>
                      <td><div class="expense-name-cell"><span class="expense-icon" style="background-color:${CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.Other}1c">${categoryIcon(expense.category)}</span><span class="expense-title-wrap"><strong>${escapeHtml(expense.title)}</strong>${expense.note ? `<small>${escapeHtml(expense.note)}</small>` : ""}</span></div></td>
                      <td><span class="category-tag"><i style="background-color:${CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.Other}"></i>${escapeHtml(expense.category)}</span></td>
                      <td class="date-cell">${escapeHtml(readableDate(expense.date))}</td>
                      <td class="amount-cell">− ${money(Number(expense.amount))}</td>
                      <td class="row-actions">
                        <button class="icon-button edit-button" data-action="edit-expense" data-id="${escapeHtml(expense.id)}" aria-label="Edit ${escapeHtml(expense.title)}">${icon("edit", 17)}</button>
                        <button class="icon-button delete-button" data-action="delete-expense" data-id="${escapeHtml(expense.id)}" aria-label="Delete ${escapeHtml(expense.title)}">${icon("trash", 17)}</button>
                      </td>
                    </tr>`).join("")}
                  </tbody>
                </table>
              </div>` : `
              <div class="empty-state"><div class="empty-art"><span>✦</span><span>＋</span><span>✳</span></div>
                <h4>${expenses.length ? "No matching expenses" : "A fresh month, a fresh start."}</h4>
                <p>${expenses.length ? "Try another search or category filter." : `Add your first expense for ${escapeHtml(monthTitle(state.month))} and it’ll show up here.`}</p>
                ${expenses.length ? "" : `<button class="text-button" data-action="add-expense">${icon("plus", 16)} Add your first expense</button>`}
              </div>`}
            <div class="table-footer"><span>Showing ${visibleExpenses.length} of ${expenses.length} expenses</span><span>Month starts on day 1 <span class="footer-dot">·</span> ${escapeHtml(monthTitle(state.month))}</span></div>
          </section>
          <footer class="page-footer">Made for a little more financial peace <span>✳</span></footer>
        </div>
      </main>
      ${renderModal()}
    </div>`;

  if (state.modal) {
    document.querySelector(".expense-modal input[autofocus]")?.focus();
  }
}

function persistIncome(amount) {
  state.incomes = { ...state.incomes, [state.month]: amount };
  try {
    localStorage.setItem("spendwise-incomes", JSON.stringify(state.incomes));
    state.storageError = "";
  } catch {
    state.storageError = "Could not save income to browser storage. Check your browser settings or available space.";
  }
}

function csvCell(value) {
  const text = String(value ?? "");
  const safeText = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

function downloadCsv() {
  try {
    const expenses = filteredMonthExpenses();
    const total = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const rows = [
      ["Date", "Expense", "Category", "Note", "Amount (INR)"],
      ...expenses.map((expense) => [expense.date, expense.title, expense.category, expense.note || "", Number(expense.amount).toFixed(2)]),
      ["", "", "", "Total", total.toFixed(2)],
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `spendwise-transactions-${state.month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    state.exportError = "";
  } catch {
    state.exportError = "Could not export the CSV file. Please try again.";
    renderApp();
  }
}

async function downloadPdf() {
  try {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const expenses = filteredMonthExpenses();
    const total = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const document = new jsPDF();
    const pageWidth = document.internal.pageSize.getWidth();
    const rightMargin = 14;
    const formatInr = (amount) => `INR ${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    document.setFont("helvetica", "bold");
    document.setFontSize(18);
    document.setTextColor(39, 53, 48);
    document.text("Spendwise - Transaction report", rightMargin, 19);
    document.setFont("helvetica", "normal");
    document.setFontSize(10);
    document.setTextColor(105, 117, 110);
    document.text(monthTitle(state.month), rightMargin, 26);
    document.text(`${expenses.length} transactions  |  Total: ${formatInr(total)}`, rightMargin, 33);

    autoTable(document, {
      startY: 40,
      head: [["Date", "Expense", "Category", "Note", "Amount (INR)"]],
      body: expenses.map((expense) => [
        expense.date,
        expense.title,
        expense.category,
        expense.note || "",
        Number(expense.amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      ]),
      foot: [["", "", "", "Total", total.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })]],
      margin: { left: rightMargin, right: rightMargin },
      styles: { font: "helvetica", fontSize: 8, cellPadding: 2.5, overflow: "linebreak" },
      headStyles: { fillColor: [47, 120, 102], textColor: [255, 255, 255] },
      footStyles: { fillColor: [239, 246, 242], textColor: [39, 53, 48], fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 249] },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 43 },
        2: { cellWidth: 34 },
        3: { cellWidth: 48 },
        4: { cellWidth: 32, halign: "right" },
      },
      didDrawPage: (data) => {
        document.setFontSize(8);
        document.setTextColor(145, 153, 148);
        document.text(`Page ${data.pageNumber}`, pageWidth - rightMargin, document.internal.pageSize.getHeight() - 8, { align: "right" });
      },
    });

    document.save(`spendwise-transactions-${state.month}.pdf`);
    state.exportError = "";
  } catch {
    state.exportError = "Could not export the PDF file. Please try again.";
    renderApp();
  }
}

function setMonth(offset) {
  const [year, month] = state.month.split("-").map(Number);
  state.month = monthKey(new Date(year, month - 1 + offset, 1));
  renderApp();
}

document.addEventListener("click", async (event) => {
  const actionElement = event.target.closest("[data-action]");
  if (!actionElement) return;

  const action = actionElement.dataset.action;
  if (action === "backdrop-close" && event.target !== actionElement) return;

  if (action === "previous-month") setMonth(-1);
  if (action === "next-month") setMonth(1);
  if (action === "add-expense") {
    state.formError = "";
    state.editingExpenseId = "";
    state.formValues = null;
    state.modal = "expense";
    renderApp();
  }
  if (action === "edit-expense") {
    const expense = state.expenses.find((item) => item.id === actionElement.dataset.id);
    if (!expense) return;
    state.formError = "";
    state.editingExpenseId = expense.id;
    state.formValues = {
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      note: expense.note || "",
    };
    state.modal = "expense";
    renderApp();
  }
  if (action === "edit-income") {
    state.incomeFormError = "";
    state.modal = "income";
    renderApp();
  }
  if (action === "close-modal" || action === "backdrop-close") {
    state.modal = "";
    state.editingExpenseId = "";
    state.formValues = null;
    state.formError = "";
    state.incomeFormError = "";
    renderApp();
  }
  if (action === "delete-expense") {
    saveExpenses(state.expenses.filter((expense) => expense.id !== actionElement.dataset.id));
    renderApp();
  }
  if (action === "export-csv") downloadCsv();
  if (action === "export-pdf") await downloadPdf();
});

document.addEventListener("input", (event) => {
  if (event.target.matches('[data-field="search"]')) {
    const cursor = event.target.selectionStart;
    state.search = event.target.value;
    renderApp();
    const searchInput = document.querySelector('[data-field="search"]');
    searchInput?.focus();
    searchInput?.setSelectionRange(cursor, cursor);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches('[data-field="category-filter"]')) {
    state.category = event.target.value;
    renderApp();
  }
  if (event.target.matches('[data-field="theme"]')) {
    state.theme = event.target.value;
    try {
      localStorage.setItem("spendwise-theme", state.theme);
      state.storageError = "";
    } catch {
      state.storageError = "Could not save your theme preference. Check your browser settings or available space.";
    }
    renderApp();
  }
});

document.addEventListener("submit", (event) => {
  const formType = event.target.dataset.form;
  if (!formType) return;
  event.preventDefault();
  const formData = new FormData(event.target);

  if (formType === "expense") {
    state.formError = "";
    const title = String(formData.get("title") || "").trim();
    const amount = Number(formData.get("amount"));
    const date = String(formData.get("date") || "");
    const values = {
      title,
      amount: formData.get("amount") || "",
      category: String(formData.get("category") || CATEGORIES[0]),
      date,
      note: String(formData.get("note") || "").trim(),
    };
    state.formValues = values;
    if (!title) state.formError = "Add a name for this expense.";
    else if (!Number.isFinite(amount) || amount <= 0) state.formError = "Enter an amount greater than zero.";
    else if (!date) state.formError = "Choose a date for this expense.";
    else if (date > dateToInput(new Date())) state.formError = "Expenses can be dated today or earlier.";
    else {
      if (state.editingExpenseId) {
        const existingExpense = state.expenses.find((expense) => expense.id === state.editingExpenseId);
        if (!existingExpense) {
          state.formError = "This expense could not be found. Close the form and refresh your transactions.";
        } else {
          saveExpenses(state.expenses.map((expense) => (
            expense.id === state.editingExpenseId
              ? { ...expense, ...values, amount }
              : expense
          )));
        }
      } else {
        const expense = {
          id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          ...values,
          amount,
          createdAt: new Date().toISOString(),
        };
        saveExpenses([expense, ...state.expenses]);
      }

      if (!state.formError) {
        state.month = date.slice(0, 7);
        state.editingExpenseId = "";
        state.formValues = null;
        state.modal = "";
      }
    }
  }

  if (formType === "income") {
    const incomeInput = String(formData.get("income") || "").trim();
    const amount = Number(incomeInput);
    if (!incomeInput || !Number.isFinite(amount) || amount < 0) {
      state.incomeFormError = "Enter a valid income amount of zero or more.";
    } else {
      persistIncome(amount);
      state.incomeFormError = "";
      state.modal = "";
    }
  }

  renderApp();
});

renderApp();
