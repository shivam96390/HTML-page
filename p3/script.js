
let billingToggle = document.getElementById("billingToggle");

let prices = document.querySelectorAll(".price");

let durations = document.querySelectorAll(".duration");

billingToggle.addEventListener("change", function () {

    prices.forEach(function (price, index) {

        if (billingToggle.checked) {

            price.textContent = "₹" + price.dataset.year;

            durations[index].textContent = "Per Year";

        } else {

            price.textContent = "₹" + price.dataset.month;

            durations[index].textContent = "Per Month";

        }

    });

});
