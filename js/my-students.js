
import "./supabase.js";

const supabase = window.supabaseClient;

const classSelect = document.querySelector("#class-select");
const studentList = document.querySelector("#student-list");
const studentMessage = document.querySelector("#student-message");
const backButton = document.querySelector("#back-button");

let currentTeacher = null;

// Check teacher access
async function checkTeacherAccess() {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    if (!data.session) {
        window.location.href = "login.html";
        return false;
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.session.user.id)
        .single();

    if (profileError) throw profileError;

    if (profile.role !== "teacher") {
        await supabase.auth.signOut();
        window.location.href = "login.html";
        return false;
    }

    currentTeacher = data.session.user;
    return true;
}

// Load classes belonging to this teacher
async function loadClasses() {
    classSelect.innerHTML = "";

    const loadingOption = document.createElement("option");
    loadingOption.value = "";
    loadingOption.textContent = "Loading classes...";
    classSelect.appendChild(loadingOption);

    const { data: classes, error } = await supabase
        .from("classes")
        .select("id, class_name, created_at")
        .eq("teacher_id", currentTeacher.id)
        .order("created_at", { ascending: false });

    if (error) throw error;

    classSelect.innerHTML = "";

    const firstOption = document.createElement("option");
    firstOption.value = "";
    firstOption.textContent = "Select a class";
    classSelect.appendChild(firstOption);

    if (!classes || classes.length === 0) {
        studentList.textContent = "You have not created any classes yet.";
        return;
    }

    classes.forEach((classItem) => {
        const option = document.createElement("option");
        option.value = classItem.id;
        option.textContent = classItem.class_name;
        classSelect.appendChild(option);
    });

    classSelect.value = "";
}

// Load students and requests for the selected class
async function loadStudents() {
    const classId = classSelect.value;

    studentMessage.textContent = "";

    if (!classId) {
        studentList.textContent = "Select a class to view students.";
        return;
    }

    studentList.textContent = "Loading students...";

    const { data, error } = await supabase.functions.invoke(
        "manage-class-students",
        {
            body: {
                action: "list_students",
                class_id: classId
            }
        }
    );

    if (error) {
        throw new Error(error.message || "Could not load students.");
    }

    if (!data) {
        throw new Error("No response received from the server.");
    }

    if (data.message && !data.students) {
        throw new Error(data.message);
    }

    studentList.innerHTML = "";

    const students = data.students || [];

    if (students.length === 0) {
        studentList.textContent =
            "There are no students in this class yet.";
        return;
    }

    const pendingStudents = students.filter(
        student => student.status === "pending"
    );

    const approvedStudents = students.filter(
        student => student.status === "approved"
    );

    const rejectedStudents = students.filter(
        student => student.status === "rejected"
    );

    const summary = document.createElement("p");
    summary.textContent =
        `Pending: ${pendingStudents.length} | ` +
        `Approved: ${approvedStudents.length} | ` +
        `Rejected: ${rejectedStudents.length}`;

    studentList.appendChild(summary);

    students.forEach((student) => {
        const card = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = student.full_name || "Student";

        const email = document.createElement("p");
        email.textContent = "Email: " + (student.email || "Not available");

        const status = document.createElement("p");
        status.textContent = "Status: " + student.status;

        card.appendChild(name);
        card.appendChild(email);
        card.appendChild(status);

        if (student.status === "pending") {
            const approveButton = document.createElement("button");
            approveButton.type = "button";
            approveButton.textContent = "Approve";

            approveButton.addEventListener("click", () => {
                reviewRequest(student.membership_id, "approved");
            });

            const rejectButton = document.createElement("button");
            rejectButton.type = "button";
            rejectButton.textContent = "Reject";

            rejectButton.addEventListener("click", () => {
                reviewRequest(student.membership_id, "rejected");
            });

            card.appendChild(approveButton);
            card.appendChild(rejectButton);
        }

        studentList.appendChild(card);
    });
}

// Approve or reject a student request
async function reviewRequest(membershipId, status) {
    const classId = classSelect.value;

    if (!classId) return;

    studentMessage.textContent = "Updating student request...";

    const { data, error } = await supabase.functions.invoke(
        "manage-class-students",
        {
            body: {
                action: "review_request",
                class_id: classId,
                membership_id: membershipId,
                status: status
            }
        }
    );

    if (error) {
        studentMessage.textContent =
            "Could not update request: " + error.message;
        return;
    }

    if (!data || data.message === "Pending request not found.") {
        studentMessage.textContent =
            data?.message || "Could not update student request.";
        return;
    }

    studentMessage.textContent =
        status === "approved"
            ? "Student approved successfully!"
            : "Student request rejected.";

    try {
        await loadStudents();
    } catch (loadError) {
        studentMessage.textContent += " Refresh failed: " + loadError.message;
    }
}

// When teacher selects a class
classSelect.addEventListener("change", async () => {
    try {
        await loadStudents();
    } catch (error) {
        studentList.textContent = "Could not load students.";
        studentMessage.textContent = "Error: " + error.message;
    }
});

// Back to dashboard
backButton.addEventListener("click", () => {
    window.location.href = "teacher-dashboard.html";
});

// Start page
async function initializePage() {
    try {
        const hasAccess = await checkTeacherAccess();

        if (hasAccess) {
            await loadClasses();
        }
    } catch (error) {
        classSelect.innerHTML =
            '<option value="">Could not load classes</option>';

        studentList.textContent = "Could not load students.";
        studentMessage.textContent = "Error: " + error.message;
    }
}

initializePage();
