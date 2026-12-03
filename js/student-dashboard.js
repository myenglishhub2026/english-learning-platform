
import "./supabase.js";

const supabase = window.supabaseClient;

const classList = document.querySelector("#class-list");
const dashboardMessage = document.querySelector("#dashboard-message");
const logoutButton = document.querySelector("#logout-button");

async function initializeDashboard() {
    try {
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData.session;

        if (!session) {
            window.location.href = "login.html";
            return;
        }

        const { data: profile, error: profileError } =
            await supabase
                .from("profiles")
                .select("role, full_name")
                .eq("id", session.user.id)
                .single();

        if (profileError) throw profileError;

        if (profile.role !== "student") {
            dashboardMessage.textContent =
                "Access denied. Student account required.";
            return;
        }

        const { data, error } =
            await supabase.functions.invoke("get-student-classes", {
                body: {}
            });

        if (error) throw error;

        if (!data || data.message) {
            throw new Error(
                data?.message || "Could not load your classes."
            );
        }

        classList.innerHTML = "";

        const classes = data.classes || [];

        if (classes.length === 0) {
            classList.textContent =
                "You have no approved classes yet.";
            return;
        }

        classes.forEach((classItem) => {
            const card = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = classItem.class_name;


            const status = document.createElement("p");
            status.textContent = "Status: Approved";

            card.appendChild(title);
            card.appendChild(status);

            classList.appendChild(card);
        });

    } catch (error) {
        classList.textContent = "Could not load your classes.";
        dashboardMessage.textContent = "Error: " + error.message;
    }
}

logoutButton.addEventListener("click", async function () {
    logoutButton.disabled = true;
    dashboardMessage.textContent = "Logging out...";

    const { error } = await supabase.auth.signOut();

    if (error) {
        dashboardMessage.textContent =
            "Could not log out: " + error.message;
        logoutButton.disabled = false;
        return;
    }

    window.location.href = "login.html";
});

initializeDashboard();
