
/* =====================================
   AQUABILL - CUSTOMER MANAGEMENT SYSTEM
===================================== */

// 1. Load saved customers from LocalStorage

let customers = JSON.parse(
    localStorage.getItem("aquaBillCustomers")
) || [];


// 2. Get HTML elements

const navigationLinks = document.querySelectorAll(
    ".sidebar-menu a[data-page]"
);

const pageTitle = document.getElementById("pageTitle");

const showCustomerFormButton =
    document.getElementById("showCustomerForm");

const customerFormCard =
    document.getElementById("customerFormCard");

const customerForm =
    document.getElementById("customerForm");

const cancelCustomerFormButton =
    document.getElementById("cancelCustomerForm");

const customerTableBody =
    document.getElementById("customerTableBody");

const customerSearch =
    document.getElementById("customerSearch");

const customerCount =
    document.getElementById("customerCount");

const totalCustomers =
    document.getElementById("totalCustomers");


// 3. Save customers to LocalStorage

function saveCustomers() {

    localStorage.setItem(
        "aquaBillCustomers",
        JSON.stringify(customers)
    );

}


// 4. Safely display user-entered text in HTML

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// 5. Update customer statistics

function updateCustomerStatistics() {

    totalCustomers.textContent = customers.length;

}


// 6. Display customers in the table

function displayCustomers(searchText = "") {

    const search = searchText.toLowerCase().trim();

    const filteredCustomers = customers.filter(function(customer) {

        return (
            customer.id.toLowerCase().includes(search) ||
            customer.name.toLowerCase().includes(search) ||
            customer.phone.toLowerCase().includes(search) ||
            customer.meterNumber.toLowerCase().includes(search) ||
            customer.address.toLowerCase().includes(search)
        );

    });


    if (filteredCustomers.length === 0) {

        customerTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No matching customers found.
                </td>
            </tr>
        `;

    } else {

        customerTableBody.innerHTML = filteredCustomers.map(function(customer) {

            return `
                <tr>

                    <td>${escapeHTML(customer.id)}</td>

                    <td>${escapeHTML(customer.name)}</td>

                    <td>${escapeHTML(customer.phone)}</td>

                    <td>${escapeHTML(customer.address)}</td>

                    <td>${escapeHTML(customer.meterNumber)}</td>

                    <td>${escapeHTML(customer.type)}</td>

                    <td>

                        <button
                            class="action-btn edit-btn"
                            data-action="edit"
                            data-id="${escapeHTML(customer.id)}"
                            title="Edit Customer">
                            <i class="fas fa-pen"></i>
                        </button>

                        <button
                            class="action-btn delete-btn"
                            data-action="delete"
                            data-id="${escapeHTML(customer.id)}"
                            title="Delete Customer">
                            <i class="fas fa-trash"></i>
                        </button>

                    </td>

                </tr>
            `;

        }).join("");

    }


    customerCount.textContent =
        filteredCustomers.length + " customers";

    updateCustomerStatistics();

}


// 7. Open and close customer form

function openCustomerForm() {

    customerForm.reset();

    document.getElementById("editCustomerId").value = "";

    document.getElementById("formTitle").textContent =
        "Register New Customer";

    customerFormCard.hidden = false;

    document.getElementById("fullName").focus();

}


function closeCustomerForm() {

    customerForm.reset();

    document.getElementById("editCustomerId").value = "";

    customerFormCard.hidden = true;

}


// 8. Add or update customer

customerForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const editId =
        document.getElementById("editCustomerId").value;

    const name =
        document.getElementById("fullName").value.trim();

    const phone =
        document.getElementById("phone").value.trim();

    const address =
        document.getElementById("address").value.trim();

    const meterNumber =
        document.getElementById("meterNumber").value.trim();

    const type =
        document.getElementById("customerType").value;


    if (!name || !phone || !address || !meterNumber || !type) {

        alert("Please complete all customer information.");

        return;

    }


    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {

        alert("Please enter a valid phone number.");

        return;

    }


    // Prevent duplicate meter numbers

    const duplicateMeter = customers.some(function(customer) {

        return (
            customer.meterNumber.toLowerCase() === meterNumber.toLowerCase() &&
            customer.id !== editId
        );

    });


    if (duplicateMeter) {

        alert("This meter number is already registered.");

        return;

    }


    if (editId) {

        // Update existing customer

        const customer = customers.find(function(item) {

            return item.id === editId;

        });


        if (!customer) {

            alert("Customer record not found.");

            return;

        }


        customer.name = name;
        customer.phone = phone;
        customer.address = address;
        customer.meterNumber = meterNumber;
        customer.type = type;


        alert("Customer updated successfully!");


    } else {

        // Register new customer

        const newCustomer = {

            id: "AQUA" + Date.now(),

            name: name,

            phone: phone,

            address: address,

            meterNumber: meterNumber,

            type: type,

            registrationDate: new Date().toISOString().slice(0, 10)

        };


        customers.push(newCustomer);

        alert("Customer registered successfully!");

    }


    saveCustomers();

    displayCustomers(customerSearch.value);

    closeCustomerForm();

});


// 9. Edit and delete customers

customerTableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;


    const action = button.dataset.action;

    const customerId = button.dataset.id;


    const customer = customers.find(function(item) {

        return item.id === customerId;

    });


    if (!customer) return;


    if (action === "edit") {

        document.getElementById("editCustomerId").value =
            customer.id;

        document.getElementById("fullName").value =
            customer.name;

        document.getElementById("phone").value =
            customer.phone;

        document.getElementById("address").value =
            customer.address;

        document.getElementById("meterNumber").value =
            customer.meterNumber;

        document.getElementById("customerType").value =
            customer.type;


        document.getElementById("formTitle").textContent =
            "Edit Customer Information";

        customerFormCard.hidden = false;

        document.getElementById("fullName").focus();

    }


    if (action === "delete") {

        const confirmation = confirm(
            "Are you sure you want to delete " + customer.name + "?"
        );


        if (confirmation) {

            customers = customers.filter(function(item) {

                return item.id !== customerId;

            });


            saveCustomers();

            displayCustomers(customerSearch.value);

            alert("Customer deleted successfully!");

        }

    }

});


// 10. Search customers

customerSearch.addEventListener("input", function() {

    displayCustomers(customerSearch.value);

});


// 11. Buttons

showCustomerFormButton.addEventListener(
    "click",
    openCustomerForm
);


cancelCustomerFormButton.addEventListener(
    "click",
    closeCustomerForm
);


// 12. Sidebar navigation

navigationLinks.forEach(function(link) {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const page = link.dataset.page;

        document.querySelectorAll(".page-section").forEach(function(section) {

            section.hidden = true;

        });


        document.getElementById(page).hidden = false;


        navigationLinks.forEach(function(item) {

            item.classList.remove("active");

        });


        link.classList.add("active");


        pageTitle.textContent =
            link.textContent.trim();

    });

});


// 13. Initialize system

displayCustomers();


/* ==========================================
   AQUABILL - METER READING MANAGEMENT
========================================== */

// 1. Load saved meter readings

let readings = JSON.parse(
    localStorage.getItem("aquaBillReadings")
) || [];


// 2. Get HTML elements

const showReadingFormButton =
    document.getElementById("showReadingForm");

const readingFormCard =
    document.getElementById("readingFormCard");

const readingForm =
    document.getElementById("readingForm");

const cancelReadingFormButton =
    document.getElementById("cancelReadingForm");

const readingCustomer =
    document.getElementById("readingCustomer");

const readingMonth =
    document.getElementById("readingMonth");

const previousReading =
    document.getElementById("previousReading");

const previousReadingHelp =
    document.getElementById("previousReadingHelp");

const currentReading =
    document.getElementById("currentReading");

const waterConsumption =
    document.getElementById("waterConsumption");

const readingTableBody =
    document.getElementById("readingTableBody");

const readingSearch =
    document.getElementById("readingSearch");

const readingCount =
    document.getElementById("readingCount");


// 3. Save readings

function saveReadings() {

    localStorage.setItem(
        "aquaBillReadings",
        JSON.stringify(readings)
    );

}


// 4. Populate registered customers

function populateReadingCustomers() {

    readingCustomer.innerHTML =
        '<option value="">Choose customer</option>';


    customers.forEach(function(customer) {

        const option = document.createElement("option");

        option.value = customer.id;

        option.textContent =
            customer.name + " - " + customer.meterNumber;

        readingCustomer.appendChild(option);

    });

}


// 5. Find the latest meter reading

function getLatestReading(customerId) {

    const customerReadings = readings
        .filter(function(reading) {
            return reading.customerId === customerId;
        })
        .sort(function(a, b) {
            return b.month.localeCompare(a.month);
        });

    return customerReadings[0] || null;

}


// 6. Find the previous reading for a customer

function updatePreviousReading() {

    const customerId = readingCustomer.value;

    const selectedMonth = readingMonth.value;

    if (!customerId || !selectedMonth) return;


    const latestReading = getLatestReading(customerId);


    if (!latestReading) {

        previousReading.readOnly = false;

        previousReading.value = "0";

        previousReadingHelp.textContent =
            "Enter the actual opening meter reading.";

    } else {

        previousReading.readOnly = true;

        previousReading.value =
            latestReading.current;

        previousReadingHelp.textContent =
            "Automatically retrieved from the latest reading.";

        if (selectedMonth <= latestReading.month) {

            previousReadingHelp.textContent =
                "Choose a month after " + latestReading.month;

        }

    }

    calculateConsumption();

}


// 7. Calculate water consumption

function calculateConsumption() {

    const previous = Number(previousReading.value);

    const current = Number(currentReading.value);


    if (
        previousReading.value === "" ||
        currentReading.value === "" ||
        !Number.isFinite(previous) ||
        !Number.isFinite(current) ||
        previous < 0 ||
        current < previous
    ) {

        waterConsumption.value = "";

        return;

    }


    const consumption = current - previous;

    waterConsumption.value = consumption.toFixed(2);

}


// 8. Open reading form

function openReadingForm() {

    if (customers.length === 0) {

        alert("Please register a customer before recording a meter reading.");

        return;

    }


    readingForm.reset();

    populateReadingCustomers();

    readingFormCard.hidden = false;

    previousReading.readOnly = false;

    waterConsumption.value = "0";

}


// 9. Close reading form

function closeReadingForm() {

    readingForm.reset();

    readingFormCard.hidden = true;

    previousReading.readOnly = false;

}


// 10. Listen for customer and month selection

readingCustomer.addEventListener("change", updatePreviousReading);

readingMonth.addEventListener("change", updatePreviousReading);


// 11. Calculate consumption while typing

previousReading.addEventListener("input", calculateConsumption);

currentReading.addEventListener("input", calculateConsumption);


// 12. Save new meter reading

readingForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const customerId = readingCustomer.value;

    const month = readingMonth.value;

    const previous = Number(previousReading.value);

    const current = Number(currentReading.value);


    if (!customerId || !month) {

        alert("Please select a customer and billing month.");

        return;

    }


    if (
        !Number.isFinite(previous) ||
        !Number.isFinite(current) ||
        previous < 0 ||
        current < previous
    ) {

        alert("Current reading must be greater than or equal to the previous reading.");

        return;

    }


    const customer = customers.find(function(item) {

        return item.id === customerId;

    });


    if (!customer) {

        alert("Customer not found.");

        return;

    }


    // Prevent duplicate readings

    const duplicate = readings.some(function(reading) {

        return (
            reading.customerId === customerId &&
            reading.month === month
        );

    });


    if (duplicate) {

        alert("A reading for this customer and month already exists.");

        return;

    }


    // Enforce chronological reading order

    const latestReading = getLatestReading(customerId);

    if (latestReading && month <= latestReading.month) {

        alert(
            "Please select a month after " +
            latestReading.month +
            " to maintain reading history."
        );

        return;

    }


    // Check previous reading consistency

    if (latestReading && previous !== Number(latestReading.current)) {

        alert("Previous reading does not match the latest recorded meter reading.");

        return;

    }


    // Create reading record

    const newReading = {

        id: "READ" + Date.now(),

        customerId: customer.id,

        customerName: customer.name,

        meterNumber: customer.meterNumber,

        month: month,

        previous: previous,

        current: current,

        consumption: current - previous,

        recordedDate: new Date().toLocaleDateString()

    };


    readings.push(newReading);

    saveReadings();

    displayReadings();

    closeReadingForm();


    alert("Meter reading recorded successfully!");

});


// 13. Display meter reading history

function displayReadings(searchText = "") {

    const search = searchText.toLowerCase().trim();


    const filteredReadings = readings
        .filter(function(reading) {

            return (
                reading.customerName.toLowerCase().includes(search) ||
                reading.meterNumber.toLowerCase().includes(search) ||
                reading.month.toLowerCase().includes(search)
            );

        })
        .sort(function(a, b) {

            return b.month.localeCompare(a.month);

        });


    if (filteredReadings.length === 0) {

        readingTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    No matching meter readings found.
                </td>
            </tr>
        `;

    } else {

        readingTableBody.innerHTML =
            filteredReadings.map(function(reading) {

                return `

                    <tr>

                        <td>${escapeHTML(reading.customerName)}</td>

                        <td>${escapeHTML(reading.meterNumber)}</td>

                        <td>${escapeHTML(reading.month)}</td>

                        <td>${Number(reading.previous).toFixed(2)}</td>

                        <td>${Number(reading.current).toFixed(2)}</td>

                        <td class="reading-consumption">
                            ${Number(reading.consumption).toFixed(2)} m³
                        </td>

                        <td>${escapeHTML(reading.recordedDate)}</td>

                        <td>

                            <button
                                class="reading-delete-btn"
                                data-reading-id="${escapeHTML(reading.id)}"
                                title="Delete reading">

                                <i class="fas fa-trash"></i>

                            </button>

                        </td>

                    </tr>

                `;

            }).join("");

    }


    readingCount.textContent =
        filteredReadings.length + " readings";

}


// 14. Search meter readings

readingSearch.addEventListener("input", function() {

    displayReadings(readingSearch.value);

});


// 15. Delete a meter reading

readingTableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-reading-id]");

    if (!button) return;


    const readingId = button.dataset.readingId;

    const reading = readings.find(function(item) {

        return item.id === readingId;

    });

    if (!reading) return;


    const latestReading = getLatestReading(reading.customerId);

    if (!latestReading || latestReading.id !== readingId) {

        alert(
            "You can only delete the latest reading. " +
            "Delete later readings first to preserve reading history."
        );

        return;

    }


    const confirmation = confirm(
        "Are you sure you want to delete this meter reading?"
    );


    if (confirmation) {

        readings = readings.filter(function(item) {

            return item.id !== readingId;

        });

        saveReadings();

        displayReadings(readingSearch.value);

        alert("Meter reading deleted successfully!");

    }

});


// 16. Connect buttons

showReadingFormButton.addEventListener(
    "click",
    openReadingForm
);

cancelReadingFormButton.addEventListener(
    "click",
    closeReadingForm
);


// 17. Initialize meter reading history

displayReadings();


/* ==========================================
   AQUABILL - AUTOMATIC BILLING MANAGEMENT
========================================== */

// 1. Load saved bills and tariff settings

let bills = JSON.parse(
    localStorage.getItem("aquaBillBills")
) || [];

let tariff = JSON.parse(
    localStorage.getItem("aquaBillTariff")
) || {
    rate: 20,
    fixedCharge: 0
};


// 2. Get billing HTML elements

const showBillFormButton =
    document.getElementById("showBillForm");

const billFormCard =
    document.getElementById("billFormCard");

const billForm =
    document.getElementById("billForm");

const cancelBillFormButton =
    document.getElementById("cancelBillForm");

const billReading =
    document.getElementById("billReading");

const billCustomer =
    document.getElementById("billCustomer");

const billConsumption =
    document.getElementById("billConsumption");

const billRate =
    document.getElementById("billRate");

const billFixedCharge =
    document.getElementById("billFixedCharge");

const billTotal =
    document.getElementById("billTotal");

const billDueDate =
    document.getElementById("billDueDate");

const waterRate =
    document.getElementById("waterRate");

const fixedCharge =
    document.getElementById("fixedCharge");

const saveTariffButton =
    document.getElementById("saveTariff");

const billTableBody =
    document.getElementById("billTableBody");

const billSearch =
    document.getElementById("billSearch");

const billCount =
    document.getElementById("billCount");


// 3. Save bills

function saveBills() {

    localStorage.setItem(
        "aquaBillBills",
        JSON.stringify(bills)
    );

}


// 4. Save tariff settings

function saveTariff() {

    localStorage.setItem(
        "aquaBillTariff",
        JSON.stringify(tariff)
    );

}


// 5. Display saved tariff

function displayTariff() {

    waterRate.value = tariff.rate;

    fixedCharge.value = tariff.fixedCharge;

}


// 6. Save new tariff

saveTariffButton.addEventListener("click", function() {

    const rate = Number(waterRate.value);

    const charge = Number(fixedCharge.value);


    if (
        waterRate.value === "" ||
        fixedCharge.value === "" ||
        !Number.isFinite(rate) ||
        !Number.isFinite(charge) ||
        rate <= 0 ||
        charge < 0
    ) {

        alert("Please enter a valid water rate and fixed charge.");

        return;

    }


    if (bills.length > 0) {

        const confirmation = confirm(
            "Changing the tariff will affect new bills only. " +
            "Previously generated bills will keep their original rates. Continue?"
        );

        if (!confirmation) return;

    }


    tariff = {

        rate: rate,

        fixedCharge: charge

    };


    saveTariff();

    displayTariff();

    alert("Water tariff saved successfully!");

});


// 7. Populate available meter readings

function populateBillReadings() {

    billReading.innerHTML =
        '<option value="">Choose meter reading</option>';


    readings.forEach(function(reading) {

        const alreadyBilled = bills.some(function(bill) {

            return bill.readingId === reading.id;

        });


        if (!alreadyBilled) {

            const option = document.createElement("option");

            option.value = reading.id;

            option.textContent =
                reading.customerName +
                " - " +
                reading.month +
                " (" +
                reading.consumption +
                " m³)";

            billReading.appendChild(option);

        }

    });

}


// 8. Calculate bill amount

function calculateBillAmount() {

    const consumption = Number(billConsumption.value);

    const rate = Number(billRate.value);

    const charge = Number(billFixedCharge.value);


    if (
        !Number.isFinite(consumption) ||
        !Number.isFinite(rate) ||
        !Number.isFinite(charge)
    ) {

        billTotal.value = "";

        return;

    }


    const total = (consumption * rate) + charge;

    billTotal.value = total.toFixed(2);

}


// 9. Display selected meter reading

function updateSelectedBillReading() {

    const readingId = billReading.value;

    const selectedReading = readings.find(function(reading) {

        return reading.id === readingId;

    });


    if (!selectedReading) {

        billCustomer.value = "";

        billConsumption.value = "";

        billRate.value = tariff.rate;

        billFixedCharge.value = tariff.fixedCharge;

        billTotal.value = "";

        return;

    }


    billCustomer.value =
        selectedReading.customerName;

    billConsumption.value =
        Number(selectedReading.consumption).toFixed(2);

    billRate.value = tariff.rate;

    billFixedCharge.value = tariff.fixedCharge;


    calculateBillAmount();

}


// 10. Open bill form

function openBillForm() {

    if (readings.length === 0) {

        alert("Please record a meter reading before generating a bill.");

        return;

    }


    billForm.reset();

    populateBillReadings();

    billRate.value = tariff.rate;

    billFixedCharge.value = tariff.fixedCharge;

    billFormCard.hidden = false;


    const dueDate = new Date();

    dueDate.setDate(dueDate.getDate() + 30);

    billDueDate.value =
        dueDate.toISOString().slice(0, 10);

}


// 11. Close bill form

function closeBillForm() {

    billForm.reset();

    billFormCard.hidden = true;

}


// 12. Update bill preview

billReading.addEventListener(
    "change",
    updateSelectedBillReading
);


// 13. Generate new bill

billForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const readingId = billReading.value;

    const selectedReading = readings.find(function(reading) {

        return reading.id === readingId;

    });


    if (!selectedReading) {

        alert("Please select a valid meter reading.");

        return;

    }


    const duplicate = bills.some(function(bill) {

        return bill.readingId === readingId;

    });


    if (duplicate) {

        alert("A bill has already been generated for this reading.");

        return;

    }


    const rate = Number(billRate.value);

    const charge = Number(billFixedCharge.value);

    const dueDate = billDueDate.value;


    if (
        !Number.isFinite(rate) ||
        !Number.isFinite(charge) ||
        rate <= 0 ||
        charge < 0 ||
        !dueDate
    ) {

        alert("Please provide valid billing information.");

        return;

    }


    const dueDateObject = new Date(dueDate + "T00:00:00");

    const today = new Date();

    today.setHours(0, 0, 0, 0);


    if (dueDateObject <= today) {

        alert("The payment due date must be in the future.");

        return;

    }


    const total =
        (Number(selectedReading.consumption) * rate) + charge;


    // Create invoice

    const newBill = {

        id: "BILL" + Date.now(),

        readingId: selectedReading.id,

        customerId: selectedReading.customerId,

        customerName: selectedReading.customerName,

        meterNumber: selectedReading.meterNumber,

        month: selectedReading.month,

        consumption: Number(selectedReading.consumption),

        rate: rate,

        fixedCharge: charge,

        total: Number(total.toFixed(2)),

        dueDate: dueDate,

        generatedDate: new Date().toISOString().slice(0, 10),

        status: "Unpaid"

    };


    bills.push(newBill);

    saveBills();

    displayBills();

    closeBillForm();


    alert(
        "Bill generated successfully!\n" +
        "Total amount: " + total.toFixed(2) + " ETB"
    );

});


// 14. Display generated bills

function displayBills(searchText = "") {

    const search = searchText.toLowerCase().trim();


    const filteredBills = bills.filter(function(bill) {

        return (
            bill.id.toLowerCase().includes(search) ||
            bill.customerName.toLowerCase().includes(search) ||
            bill.month.toLowerCase().includes(search)
        );

    }).sort(function(a, b) {

        return b.generatedDate.localeCompare(a.generatedDate);

    });


    if (filteredBills.length === 0) {

        billTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    No matching bills found.
                </td>
            </tr>
        `;

    } else {

        billTableBody.innerHTML =
            filteredBills.map(function(bill) {

                const isOverdue =
                    bill.status !== "Paid" &&
                    bill.dueDate < new Date().toISOString().slice(0, 10);

                const status = bill.status === "Paid"
                    ? "Paid"
                    : isOverdue ? "Overdue" : "Unpaid";

                const statusClass = status === "Paid"
                    ? "status-paid"
                    : isOverdue ? "status-overdue" : "status-unpaid";


                return `

                    <tr>

                        <td>${escapeHTML(bill.id)}</td>

                        <td>${escapeHTML(bill.customerName)}</td>

                        <td>${escapeHTML(bill.month)}</td>

                        <td>${Number(bill.consumption).toFixed(2)} m³</td>

                        <td>${Number(bill.rate).toFixed(2)} ETB</td>

                        <td><strong>${Number(bill.total).toFixed(2)}</strong></td>

                        <td>${escapeHTML(bill.dueDate)}</td>

                        <td>
                            <span class="status-badge ${statusClass}">
                                ${status}
                            </span>
                        </td>

                    </tr>

                `;

            }).join("");

    }


    billCount.textContent =
        filteredBills.length + " bills";


    updateBillingStatistics();

}


// 15. Update billing statistics

function updateBillingStatistics() {

    const totalAmount = bills.reduce(function(sum, bill) {

        return sum + Number(bill.total);

    }, 0);


    const unpaid = bills.filter(function(bill) {

        return bill.status !== "Paid";

    }).length;


    const paid = bills.filter(function(bill) {

        return bill.status === "Paid";

    }).length;


    document.getElementById("totalBills").textContent =
        bills.length;

    document.getElementById("totalBilledAmount").textContent =
        totalAmount.toFixed(2) + " ETB";

    document.getElementById("unpaidBills").textContent =
        unpaid;

    document.getElementById("paidBills").textContent =
        paid;

}


// 16. Search bills

billSearch.addEventListener("input", function() {

    displayBills(billSearch.value);

});


// 17. Connect buttons

showBillFormButton.addEventListener(
    "click",
    openBillForm
);

cancelBillFormButton.addEventListener(
    "click",
    closeBillForm
);


// 18. Initialize billing module

displayTariff();

displayBills();


/* =========================================
   STEP 6: PAYMENT MANAGEMENT
========================================= */

// Load saved payment records
let paymentRecords = JSON.parse(
    localStorage.getItem("aquaBillPayments")
) || [];

// Payment page elements
const paymentFormCard = document.getElementById("paymentFormCard");
const paymentForm = document.getElementById("paymentForm");

const showPaymentForm = document.getElementById("showPaymentForm");
const cancelPaymentForm = document.getElementById("cancelPaymentForm");
const cancelPaymentFormBottom = document.getElementById("cancelPaymentFormBottom");

const paymentBill = document.getElementById("paymentBill");
const paymentCustomer = document.getElementById("paymentCustomer");
const paymentBillTotal = document.getElementById("paymentBillTotal");
const paymentPrevious = document.getElementById("paymentPrevious");
const paymentBalance = document.getElementById("paymentBalance");

const paymentAmount = document.getElementById("paymentAmount");
const paymentMethod = document.getElementById("paymentMethod");
const transactionReference = document.getElementById("transactionReference");
const paymentDate = document.getElementById("paymentDate");
const paymentNotes = document.getElementById("paymentNotes");

const paymentTableBody = document.getElementById("paymentTableBody");
const paymentSearch = document.getElementById("paymentSearch");

// Save payment records
function savePaymentRecords() {
    localStorage.setItem(
        "aquaBillPayments",
        JSON.stringify(paymentRecords)
    );
}

// Save updated bills
function saveUpdatedBills() {
    localStorage.setItem(
        "aquaBillBills",
        JSON.stringify(bills)
    );
}

// Get amount already paid for a bill
function getBillPaidAmount(billId) {
    return paymentRecords
        .filter(payment => payment.billId === billId)
        .reduce((total, payment) => total + Number(payment.amount), 0);
}

// Update the status and balance of each bill
function updatePaymentBillStatuses() {

    bills.forEach(bill => {

        const paid = Number(getBillPaidAmount(bill.id).toFixed(2));

        const total = Number(bill.total);

        bill.paidAmount = paid;

        bill.balance = Number(
            Math.max(0, total - paid).toFixed(2)
        );

        if (bill.balance <= 0) {
            bill.status = "Paid";
        } else if (paid > 0) {
            bill.status = "Partially Paid";
        } else {
            bill.status = "Unpaid";
        }

    });

    saveUpdatedBills();
}

// Populate bills available for payment
function populatePaymentBills() {

    paymentBill.innerHTML =
        '<option value="">Select an unpaid bill</option>';

    updatePaymentBillStatuses();

    const availableBills = bills.filter(
        bill => bill.balance > 0
    );

    availableBills.forEach(bill => {

        const option = document.createElement("option");

        option.value = bill.id;

        option.textContent =
            `${bill.id} - ${bill.customerName} - Balance: ${bill.balance.toFixed(2)} ETB`;

        paymentBill.appendChild(option);

    });
}

// Display selected bill information
function updateSelectedPaymentBill() {

    const selectedBill = bills.find(
        bill => bill.id === paymentBill.value
    );

    if (!selectedBill) {

        paymentCustomer.value = "";
        paymentBillTotal.value = "";
        paymentPrevious.value = "";
        paymentBalance.value = "";

        paymentAmount.value = "";
        paymentAmount.max = "";

        return;
    }

    const paid = getBillPaidAmount(selectedBill.id);

    const balance = Math.max(
        0,
        Number(selectedBill.total) - paid
    );

    paymentCustomer.value = selectedBill.customerName;

    paymentBillTotal.value = Number(
        selectedBill.total
    ).toFixed(2);

    paymentPrevious.value = Number(paid).toFixed(2);

    paymentBalance.value = Number(balance).toFixed(2);

    paymentAmount.max = balance.toFixed(2);

}

// Open payment form
function openPaymentForm() {

    if (!bills || bills.length === 0) {
        alert("Please generate a bill before recording a payment.");
        return;
    }

    updatePaymentBillStatuses();

    const availableBills = bills.filter(
        bill => Number(bill.balance) > 0
    );

    if (availableBills.length === 0) {
        alert("There are no outstanding bills available for payment.");
        return;
    }

    paymentForm.reset();

    populatePaymentBills();

    paymentDate.value = new Date().toLocaleDateString("en-CA");

    updateSelectedPaymentBill();

    paymentFormCard.hidden = false;

    paymentFormCard.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// Close payment form
function closePaymentForm() {

    paymentForm.reset();

    paymentFormCard.hidden = true;

    updateSelectedPaymentBill();

}

// Record payment
paymentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const selectedBill = bills.find(
        bill => bill.id === paymentBill.value
    );

    if (!selectedBill) {
        alert("Please select a valid bill.");
        return;
    }

    const amount = Number(paymentAmount.value);

    const method = paymentMethod.value;

    const date = paymentDate.value;

    const reference = transactionReference.value.trim();

    const notes = paymentNotes.value.trim();

    const alreadyPaid = getBillPaidAmount(selectedBill.id);

    const remaining = Number(
        (Number(selectedBill.total) - alreadyPaid).toFixed(2)
    );

    // Validate payment amount
    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid payment amount greater than zero.");
        return;
    }

    if (amount > remaining + 0.001) {
        alert(
            `Payment cannot exceed the remaining balance of ${remaining.toFixed(2)} ETB.`
        );
        return;
    }

    if (!method) {
        alert("Please select a payment method.");
        return;
    }

    if (!date) {
        alert("Please select the payment date.");
        return;
    }

    if (date > new Date().toLocaleDateString("en-CA")) {
        alert("Payment date cannot be in the future.");
        return;
    }

    // Create payment record
    const newPayment = {

        id: "PAY" + Date.now(),

        billId: selectedBill.id,

        customerId: selectedBill.customerId,

        customerName: selectedBill.customerName,

        amount: Number(amount.toFixed(2)),

        method: method,

        reference: reference,

        date: date,

        notes: notes,

        recordedAt: new Date().toISOString()

    };

    // Save payment
    paymentRecords.push(newPayment);

    savePaymentRecords();

    // Update bill status and balance
    updatePaymentBillStatuses();

    // Refresh payment and billing displays
    displayPayments();

    updatePaymentStatistics();

    if (typeof displayBills === "function") {
        displayBills();
    }

    if (typeof updateBillingStatistics === "function") {
        updateBillingStatistics();
    }

    alert(
        `Payment recorded successfully!\nAmount: ${amount.toFixed(2)} ETB`
    );

    closePaymentForm();

});

// Display payment history
function displayPayments(searchText = "") {

    paymentTableBody.innerHTML = "";

    const search = searchText.toLowerCase();

    const filteredPayments = paymentRecords.filter(payment => {

        return (
            payment.id.toLowerCase().includes(search) ||
            payment.customerName.toLowerCase().includes(search) ||
            payment.billId.toLowerCase().includes(search) ||
            payment.method.toLowerCase().includes(search) ||
            payment.date.includes(search)
        );

    });

    if (filteredPayments.length === 0) {

        paymentTableBody.innerHTML = `
            <tr>
                <td colspan="7">No payments found.</td>
            </tr>
        `;

        document.getElementById("paymentCount").textContent =
            "0 payments";

        return;
    }

    filteredPayments.slice().reverse().forEach(payment => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(payment.id)}</td>

            <td>${escapeHTML(payment.customerName)}</td>

            <td>${escapeHTML(payment.billId)}</td>

            <td class="payment-amount">
                ${Number(payment.amount).toFixed(2)} ETB
            </td>

            <td>
                <span class="payment-method">
                    ${escapeHTML(payment.method)}
                </span>
            </td>

            <td>${escapeHTML(payment.date)}</td>

            <td>
                <button class="delete-btn"
                    onclick="deletePayment('${escapeHTML(payment.id)}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        paymentTableBody.appendChild(row);

    });

    document.getElementById("paymentCount").textContent =
        `${filteredPayments.length} payment(s)`;

}

// Delete payment record
function deletePayment(paymentId) {

    const payment = paymentRecords.find(
        item => item.id === paymentId
    );

    if (!payment) return;

    const confirmed = confirm(
        "Are you sure you want to delete this payment? The bill balance will be recalculated."
    );

    if (!confirmed) return;

    paymentRecords = paymentRecords.filter(
        item => item.id !== paymentId
    );

    savePaymentRecords();

    updatePaymentBillStatuses();

    displayPayments();

    updatePaymentStatistics();

    populatePaymentBills();

    if (typeof displayBills === "function") {
        displayBills();
    }

    if (typeof updateBillingStatistics === "function") {
        updateBillingStatistics();
    }

    alert("Payment deleted and bill balance updated.");

}

// Update payment statistics
function updatePaymentStatistics() {

    const total = paymentRecords.length;

    const collected = paymentRecords.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
    );

    const outstanding = bills.reduce(
        (sum, bill) => {
            const paid = getBillPaidAmount(bill.id);

            return sum + Math.max(
                0,
                Number(bill.total) - paid
            );
        },
        0
    );

    document.getElementById("totalPayments").textContent = total;

    document.getElementById("totalCollected").textContent =
        `${collected.toFixed(2)} ETB`;

    document.getElementById("outstandingBalance").textContent =
        `${outstanding.toFixed(2)} ETB`;

}

// Event listeners
showPaymentForm.addEventListener("click", openPaymentForm);

cancelPaymentForm.addEventListener("click", closePaymentForm);

cancelPaymentFormBottom.addEventListener("click", closePaymentForm);

paymentBill.addEventListener(
    "change",
    updateSelectedPaymentBill
);

paymentSearch.addEventListener("input", function() {

    displayPayments(this.value);

});

// Initialize payment page
updatePaymentBillStatuses();

displayPayments();

updatePaymentStatistics();


/* =========================================
   STEP 7: RECEIPT MANAGEMENT
========================================= */

// Load saved receipt numbers
let receiptRecords = JSON.parse(
    localStorage.getItem("aquaBillReceipts")
) || [];

// Receipt page elements
const receiptTableBody = document.getElementById("receiptTableBody");
const receiptSearch = document.getElementById("receiptSearch");

const receiptPreviewCard = document.getElementById("receiptPreviewCard");
const closeReceiptPreview = document.getElementById("closeReceiptPreview");
const printReceiptButton = document.getElementById("printReceipt");

// Save receipt records
function saveReceiptRecords() {
    localStorage.setItem(
        "aquaBillReceipts",
        JSON.stringify(receiptRecords)
    );
}

// Find or create a receipt for a payment
function getReceiptForPayment(payment) {

    let receipt = receiptRecords.find(
        item => item.paymentId === payment.id
    );

    if (!receipt) {

        receipt = {
            id: "REC" + payment.id.replace("PAY", ""),
            paymentId: payment.id,
            createdDate: new Date().toISOString()
        };

        receiptRecords.push(receipt);

    }

    return receipt;
}

// Synchronize receipts with existing payments
function synchronizeReceipts() {

    paymentRecords.forEach(payment => {
        getReceiptForPayment(payment);
    });

    // Remove receipts whose payments no longer exist
    receiptRecords = receiptRecords.filter(receipt =>
        paymentRecords.some(
            payment => payment.id === receipt.paymentId
        )
    );

    saveReceiptRecords();
}

// Display receipt statistics
function updateReceiptStatistics() {

    const totalReceipts = paymentRecords.length;

    const totalAmount = paymentRecords.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
    );

    document.getElementById("totalReceipts").textContent =
        totalReceipts;

    document.getElementById("totalReceiptedAmount").textContent =
        `${totalAmount.toFixed(2)} ETB`;

}

// Display receipt history
function displayReceipts(searchText = "") {

    receiptTableBody.innerHTML = "";

    const search = searchText.toLowerCase();

    const filteredPayments = paymentRecords.filter(payment => {

        const receipt = getReceiptForPayment(payment);

        return (
            receipt.id.toLowerCase().includes(search) ||
            payment.customerName.toLowerCase().includes(search) ||
            payment.billId.toLowerCase().includes(search) ||
            payment.id.toLowerCase().includes(search)
        );

    });

    if (filteredPayments.length === 0) {

        receiptTableBody.innerHTML = `
            <tr>
                <td colspan="7">No receipts found.</td>
            </tr>
        `;

        document.getElementById("receiptCount").textContent =
            "0 receipts";

        return;
    }

    filteredPayments.slice().reverse().forEach(payment => {

        const receipt = getReceiptForPayment(payment);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(receipt.id)}</td>

            <td>${escapeHTML(payment.customerName)}</td>

            <td>${escapeHTML(payment.billId)}</td>

            <td>
                ${Number(payment.amount).toFixed(2)} ETB
            </td>

            <td>${escapeHTML(payment.method)}</td>

            <td>${escapeHTML(payment.date)}</td>

            <td>
                <button class="primary-btn"
                    onclick="viewReceipt('${escapeHTML(receipt.id)}')">
                    <i class="fas fa-eye"></i> View
                </button>
            </td>
        `;

        receiptTableBody.appendChild(row);

    });

    document.getElementById("receiptCount").textContent =
        `${filteredPayments.length} receipt(s)`;

    saveReceiptRecords();

}

// View a receipt
function viewReceipt(receiptId) {

    const receipt = receiptRecords.find(
        item => item.id === receiptId
    );

    if (!receipt) {
        alert("Receipt not found.");
        return;
    }

    const payment = paymentRecords.find(
        item => item.id === receipt.paymentId
    );

    if (!payment) {
        alert("The original payment could not be found.");
        return;
    }

    // Fill receipt information
    document.getElementById("previewReceiptNumber").textContent =
        receipt.id;

    document.getElementById("previewPaymentDate").textContent =
        payment.date;

    document.getElementById("previewCustomerName").textContent =
        payment.customerName;

    document.getElementById("previewBillNumber").textContent =
        payment.billId;

    document.getElementById("previewPaymentMethod").textContent =
        payment.method;

    document.getElementById("previewTransactionReference").textContent =
        payment.reference || "Not provided";

    document.getElementById("previewPaymentAmount").textContent =
        `${Number(payment.amount).toFixed(2)} ETB`;

    receiptPreviewCard.hidden = false;

    receiptPreviewCard.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// Close receipt preview
function hideReceiptPreview() {

    receiptPreviewCard.hidden = true;

}

// Print receipt
function printSelectedReceipt() {

    if (receiptPreviewCard.hidden) {
        alert("Please open a receipt before printing.");
        return;
    }

    window.print();

}

// Receipt search
receiptSearch.addEventListener("input", function() {

    displayReceipts(this.value);

});

// Button listeners
closeReceiptPreview.addEventListener(
    "click",
    hideReceiptPreview
);

printReceiptButton.addEventListener(
    "click",
    printSelectedReceipt
);

// Initialize receipt system
synchronizeReceipts();

displayReceipts();

updateReceiptStatistics();


// ==========================================
// STEP 8: REPORTS AND ANALYTICS
// ==========================================

// Check whether a date falls inside the selected report period
function isWithinReportRange(dateString, startDate, endDate) {
    if (!dateString) return false;

    const date = String(dateString).slice(0, 10);

    if (startDate && date < startDate) return false;
    if (endDate && date > endDate) return false;

    return true;
}


// Format amounts in Ethiopian Birr
function formatReportMoney(amount) {
    return Number(amount || 0).toLocaleString("en-ET", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " ETB";
}


// Generate reports
function generateReportsData() {

    const startDate = document.getElementById("reportStartDate").value;
    const endDate = document.getElementById("reportEndDate").value;
    const reportType = document.getElementById("reportType").value;

    // Validate selected dates
    if (startDate && endDate && startDate > endDate) {
        alert("The start date cannot be later than the end date.");
        return;
    }

    // Filter payments
    const filteredPayments = paymentRecords.filter(payment =>
        isWithinReportRange(payment.date, startDate, endDate)
    );

    // Filter bills using their generation date
    const filteredBills = bills.filter(bill =>
        isWithinReportRange(bill.generatedDate, startDate, endDate)
    );

    // Filter meter readings using their recorded date
    const filteredReadings = readings.filter(reading =>
        isWithinReportRange(reading.recordedDate, startDate, endDate)
    );

    // Calculate total collected
    const totalCollected = filteredPayments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0), 0
    );

    // Calculate total billed
    const totalBilled = filteredBills.reduce(
        (sum, bill) => sum + Number(bill.total || 0), 0
    );

    // Calculate total water consumption
    const totalConsumption = filteredReadings.reduce(
        (sum, reading) => sum + Number(reading.consumption || 0), 0
    );

    // Calculate payment and outstanding summaries
    let paidBillCount = 0;
    let unpaidBillCount = 0;
    let outstandingBalance = 0;

    filteredBills.forEach(bill => {

        const paidAmount = getBillPaidAmount(bill.id);
        const balance = Math.max(
            0,
            Number(bill.total || 0) - paidAmount
        );

        if (balance <= 0) {
            paidBillCount++;
        } else {
            unpaidBillCount++;
        }

        outstandingBalance += balance;
    });

    // Calculate consumption statistics
    const consumptionValues = filteredReadings.map(
        reading => Number(reading.consumption || 0)
    );

    const averageConsumption = consumptionValues.length
        ? totalConsumption / consumptionValues.length
        : 0;

    const highestConsumption = consumptionValues.length
        ? Math.max(...consumptionValues)
        : 0;

    const lowestConsumption = consumptionValues.length
        ? Math.min(...consumptionValues)
        : 0;


    // Update main report statistics
    document.getElementById("reportCustomers").textContent =
        customers.length;

    document.getElementById("reportCollected").textContent =
        formatReportMoney(totalCollected);

    document.getElementById("reportBilled").textContent =
        formatReportMoney(totalBilled);

    document.getElementById("reportConsumption").textContent =
        totalConsumption.toLocaleString("en-ET") + " m³";


    // Update payment summary
    document.getElementById("reportPaymentCount").textContent =
        filteredPayments.length;

    document.getElementById("reportPaidBills").textContent =
        paidBillCount;

    document.getElementById("reportUnpaidBills").textContent =
        unpaidBillCount;

    document.getElementById("reportOutstanding").textContent =
        formatReportMoney(outstandingBalance);


    // Update consumption summary
    document.getElementById("reportReadingCount").textContent =
        filteredReadings.length;

    document.getElementById("reportAverageConsumption").textContent =
        averageConsumption.toFixed(2) + " m³";

    document.getElementById("reportHighestConsumption").textContent =
        highestConsumption.toFixed(2) + " m³";

    document.getElementById("reportLowestConsumption").textContent =
        lowestConsumption.toFixed(2) + " m³";


    // Show or hide report tables based on selected type
    const reportTableCards = document.querySelectorAll(
        "#reports .report-table-card"
    );

    if (reportTableCards.length >= 3) {
        reportTableCards[0].hidden =
            reportType !== "all" && reportType !== "payments";

        reportTableCards[1].hidden =
            reportType !== "all" && reportType !== "bills";

        reportTableCards[2].hidden =
            reportType !== "all" && reportType !== "readings";
    }


    // ======================================
    // PAYMENT REPORT TABLE
    // ======================================

    const paymentTable = document.getElementById("reportPaymentTable");

    if (filteredPayments.length === 0) {

        paymentTable.innerHTML = `
            <tr>
                <td colspan="5">No payment records found.</td>
            </tr>
        `;

    } else {

        paymentTable.innerHTML = filteredPayments.map(payment => `
            <tr>
                <td>${escapeHTML(payment.date || "")}</td>
                <td>${escapeHTML(payment.customerName || "")}</td>
                <td>${escapeHTML(payment.id || "")}</td>
                <td>${escapeHTML(payment.method || "")}</td>
                <td>${formatReportMoney(payment.amount)}</td>
            </tr>
        `).join("");
    }


    // ======================================
    // BILLING REPORT TABLE
    // ======================================

    const billTable = document.getElementById("reportBillTable");

    if (filteredBills.length === 0) {

        billTable.innerHTML = `
            <tr>
                <td colspan="6">No billing records found.</td>
            </tr>
        `;

    } else {

        billTable.innerHTML = filteredBills.map(bill => {

            const paidAmount = getBillPaidAmount(bill.id);

            const balance = Math.max(
                0,
                Number(bill.total || 0) - paidAmount
            );

            let status = "Unpaid";

            if (balance <= 0) {
                status = "Paid";
            } else if (paidAmount > 0) {
                status = "Partially Paid";
            } else if (bill.status === "Overdue") {
                status = "Overdue";
            }

            return `
                <tr>
                    <td>${escapeHTML(bill.id || "")}</td>
                    <td>${escapeHTML(bill.customerName || "")}</td>
                    <td>${escapeHTML(bill.month || "")}</td>
                    <td>${formatReportMoney(bill.total)}</td>
                    <td>${escapeHTML(status)}</td>
                    <td>${formatReportMoney(balance)}</td>
                </tr>
            `;

        }).join("");
    }


    // ======================================
    // METER CONSUMPTION REPORT TABLE
    // ======================================

    const readingTable = document.getElementById("reportReadingTable");

    if (filteredReadings.length === 0) {

        readingTable.innerHTML = `
            <tr>
                <td colspan="6">No meter reading records found.</td>
            </tr>
        `;

    } else {

        readingTable.innerHTML = filteredReadings.map(reading => `
            <tr>
                <td>${escapeHTML(reading.customerName || "")}</td>
                <td>${escapeHTML(reading.meterNumber || "")}</td>
                <td>${escapeHTML(reading.month || "")}</td>
                <td>${Number(reading.previous || 0).toFixed(2)}</td>
                <td>${Number(reading.current || 0).toFixed(2)}</td>
                <td>${Number(reading.consumption || 0).toFixed(2)} m³</td>
            </tr>
        `).join("");
    }

}


// ==========================================
// REPORT BUTTON EVENTS
// ==========================================

document.getElementById("generateReports").addEventListener("click", function () {
    generateReportsData();
});

document.getElementById("printReports").addEventListener("click", function () {
    window.print();
});


// Generate initial reports when the page loads
generateReportsData();

// AquaBill Logout Functionality

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", function (event) {
        event.preventDefault();

        const confirmLogout = confirm(
            "Are you sure you want to log out?"
        );

        if (confirmLogout) {
            // End the login session
            sessionStorage.removeItem("aquaBillLoggedIn");
            sessionStorage.removeItem("aquaBillUsername");

            // Return to login page
            window.location.replace("login.html");
        }
    });
}