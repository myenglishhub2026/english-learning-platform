
import "./supabase.js";

// Get the login form
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");

// Handle login
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;

    loginMessage.textContent = "Logging in...";

    try {
        const supabase = window.supabaseClient;

        if (!supabase) {
            throw new Error("Supabase connection is not available.");
        }

        // Sign in with email and password
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            throw error;
        }

        // Get the user's role from the profiles table
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("role, full_name")
            .eq("id", data.user.id)
            .single();

        if (profileError) {
            await supabase.auth.signOut();
            throw profileError;
        }

        if (!profile || !["teacher", "student"].includes(profile.role)) {
            await supabase.auth.signOut();
            throw new Error("Your account role is not valid.");
        }

        loginMessage.textContent = "Login successful! Redirecting...";

        // Redirect according to user role
        if (profile.role === "teacher") {
            window.location.href = "./teacher-dashboard.html";
        } else {
            window.location.href = "./student-dashboard.html";
        }

    } catch (error) {
        loginMessage.textContent = "Login failed: " + error.message;
    }
});
