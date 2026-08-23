// =====================================
// NovaTools - Age Calculator
// =====================================

const birthDate = document.getElementById("birthDate");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");

const result = document.getElementById("result");
const nextBirthday = document.getElementById("nextBirthday");


// Calculate Age
calculateBtn.addEventListener("click", function () {

    const dob = birthDate.value;

    if (dob === "") {
        result.innerHTML = `
            <div class="result-placeholder">
                <span>⚠️</span>
                <p>Please select your date of birth.</p>
            </div>
        `;

        nextBirthday.textContent = "";

        return;
    }


    const birth = new Date(dob + "T00:00:00");
    const today = new Date();


    // Future date check
    if (birth > today) {

        result.innerHTML = `
            <div class="result-placeholder">
                <span>⚠️</span>
                <p>Date of birth cannot be in the future.</p>
            </div>
        `;

        nextBirthday.textContent = "";

        return;
    }


    // Calculate years, months and days
    let years = today.getFullYear() - birth.getFullYear();

    let months = today.getMonth() - birth.getMonth();

    let days = today.getDate() - birth.getDate();


    // Fix days
    if (days < 0) {

        months--;

        const previousMonth =
            new Date(
                today.getFullYear(),
                today.getMonth(),
                0
            );

        days += previousMonth.getDate();
    }


    // Fix months
    if (months < 0) {

        years--;

        months += 12;
    }


    // Show result
    result.innerHTML = `

        <div class="age-result">

            <div class="age-result-title">
                Your Exact Age
            </div>

            <div class="age-numbers">

                <div class="age-box">
                    <strong>${years}</strong>
                    <span>Years</span>
                </div>

                <div class="age-box">
                    <strong>${months}</strong>
                    <span>Months</span>
                </div>

                <div class="age-box">
                    <strong>${days}</strong>
                    <span>Days</span>
                </div>

            </div>

        </div>

    `;


    // Next Birthday
    calculateNextBirthday(birth);

});


// =====================================
// Next Birthday
// =====================================

function calculateNextBirthday(birth) {

    const today = new Date();

    let next = new Date(
        today.getFullYear(),
        birth.getMonth(),
        birth.getDate()
    );


    // If birthday already passed
    if (next < today) {

        next.setFullYear(
            today.getFullYear() + 1
        );

    }


    const difference =
        next.getTime() - today.getTime();


    const daysLeft =
        Math.ceil(
            difference / (1000 * 60 * 60 * 24)
        );


    if (daysLeft === 0) {

        nextBirthday.innerHTML =
            "🎉 <strong>Happy Birthday!</strong>";

    } else {

        nextBirthday.innerHTML =
            `🎂 Next birthday in <strong>${daysLeft} days</strong>`;

    }

}


// =====================================
// Reset
// =====================================

resetBtn.addEventListener("click", function () {

    birthDate.value = "";

    result.innerHTML = `

        <div class="result-placeholder">

            <span>🎯</span>

            <p>Your age will appear here</p>

        </div>

    `;

    nextBirthday.textContent = "";

});