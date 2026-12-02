
import "./supabase.js";

const supabase = window.supabaseClient;

const passwordForm = document.querySelector("#password-form");
const newPasswordInput = document.querySelector("#new-password");
const confirmPasswordInput = document.querySelector("#confirm-password");
const activationMessage = document.querySelector("#activation-message");

// Check whether the invitation link has created a valid session
async function checkInvitation() {
    try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (!data.session) {
            activationMessage.textContent =
                "Invalid or expired invitation link. Please ask your teacher to send a new invitation.";

            passwordForm.querySelector("button").disabled = true;
        }
    } catch (error) {
        activationMessage.textContent =
            "Error: " + error.message;

        passwordForm.querySelector("button").disabled = true;
    }
}

// Save the student's new password
passwordForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (newPassword.length < 8) {
        activationMessage.textContent =
            "Password must contain at least 8 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        activationMessage.textContent =
            "The passwords do not match.";
        return;
    }

    activationMessage.textContent = "Activating your account...";

    try {
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!sessionData.session) {
            throw new Error(
                "Your invitation session is invalid or expired."
            );
        }

        const { error: updateError } =
            await supabase.auth.updateUser({
                password: newPassword
            });

        if (updateError) throw updateError;

        await supabase.auth.signOut();

        passwordForm.reset();

        activationMessage.textContent =
            "Your account has been activated successfully. You can now log in.";

    } catch (error) {
        activationMessage.textContent =
            "Activation failed: " + error.message;
    }
});

checkInvitation();
