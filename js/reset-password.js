
import "./supabase.js";

const supabase = window.supabaseClient;

const resetForm = document.querySelector("#reset-password-form");
const newPasswordInput = document.querySelector("#new-password");
const confirmPasswordInput = document.querySelector("#confirm-password");
const resetMessage = document.querySelector("#reset-message");

let recoverySessionAvailable = false;

async function checkRecoverySession() {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
        resetMessage.textContent =
            "Invalid or expired recovery link. Please request a new one.";
        resetForm.querySelector("button").disabled = true;
        return;
    }

    recoverySessionAvailable = true;
    resetMessage.textContent =
        "Recovery link verified. You can now set a new password.";
}

supabase.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) {
        recoverySessionAvailable = true;
        resetMessage.textContent =
            "Recovery link verified. You can now set a new password.";
        resetForm.querySelector("button").disabled = false;
    }
});

resetForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!recoverySessionAvailable) {
        resetMessage.textContent =
            "Please open a valid password recovery link first.";
        return;
    }

    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (newPassword.length < 8) {
        resetMessage.textContent =
            "Password must contain at least 8 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        resetMessage.textContent =
            "The two passwords do not match.";
        return;
    }

    resetMessage.textContent = "Updating password...";

    const { error } = await supabase.auth.updateUser({
        password: newPassword
    });

    if (error) {
        resetMessage.textContent =
            "Could not update password: " + error.message;
        return;
    }

    resetMessage.textContent =
        "Password updated successfully! You can now log in.";

    resetForm.reset();
});
    
checkRecoverySession();
