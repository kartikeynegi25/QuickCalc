// govt tax preset (editable)
const TAX_PRESETS = {
    india_5: { rate: 5, currency: "₹", split: "gst" },
    india_18: { rate: 18, currency: "₹", split: "gst" },
    india_12: {rate: 12, currency: "₹", split: "gst" },
    us_8: {rate: 8, currency: "$", split: null },
    uk_20: {rate: 20, currency: "£", split: null },
    aus_10: {rate: 10, currency: "A$", split: null },
    custom: {rate: 0, currency: "₹", split: null }
};

// 1- click demo preset
const DEMOS = {
    coffee: {
        name: "Iced Latte",
        currency: "₹",
        preset: "india_5",
        taxRate: 5,
        wastage: 5,
        margin: 65,
        items: [
            { id: 1, name: "Espresso beans (18g)", amount: 18 },
            { id: 2, name: "Milk & ice", amount: 16 },
            { id: 3, name: "Syrup", amount: 6 },
            { id: 4, name: "Cup, lid & straw", amount: 9}
        ]
    },
    hoodie: {
        name: "Oversized Hoodie",
        currency: "₹",
        preset: "india_12",
        taxRate: 12,
        wastage: 3,
        margin: 45,
        items: [
            { id: 1, name: "Black hoodie", amount: 420},
            { id: 2, name: "Printing / embroidery", amount: 120},
            {id: 3, name: "Polybag & tag", amount: 25},
            {id: 4, name: "Shipping share", amount: 65}
        ]
    },
    service: {
        name: "Landing Page Build",
        currency: "$",
        preset: "us_8",
        taxRate: 8,
        wastage: 10,
        margin: 60,
        items: [
            { id: 1, name: "Your time (8 hrs @ $15)", amount: 120},
            { id: 2, name: "Hosting / tool cost", amount: 15}
        ]
    }
};

let currentMode = "forward";
let costItems = [
    { id: 1, name: "Main material / ingredient", amount: 45 },
    { id: 2, name: "Packaging / cup", amount: 10 }
];

// grab elements
const costListEl = document.getElementById("costList");
const itemNameEl = document.getElementById("itemName");
const currencyEl = document.getElementById("currency");
const taxPresetEl = document.getElementById("taxPreset");
const taxRateEl = document.getElementById("taxRate");
const wastageEl = document.getElementById("wastage");
const targetMarginEl = document.getElementById("targetMargin");
const stickerPriceEl = document.getElementById("stickerPrice");
const roundModeEl = document.getElementById("roundMode");
const addCostBtn = document.getElementById("addCostBtn");

function formatMoney(num) {
    const sym = currencyEl.value;
    return sym + Number(num || 0).toFixed(2);
}

function applyRounding(value, mode) {
    if (mode === "5") return Math.round(value / 5) * 5;
    if (mode === "10") return Math.round(value / 10) * 10;
    if(mode === "9"){
        if (value < 10) return Math.round(value);
        return Math.ceil(value / 10) * 10 -1;
    }
    return value;
}

function renderCostRows() {
    costListEl.innerHTML = "";

    costItems.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cost-row";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "Cost item (e.g. Milk, Shipping)";
    nameInput.value = item.name;
    nameInput.addEventListener("input", (e) => {
        item.name = e.target.value;
    });

    const amountInput = document.createElement("input");
    amountInput.type = "number";
    amountInput.min = "0";
    amountInput.step = "0.01";
    amountInput.value = item.amount;
    amountInput.addEventListener("input", (e)=> {
        item.amount = parseFloat(e.target.value) || 0;
        calculate();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-remove";
    delBtn.title = "Remove row"
    delBtn.textContent = "x";
    delBtn.addEventListener("click", ()=> {
        // kam se kam 1 row
        if (costItems.length === 1) return;
        costItems = costItems.filter((c) => c.id !== item.id);
        renderCostRows();
        calculate();
    });

    row.appendChild(nameInput);
    row.appendChild(amountInput);
    row.appendChild(delBtn);
    costListEl.appendChild(row);
});
}

function calculate(){
    document.getElementById("previewName").textContent = itemNameEl.value.trim() || "Untitled Item";

    const rawCost = costItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const wastagePct = Math.max(0, parseFloat(wastageEl.value) || 0);
    const bufferedCost = rawCost * (1 + wastagePct / 100);
    const taxPct = Math.max(0, parseFloat(taxRateEl.value) || 0);

    let basePrice = 0;
    let taxAmount = 0;
    let finalPrice = 0;
    let netProfit = 0;
    let actualMarginPct = 0;

    if (currentMode === "forward") {
        let marginPct = parseFloat(targetMarginEl.value) || 0;
        if (marginPct >= 99) marginPct = 99;
        if (marginPct < 0) marginPct = 0;

        basePrice = bufferedCost / (1 - marginPct / 100);
        taxAmount = basePrice * (taxPct / 100);
        finalPrice = applyRounding(basePrice + taxAmount, roundModeEl.value);

        //recalculate base/tax after rounding so numbers match cleanly
        basePrice = finalPrice / (1 + taxPct / 100);
        taxAmount = finalPrice - basePrice;
        netProfit = basePrice - bufferedCost;
        actualMarginPct = basePrice > 0 ? (netProfit / basePrice) * 100 : 0;
    } else {
        finalPrice = Math.max(0, parseFloat(stickerPriceEl.value) || 0);
        basePrice = finalPrice / (1 + taxPct / 100);
        taxAmount = finalPrice - basePrice;
        netProfit = basePrice - bufferedCost;
        actualMarginPct = basePrice > 0 ? (netProfit / basePrice) * 100 : 0;
    }

    // update numbers
    document.getElementById("rawCost").textContent = formatMoney(rawCost);
    document.getElementById("bufferedCost").textContent = formatMoney(bufferedCost);
    document.getElementById("basePrice").textContent = formatMoney(basePrice);
    document.getElementById("taxLabel").textContent = `Tax (${taxPct}%)`;
    document.getElementById("taxAmount").textContent = formatMoney(taxAmount);
    document.getElementById("finalPrice").textContent = formatMoney(finalPrice);

    const profitEl = document.getElementById("netProfit");
    profitEl.textContent = formatMoney(netProfit);
    profitEl.className = netProfit >= 0 ? "green" : "red";

    const marginBadge = document.getElementById("marginBadge");
    marginBadge.textContent = `Actual Margin: ${actualMarginPct.toFixed(1)}%`;
    marginBadge.style.color = netProfit >= 0 ? "#86efac" : "#fca5a5";

    //update stacked ratio bar
    const total = finalPrice > 0 ? finalPrice : 1;
    const costW = Math.max(0, Math.min(100, (bufferedCost / total) * 100));
    const taxW = Math.max(0, Math.min(100, (taxAmount / total) * 100));
    const profitW = Math.max(0, 100 - costW - taxW);
    document.getElementById("barCost").style.width = costW + "%";
    document.getElementById("barProfit").style.width = profitW + "%";
    document.getElementById("barTax").style.width = taxW + "%";

    // for india gst - cgst + sgst separate
    const splitBox = document.getElementById("taxSplitBox");
    const selectedPreset = TAX_PRESETS[taxPresetEl.value];
    if (selectedPreset && selectedPreset.split === "gst" && taxPct > 0) {
        const halfPct = (taxPct / 2).toFixed(2).replace(/\.00$/, "");
        const halfAmt = formatMoney(taxAmount / 2);
        splitBox.style.display = "block";
        splitBox.textContent = `India GST Split: CGST (${halfPct}%) ${halfAmt} + SGST (${halfPct}%) ${halfAmt}`;
    } else {
        splitBox.style.display = "none";
    }
}

// mode switch
document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentMode = btn.dataset.mode;

        const isForward = currentMode === "forward";
        document.getElementById("marginField").style.display = isForward ? "block" : "none";
        document.getElementById("stickerField").style.display = isForward ? "none" : "block";
        document.getElementById("roundingWrap").style.display = isForward ? "block" : "none";
        document.getElementById("modeBadge").textContent = isForward ? "Forward Mode" : "Reverse Mode";
        document.getElementById("heroLabel").textContent = isForward ? "Final Customer Price (with tax)" : "Your Sticker Price (with tax)";
        calculate();
    });
});

// demo preset buttons
document.querySelectorAll(".pill-btn").forEach((btn) => {
    btn.addEventListener("click", () =>{
        const demo = DEMOS[btn.dataset.demo];
        if(!demo) return;
        itemNameEl.value = demo.name;
        currencyEl.value = demo.currency;
        taxPresetEl.value = demo.preset;
        taxRateEl.value = demo.taxRate;
        wastageEl.value = demo.wastage;
        targetMarginEl.value = demo.margin;
        costItems = demo.items.map((item, idx) => ({ ...item, id: Date.now() + idx }));
        renderCostRows();
        calculate();
    });
});

// preset change currency change
taxPresetEl.addEventListener("change", ()=> {
    const preset = TAX_PRESETS[taxPresetEl.value];
    if(preset){
        taxRateEl.value = preset.rate;
        if(taxPresetEl.value !== "custom") {
            currencyEl.value = preset.currency;
        }
    }
    calculate();
});

addCostBtn.addEventListener("click", () =>{
    costItems.push({id: Date.now(), name: "", amount: 0});
    renderCostRows();
});

[itemNameEl, currencyEl, taxRateEl, wastageEl, targetMarginEl, stickerPriceEl, roundModeEl].forEach((el) =>{
    el.addEventListener("input", calculate);
    el.addEventListener("change", calculate);
});

// initial run
renderCostRows();
calculate();
