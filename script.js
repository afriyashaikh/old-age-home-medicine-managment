// GOLDEN YEARS - MEDICINE MANAGEMENT SYSTEM

let residents = JSON.parse(localStorage.getItem("residents") || "[]");
let medicines = JSON.parse(localStorage.getItem("medicines") || "[]");
let schedules = JSON.parse(localStorage.getItem("schedules") || "[]");
let doses = JSON.parse(localStorage.getItem("doses") || "[]");

function saveData() {
    localStorage.setItem("residents", JSON.stringify(residents));
    localStorage.setItem("medicines", JSON.stringify(medicines));
    localStorage.setItem("schedules", JSON.stringify(schedules));
    localStorage.setItem("doses", JSON.stringify(doses));
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    })[c]);
}

function showSection(id) {
    document.getElementById(id)?.scrollIntoView({
        behavior: "smooth"
    });
}

function updateResidents() {
    document.getElementById("residentTable").innerHTML =
        residents.map((r, i) => `
        <tr>
            <td>${safe(r.name)}</td>
            <td>${safe(r.age)}</td>
            <td>${safe(r.room)}</td>
            <td>${safe(r.condition)}</td>
            <td><button onclick="deleteResident(${i})">Delete</button></td>
        </tr>`).join("");

    document.getElementById("scheduleResident").innerHTML =
        '<option value="">Select Resident</option>' +
        residents.map((r, i) =>
            `<option value="${i}">${safe(r.name)}</option>`
        ).join("");

    document.getElementById("residentCount").textContent =
        residents.length;
}

function deleteResident(i) {
    residents.splice(i, 1);
    saveData();
    refresh();
}

// ADD RESIDENT
document.getElementById("residentForm").addEventListener("submit", e => {
    e.preventDefault();

    residents.push({
        name: document.getElementById("residentName").value.trim(),
        age: document.getElementById("residentAge").value,
        room: document.getElementById("residentRoom").value.trim(),
        condition: document.getElementById("residentCondition").value.trim()
    });

    saveData();
    e.target.reset();
    refresh();
    alert("Resident added successfully!");
});

// MEDICINES
function updateMedicines() {
    document.getElementById("medicineTable").innerHTML =
        medicines.map((m, i) => `
        <tr>
            <td>${safe(m.name)}</td>
            <td>${safe(m.quantity)}</td>
            <td>${safe(m.expiry)}</td>
            <td>${safe(m.category)}</td>
            <td><button onclick="deleteMedicine(${i})">Delete</button></td>
        </tr>`).join("");

    document.getElementById("scheduleMedicine").innerHTML =
        '<option value="">Select Medicine</option>' +
        medicines.map((m, i) =>
            `<option value="${i}">${safe(m.name)}</option>`
        ).join("");

    document.getElementById("medicineCount").textContent =
        medicines.length;
}

function deleteMedicine(i) {
    medicines.splice(i, 1);
    saveData();
    refresh();
}

document.getElementById("medicineForm").addEventListener("submit", e => {
    e.preventDefault();

    medicines.push({
        name: document.getElementById("medicineName").value.trim(),
        quantity: Number(document.getElementById("medicineQuantity").value),
        expiry: document.getElementById("medicineExpiry").value,
        category: document.getElementById("medicineCategory").value.trim()
    });

    saveData();
    e.target.reset();
    refresh();
    alert("Medicine added successfully!");
});

// CREATE SCHEDULE
document.getElementById("scheduleForm").addEventListener("submit", e => {
    e.preventDefault();

    let ri = Number(document.getElementById("scheduleResident").value);
    let mi = Number(document.getElementById("scheduleMedicine").value);

    if (!residents[ri] || !medicines[mi]) {
        alert("Please select a valid resident and medicine.");
        return;
    }

    schedules.push({
        resident: residents[ri].name,
        medicine: medicines[mi].name,
        time: document.getElementById("scheduleTime").value,
        period: document.getElementById("schedulePeriod").value
    });

    saveData();
    e.target.reset();
    refresh();
    alert("Schedule saved successfully!");
});

// DISPLAY SCHEDULE
function updateSchedules() {
    document.getElementById("scheduleList").innerHTML =
        schedules.map((s, i) => `
        <p>${safe(s.resident)} - ${safe(s.medicine)}
        - ${safe(s.time)} (${safe(s.period)})
        <button onclick="deleteSchedule(${i})">Delete</button></p>`
        ).join("") || "No schedules yet.";

    document.getElementById("upcomingList").innerHTML =
        schedules.map(s =>
            `<p>${safe(s.resident)} - ${safe(s.medicine)}
            at ${safe(s.time)}</p>`
        ).join("") || "No scheduled medicines yet.";

    document.getElementById("doseCount").textContent =
        schedules.length;
}

function deleteSchedule(i) {
    schedules.splice(i, 1);
    saveData();
    refresh();
}

// DOSE TRACKING
function updateDoses() {
    document.getElementById("trackingList").innerHTML =
        schedules.map((s, i) => `
        <p>${safe(s.resident)} - ${safe(s.medicine)}
        (${safe(s.time)})
        <button onclick="recordDose(${i})">Mark Given</button></p>`
        ).join("") || "No doses scheduled.";
}

function recordDose(i) {
    let s = schedules[i];
    if (!s) return;

    doses.push({
        resident: s.resident,
        medicine: s.medicine,
        date: new Date().toLocaleDateString()
    });

    saveData();
    updateDoses();
    alert("Dose recorded successfully!");
}

// STOCK MANAGEMENT AND ALERTS
function updateStock() {
    document.getElementById("stockList").innerHTML =
        medicines.map(m =>
            `<p>${safe(m.name)} - ${m.quantity} available</p>`
        ).join("") || "No stock available.";

    let alerts = medicines.filter(m => m.quantity <= 10);

    document.getElementById("dashboardAlerts").innerHTML =
        alerts.map(m =>
            `<p>Low stock: ${safe(m.name)} (${m.quantity})</p>`
        ).join("") || "No alerts currently.";

    document.getElementById("alertCount").textContent =
        alerts.length;
}

// REPORTS
function updateReports() {
    document.getElementById("reportSummary").innerHTML = `
        <p>Total Residents: ${residents.length}</p>
        <p>Total Medicines: ${medicines.length}</p>
        <p>Total Schedules: ${schedules.length}</p>
        <p>Doses Recorded: ${doses.length}</p>
    `;
}

// DASHBOARD AND REFRESH
function refresh() {
    updateResidents();
    updateMedicines();
    updateSchedules();
    updateDoses();
    updateStock();
    updateReports();
}

document.getElementById("globalSearch").addEventListener("input", e => {
    let q = e.target.value.toLowerCase();

    document.querySelectorAll("#residentTable tr, #medicineTable tr")
        .forEach(row => {
            row.style.display =
                row.textContent.toLowerCase().includes(q) ? "" : "none";
        });
});

// START APPLICATION
refresh();
