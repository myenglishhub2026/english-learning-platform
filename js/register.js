import "./supabase.js";

const supabase = window.supabaseClient;

const registerForm = document.querySelector("#register-form");
const fullNameInput = document.querySelector("#full-name");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const confirmPasswordInput = document.querySelector("#confirm-password");
const classCodeInput = document.querySelector("#class-code");
const registerMessage = document.querySelector("#register-message");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    const classCode = classCodeInput.value.trim().toUpperCase();

    if (password !== confirmPassword) {
        registerMessage.textContent = "Passwords do not match.";
        return;
    }

    if (!/^[A-Z0-9]{8}$/.test(classCode)) {
        registerMessage.textContent =
            "Class Code must contain exactly 8 letters or numbers.";
        return;
    }

    const submitButton = registerForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    registerMessage.textContent = "Creating your account...";

    try {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });

        if (error) {
            throw error;
        }

        if (!data.session) {
            registerMessage.textContent =
                "Your account may have been created. Please log in to continue. " +
                "If this email is already registered, use the Login page.";
            return;
        }

        registerMessage.textContent =
            "Account created. Sending your class request...";

        const { data: joinData, error: joinError } =
            await supabase.functions.invoke("request-class-join", {
                body: {
                    class_code: classCode
                }
            });

        if (joinError) {
            throw new Error(
                "Your account was created, but the class request could not be sent. " +
                joinError.message
            );
        }

        if (!joinData || joinData.error || joinData.message === undefined) {
            throw new Error(
                "Your account was created, but the server response was unexpected."
            );
        }

        registerMessage.textContent =
            joinData.message ||
            "Your class request has been submitted. Please wait for teacher approval.";

        registerForm.reset();

    } catch (error) {
        registerMessage.textContent = "Registration error: " + error.message;

    } finally {
        submitButton.disabled = false;
    }
});
