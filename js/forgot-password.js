
import "./supabase.js";

const supabase = window.supabaseClient;

const forgotForm = document.querySelector("#forgot-password-form");
const emailInput = document.querySelector("#email");
const forgotMessage = document.querySelector("#forgot-message");

forgotForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();

    forgotMessage.textContent = "Sending recovery email...";

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo:
            "https://myenglishhub2026.github.io/english-learning-platform/reset-password.html"
    });

    if (error) {
        forgotMessage.textContent =
            "Could not send recovery email: " + error.message;
        return;
    }

    forgotMessage.textContent =
        "Recovery email sent. Please check your inbox and Spam folder.";
});
