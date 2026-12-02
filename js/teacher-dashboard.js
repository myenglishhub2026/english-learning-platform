
import "./supabase.js";

const supabase = window.supabaseClient;

const teacherName = document.querySelector("#teacher-name");
const dashboardMessage = document.querySelector("#dashboard-message");
const logoutButton = document.querySelector("#logout-button");
const classesButton = document.querySelector("#classes-button");

classesButton.addEventListener("click", function () {
    window.location.href = "my-classes.html";
});
const studentsButton = document.querySelector("#students-button");

studentsButton.addEventListener("click", function () {
    window.location.href = "my-students.html";
});

async function checkTeacherAccess() {
    try {
        // Check whether the user is logged in
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) {
            throw sessionError;
        }

        const session = sessionData.session;

        if (!session) {
            window.location.href = "login.html";
            return;
        }

        // Get the user's profile and role
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("full_name, role")
            .eq("id", session.user.id)
            .single();

        if (profileError) {
            throw profileError;
        }

        // Only teachers can access this page
        if (profile.role !== "teacher") {
            await supabase.auth.signOut();
            window.location.href = "login.html";
            return;
        }

        // Display the teacher's name
        teacherName.textContent =
            profile.full_name || session.user.email;

        dashboardMessage.textContent =
            "You are logged in as a teacher.";

    } catch (error) {
        dashboardMessage.textContent =
            "Access error: " + error.message;
    }
}

// Log out
logoutButton.addEventListener("click", async function () {
    const { error } = await supabase.auth.signOut();

    if (error) {
        dashboardMessage.textContent =
            "Logout failed: " + error.message;
        return;
    }

    window.location.href = "login.html";
});

// Check access when the page loads
checkTeacherAccess();
