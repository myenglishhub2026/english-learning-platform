
// Get the language button
const languageButton = document.querySelector("#language-toggle");

// Set the default language
let currentLanguage = "en";

// Function to change the website language
function changeLanguage(language) {
    currentLanguage = language;

    // Update all text elements
    const elements = document.querySelectorAll("[data-i18n]");

    elements.forEach(function (element) {
        const key = element.getAttribute("data-i18n");
        element.textContent = translations[language][key];
    });

    // Update the language button
    if (language === "en") {
        languageButton.textContent = "Tiếng Việt";
    } else {
        languageButton.textContent = "English";
    }
}

// Switch language when the button is clicked
languageButton.addEventListener("click", function () {
    if (currentLanguage === "en") {
        changeLanguage("vi");
    } else {
        changeLanguage("en");
    }
});

// Display the default language
changeLanguage("en");

// Student login button
const studentButton = document.querySelector(".student");

studentButton.addEventListener("click", function () {
    alert("Welcome, Student!");
});

// Teacher login button
const teacherButton = document.querySelector(".teacher");

teacherButton.addEventListener("click", function () {
    alert("Welcome, Teacher!");
});
