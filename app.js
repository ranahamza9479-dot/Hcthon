// 5 Default assets for preloading
const defaultAssets = [
    { code: "AST-001", name: "MacBook Pro M2", category: "Laptops", status: "Operational", history: ["Asset preloaded into system."], currentIssue: null },
    { code: "AST-002", name: "Dell 27 Inch Monitor", category: "Displays", status: "Operational", history: ["Asset preloaded into system."], currentIssue: null },
    { code: "AST-003", name: "Office Chair Ergonomic", category: "Furniture", status: "Under Maintenance", history: ["Asset preloaded into system.", "Issue reported: Broken Wheel"], currentIssue: { desc: "Broken Wheel", status: "Reported" } },
    { code: "AST-004", name: "HP LaserJet Printer", category: "Printers", status: "Operational", history: ["Asset preloaded into system."], currentIssue: null },
    { code: "AST-005", name: "Cisco Wi-Fi Router", category: "Networking", status: "Operational", history: ["Asset preloaded into system."], currentIssue: null }
];

let assets = [];
let currentAssetCode = null; // To track which asset is open in modal

// Initialize Data
function init() {
    const stored = localStorage.getItem('assets_data');
    if (stored) {
        assets = JSON.parse(stored);
    } else {
        assets = [...defaultAssets];
        saveToLocalStorage();
    }
    renderAssetTable(assets);
}

function saveToLocalStorage() {
    localStorage.setItem('assets_data', JSON.stringify(assets));
}

// Render Table Data
function renderAssetTable(data) {
    const tbody = document.getElementById('asset-table-body');
    tbody.innerHTML = '';

    data.forEach(asset => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${asset.code}</strong></td>
            <td>${asset.name}</td>
            <td>${asset.category}</td>
            <td><span class="badge ${asset.status === 'Operational' ? 'btn-success' : 'btn-warning'}">${asset.status}</span></td>
            <td><button class="btn btn-primary" onclick="openDetailsModal('${asset.code}')">View/Manage</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// Open and Close Modals
function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

document.getElementById('open-add-modal-btn').addEventListener('click', () => {
    document.getElementById('add-asset-form').reset();
    document.getElementById('code-error').innerText = '';
    openModal('add-asset-modal');
});

// Create New Asset & Validation
document.getElementById('add-asset-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const code = document.getElementById('asset-code').value.trim();
    const name = document.getElementById('asset-name').value.trim();
    const category = document.getElementById('asset-category').value.trim();

    // Duplicate Check
    if (assets.some(a => a.code.toLowerCase() === code.toLowerCase())) {
        document.getElementById('code-error').innerText = "This Asset Code already exists!";
        return;
    }

    const newAsset = {
        code: code,
        name: name,
        category: category,
        status: "Operational",
        history: [`Asset created on ${new Date().toLocaleDateString()}`],
        currentIssue: null
    };

    assets.push(newAsset);
    saveToLocalStorage();
    renderAssetTable(assets);
    closeModal('add-asset-modal');
});

// View Details Page / Modal & QR Generation
function openDetailsModal(code) {
    currentAssetCode = code;
    const asset = assets.find(a => a.code === code);
    
    document.getElementById('det-name').innerText = asset.name;
    document.getElementById('det-code').innerText = asset.code;
    document.getElementById('det-category').innerText = asset.category;
    document.getElementById('det-status').innerText = asset.status;

    // Generate QR Code
    const publicURL = `https://yourdomain.com/assets/${asset.code}`; // Dummy Public URL
    new QRious({
        element: document.getElementById('qr-code'),
        value: publicURL,
        size: 150
    });

    document.getElementById('open-public-btn').onclick = () => {
        alert(`Opening Public URL: ${publicURL}`);
    };

    // Render Issues & Workflow Section
    updateIssueWorkflowSection(asset);

    // Render History Log
    const historyLog = document.getElementById('history-log');
    historyLog.innerHTML = '';
    asset.history.reverse().forEach(log => {
        const li = document.createElement('li');
        li.innerText = log;
        historyLog.appendChild(li);
    });
    asset.history.reverse(); // restore order

    openModal('details-modal');
}

// Update Workflow UI dynamically
function updateIssueWorkflowSection(asset) {
    const activeBox = document.getElementById('active-issue-box');
    const reportBox = document.getElementById('report-issue-box');
    const startFixBtn = document.getElementById('btn-start-fix');
    const resolveBox = document.getElementById('resolve-box');

    if (asset.currentIssue) {
        activeBox.classList.remove('hidden');
        reportBox.classList.add('hidden');
        document.getElementById('issue-desc').innerText = asset.currentIssue.desc;
        document.getElementById('issue-status').innerText = asset.currentIssue.status;

        if (asset.currentIssue.status === 'Reported') {
            startFixBtn.classList.remove('hidden');
            resolveBox.classList.add('hidden');
        } else if (asset.currentIssue.status === 'In Progress') {
            startFixBtn.classList.add('hidden');
            resolveBox.classList.remove('hidden');
            document.getElementById('maintenance-note').value = '';
        }
    } else {
        activeBox.classList.add('hidden');
        reportBox.classList.remove('hidden');
        document.getElementById('new-issue-text').value = '';
    }
}

// Report An Issue
document.getElementById('btn-report-issue').addEventListener('click', () => {
    const text = document.getElementById('new-issue-text').value.trim();
    if (!text) return alert("Please enter issue details.");

    const asset = assets.find(a => a.code === currentAssetCode);
    asset.status = "Under Maintenance";
    asset.currentIssue = { desc: text, status: "Reported" };
    asset.history.push(`Issue reported: "${text}". Status changed to Under Maintenance.`);

    saveToLocalStorage();
    init(); // Refresh data
    openDetailsModal(currentAssetCode); // Refresh modal
});

// Start Maintenance
document.getElementById('btn-start-fix').addEventListener('click', () => {
    const asset = assets.find(a => a.code === currentAssetCode);
    asset.currentIssue.status = "In Progress";
    asset.history.push(`Maintenance started. Issue status updated to In Progress.`);

    saveToLocalStorage();
    openDetailsModal(currentAssetCode);
});

// Resolve Issue
document.getElementById('btn-resolve').addEventListener('click', () => {
    const note = document.getElementById('maintenance-note').value.trim();
    if (!note) return alert("Please add a maintenance note before resolving.");

    const asset = assets.find(a => a.code === currentAssetCode);
    asset.status = "Operational";
    asset.history.push(`Issue resolved. Maintenance Note: "${note}". Status changed back to Operational.`);
    asset.currentIssue = null; // Clear the active issue

    saveToLocalStorage();
    init();
    openDetailsModal(currentAssetCode);
});

// Search and Filter
function filterData() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const statusFilter = document.getElementById('filter-status').value;

    const filtered = assets.filter(asset => {
        const matchesSearch = asset.name.toLowerCase().includes(query) || 
                              asset.code.toLowerCase().includes(query) || 
                              asset.category.toLowerCase().includes(query);
        const matchesStatus = statusFilter === 'all' || asset.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    renderAssetTable(filtered);
}

document.getElementById('search-input').addEventListener('input', filterData);
document.getElementById('filter-status').addEventListener('change', filterData);

// Reset Demo Data Option
document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm("Are you sure you want to reset all data to default preloaded assets?")) {
        localStorage.removeItem('assets_data');
        init();
    }
});

// Fire Init on page load
init();