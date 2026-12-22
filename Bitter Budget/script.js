
const defaultCategories = [
    { name: "Needs & Bills", percentage: 50 },
    { name: "Savings", percentage: 20 },
    { name: "Personal Spending", percentage: 20 },
    { name: "Investing", percentage: 10 }
];

// Load saved categories or use defaults
let categories = loadCategories();

// Connect HTML elements
const editor = document.getElementById("category-editor");
const addButton = document.getElementById("add-category-button");
const saveButton = document.getElementById("save-budget-button");
const calculateButton = document.getElementById("calculate-button");

// Render categories when the app starts
renderCategories();

// Button events
addButton.addEventListener("click", addCategory);
saveButton.addEventListener("click", saveBudget);
calculateButton.addEventListener("click", calculateBudget);


// Load saved categories
function loadCategories() {
    try {
        const saved = localStorage.getItem("smartBudgetCategories");

        if (saved) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Could not load saved budget:", error);
    }

    return defaultCategories.map(category => ({ ...category }));
}


// Display categories in the editor
function renderCategories() {

    editor.innerHTML = "";

    categories.forEach((category, index) => {

        const row = document.createElement("div");
        row.className = "category-row";

        // Category name input
        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.value = category.name;
        nameInput.placeholder = "Category name";
        nameInput.setAttribute("aria-label", "Category name");

        nameInput.addEventListener("input", function () {
            category.name = nameInput.value;
        });

        // Percentage input
        const percentageInput = document.createElement("input");
        percentageInput.type = "number";
        percentageInput.value = category.percentage;
        percentageInput.min = "0";
        percentageInput.max = "100";
        percentageInput.step = "1";
        percentageInput.placeholder = "%";
        percentageInput.setAttribute("aria-label", "Percentage");

        percentageInput.addEventListener("input", function () {
            category.percentage = Number(percentageInput.value);
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            categories.splice(index, 1);
            renderCategories();
        });

        // Put inputs inside the row
        row.appendChild(nameInput);
        row.appendChild(percentageInput);
        row.appendChild(deleteButton);

        // Put row inside editor
        editor.appendChild(row);

    });

    updatePercentageTotal();
}


// Add a new category
function addCategory() {

    categories.push({
        name: "New Category",
        percentage: 0
    });

    renderCategories();
}


// Calculate total percentage
function getTotalPercentage() {

    return categories.reduce(function (total, category) {
        return total + category.percentage;
    }, 0);

}


// Display percentage total
function updatePercentageTotal() {

    const total = getTotalPercentage();

    document.getElementById("total-percentage").textContent =
        "Total: " + total + "%";

}


// Save budget settings
function saveBudget() {

    const message = document.getElementById("settings-message");

    const total = getTotalPercentage();

    if (categories.length === 0) {
        message.textContent = "Add at least one category.";
        return;
    }

    if (categories.some(category => category.name.trim() === "")) {
        message.textContent = "Every category needs a name.";
        return;
    }

    if (categories.some(category =>
        !Number.isFinite(category.percentage) ||
        category.percentage < 0 ||
        category.percentage > 100
    )) {
        message.textContent =
            "Percentages must be between 0 and 100.";
        return;
    }

    if (total !== 100) {
        message.textContent =
            "Your percentages must add up to 100%.";
        return;
    }

    localStorage.setItem(
        "smartBudgetCategories",
        JSON.stringify(categories)
    );

    message.textContent = "Budget settings saved successfully!";

}


// Calculate paycheck allocations
function calculateBudget() {

    const paycheck = Number(
        document.getElementById("paycheck").value
    );

    const results = document.getElementById("results");
    const advice = document.getElementById("advice");

    if (!Number.isFinite(paycheck) || paycheck <= 0) {
        results.textContent = "Please enter a valid paycheck.";
        advice.textContent = "";
        return;
    }

    if (categories.length === 0 || getTotalPercentage() !== 100) {
        results.textContent =
            "Your categories must add up to 100% before budgeting.";
        advice.textContent = "";
        return;
    }

    results.innerHTML = "";

    categories.forEach(function (category) {

        const amount =
            paycheck * category.percentage / 100;

        const row = document.createElement("p");

        row.textContent =
            category.name + ": " +
            category.percentage + "% — $" +
            amount.toFixed(2);

        results.appendChild(row);

    });

    giveAdvice(paycheck);

}


// Basic financial advice
function giveAdvice(paycheck) {

    const savingsCategory = categories.find(function (category) {
        return category.name.toLowerCase().includes("saving");
    });

    const savingsAmount = savingsCategory
        ? paycheck * savingsCategory.percentage / 100
        : 0;

    let adviceText =
        "Your paycheck is $" + paycheck.toFixed(2) + ". ";

    if (savingsAmount > 0) {
        adviceText +=
            "You're allocating $" + savingsAmount.toFixed(2) +
            " toward savings. ";
    } else {
        adviceText +=
            "Consider adding a savings category to your budget. ";
    }

    adviceText +=
        "Make sure upcoming bills and essential expenses are covered " +
        "before spending money on wants.";

    document.getElementById("advice").textContent = adviceText;

}
