
import "./supabase.js";

const supabase = window.supabaseClient;

const classForm = document.querySelector("#class-form");
const classNameInput = document.querySelector("#class-name");
const classMessage = document.querySelector("#class-message");
const classList = document.querySelector("#class-list");
const backButton = document.querySelector("#back-button");

let currentTeacher = null;

// Check teacher access
async function checkTeacherAccess() {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) {
        throw sessionError;
    }

    const session = sessionData.session;

    if (!session) {
        window.location.href = "login.html";
        return false;
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

    if (profileError) {
        throw profileError;
    }

    if (profile.role !== "teacher") {
        await supabase.auth.signOut();
        window.location.href = "login.html";
        return false;
    }

    currentTeacher = session.user;
    return true;
}

// Load classes belonging to the current teacher
async function loadClasses() {
    classList.textContent = "Loading classes...";

    const { data: classes, error } = await supabase
        .from("classes")
        .select("id, class_name, class_code, created_at")
        .eq("teacher_id", currentTeacher.id)
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    if (!classes || classes.length === 0) {
        classList.textContent = "You have not created any classes yet.";
        return;
    }

    classList.innerHTML = "";

    classes.forEach(function (classItem) {
        const classCard = document.createElement("div");

        const classTitle = document.createElement("h3");
        classTitle.textContent = classItem.class_name;

        const classCode = document.createElement("p");
classCode.textContent = "Class Code: " + classItem.class_code;

const classId = document.createElement("p");
classId.textContent = "Class ID: " + classItem.id;

classCard.appendChild(classTitle);
classCard.appendChild(classCode);
classCard.appendChild(classId);

        classList.appendChild(classCard);
    });
}

// Create a new class
classForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const className = classNameInput.value.trim();

    if (!className) {
        classMessage.textContent = "Please enter a class name.";
        return;
    }

    classMessage.textContent = "Creating class...";

    const { error } = await supabase
        .from("classes")
        .insert({
            class_name: className,
            teacher_id: currentTeacher.id
        });

    if (error) {
        classMessage.textContent =
            "Could not create class: " + error.message;
        return;
    }

    classMessage.textContent = "Class created successfully!";
    classNameInput.value = "";

    try {
        await loadClasses();
    } catch (loadError) {
        classMessage.textContent =
            "Class was created, but the list could not be refreshed: " +
            loadError.message;
    }
});

// Back to teacher dashboard
backButton.addEventListener("click", function () {
    window.location.href = "teacher-dashboard.html";
});

// Start the page
async function initializePage() {
    try {
        const hasAccess = await checkTeacherAccess();

        if (hasAccess) {
            await loadClasses();
        }
    } catch (error) {
        classMessage.textContent =
            "Error: " + error.message;
        classList.textContent = "Could not load classes.";
    }
}

initializePage();
