const API_BASE = "https://student-timetable-backend-api.onrender.com/api";

let subjects = [];
let days = [];
let periods = [];
let schedule = [];

const subjectInput = document.getElementById("subject");
const lecturerInput = document.getElementById("lecturer");
const roomInput = document.getElementById("room");

const message = document.getElementById("message");
const timetableBody = document.getElementById("timetableBody");


// SHOW MESSAGE

function showMessage(text, error = true) {
    message.textContent = text;
    message.style.color = error ? "#d02b48" : "#12834b";
}


// UPDATE STATISTICS

function updateStats() {

    const totalSlots = days.length * periods.length;

    document.getElementById("totalSubjects")
        .textContent = subjects.length;

    document.getElementById("scheduled")
        .textContent = schedule.length;

    document.getElementById("available")
        .textContent = Math.max(0, totalSlots - schedule.length);
}


// ADD SUBJECT

document.getElementById("addSubject")
.addEventListener("click", function() {

    const subject = subjectInput.value.trim();
    const lecturer = lecturerInput.value.trim();
    const room = roomInput.value.trim();

    if (!subject || !lecturer || !room) {
        showMessage("Please complete all subject details.");
        return;
    }

    const duplicate = subjects.some(item =>
        item.name.toLowerCase() === subject.toLowerCase()
    );

    if (duplicate) {
        showMessage("This subject has already been added.");
        return;
    }

    subjects.push({
        id: Date.now() + Math.random(),
        name: subject,
        lecturer: lecturer,
        room: room
    });

    subjectInput.value = "";
    lecturerInput.value = "";
    roomInput.value = "";

    schedule = [];

    renderSubjects();
    renderTimetable();
    updateStats();

    showMessage("Subject added successfully!", false);
});


// DISPLAY SUBJECTS

function renderSubjects() {

    const list = document.getElementById("subjectList");

    list.innerHTML = "";

    subjects.forEach(subject => {

        const li = document.createElement("li");

        const details = document.createElement("span");

        details.textContent =
            `${subject.name} — ${subject.lecturer} — ${subject.room}`;

        const remove = document.createElement("button");

        remove.textContent = "Remove";
        remove.className = "remove-btn";

        remove.addEventListener("click", function() {

            subjects = subjects.filter(
                item => item.id !== subject.id
            );

            schedule = [];

            renderSubjects();
            renderTimetable();
            updateStats();

        });

        li.append(details, remove);

        list.appendChild(li);

    });
}


// ADD DAY

document.getElementById("addDay")
.addEventListener("click", function() {

    const input = document.getElementById("dayInput");

    const day = input.value.trim();

    if (!day) {
        showMessage("Enter a day name.");
        return;
    }

    const duplicate = days.some(
        item => item.toLowerCase() === day.toLowerCase()
    );

    if (duplicate) {
        showMessage("This day has already been added.");
        return;
    }

    days.push(day);

    input.value = "";

    schedule = [];

    renderDays();
    renderTimetable();
    updateStats();

    showMessage("Day added successfully!", false);

});


// DISPLAY DAYS

function renderDays() {

    const container = document.getElementById("dayList");

    container.innerHTML = "";

    days.forEach(day => {

        const chip = document.createElement("div");

        chip.className = "chip";

        const name = document.createElement("span");

        name.textContent = day;

        const remove = document.createElement("button");

        remove.textContent = "×";

        remove.addEventListener("click", function() {

            days = days.filter(item => item !== day);

            schedule = [];

            renderDays();
            renderTimetable();
            updateStats();

        });

        chip.append(name, remove);

        container.appendChild(chip);

    });
}


// ADD TIME PERIOD

document.getElementById("addPeriod")
.addEventListener("click", function() {

    const start = document.getElementById("startTime").value;
    const end = document.getElementById("endTime").value;

    if (!start || !end) {
        showMessage("Select both start and end times.");
        return;
    }

    if (start >= end) {
        showMessage("End time must be later than start time.");
        return;
    }

    const duplicate = periods.some(
        item => item.start === start && item.end === end
    );

    if (duplicate) {
        showMessage("This period already exists.");
        return;
    }

    const overlaps = periods.some(item =>
        start < item.end && end > item.start
    );

    if (overlaps) {
        showMessage("This period overlaps another period.");
        return;
    }

    periods.push({
        start: start,
        end: end
    });

    periods.sort((a, b) =>
        a.start.localeCompare(b.start)
    );

    schedule = [];

    renderPeriods();
    renderTimetable();
    updateStats();

    showMessage("Time period added successfully!", false);

});


// DISPLAY PERIODS

function renderPeriods() {

    const container = document.getElementById("periodList");

    container.innerHTML = "";

    periods.forEach(period => {

        const chip = document.createElement("div");

        chip.className = "chip";

        const text = document.createElement("span");

        text.textContent =
            `${period.start} - ${period.end}`;

        const remove = document.createElement("button");

        remove.textContent = "×";

        remove.addEventListener("click", function() {

            periods = periods.filter(
                item => item !== period
            );

            schedule = [];

            renderPeriods();
            renderTimetable();
            updateStats();

        });

        chip.append(text, remove);

        container.appendChild(chip);

    });
}


// GENERATE TIMETABLE

document.getElementById("generate")
.addEventListener("click", function() {

    const className =
        document.getElementById("className").value.trim();

    if (!className) {
        showMessage("Enter a department name.");
        return;
    }

    if (subjects.length === 0) {
        showMessage("Add at least one subject.");
        return;
    }

    if (days.length === 0) {
        showMessage("Add available days.");
        return;
    }

    if (periods.length === 0) {
        showMessage("Add available time periods.");
        return;
    }

    const availableSlots = [];

    days.forEach(day => {

        periods.forEach(period => {

            availableSlots.push({
                day: day,
                start: period.start,
                end: period.end
            });

        });

    });

    if (subjects.length > availableSlots.length) {
        showMessage(
            "There are not enough available periods for all subjects."
        );
        return;
    }

    schedule = [];

    subjects.forEach((subject, index) => {

        const slot = availableSlots[index];

        schedule.push({

            day: slot.day,

            start: slot.start,

            end: slot.end,

            subject: subject.name,

            lecturer: subject.lecturer,

            room: subject.room

        });

    });

    document.getElementById("displayClass").textContent =
        "Department: " + className;

    renderTimetable();

    updateStats();

    showMessage("Timetable generated successfully!", false);

});


// DISPLAY TIMETABLE

function renderTimetable() {

    timetableBody.innerHTML = "";

    if (schedule.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent =
            "Your generated timetable will appear here.";

        row.appendChild(cell);

        timetableBody.appendChild(row);

        return;
    }

    days.forEach(day => {

        const lessons = schedule.filter(
            item => item.day === day
        );

        lessons.forEach((lesson, index) => {

            const row = document.createElement("tr");

            if (index === 0) {

                const dayCell = document.createElement("td");

                dayCell.className = "day-cell";

                dayCell.rowSpan = lessons.length;

                dayCell.textContent = day;

                row.appendChild(dayCell);

            }

            const subjectCell = document.createElement("td");

            subjectCell.className = "subject-cell";

            subjectCell.textContent = lesson.subject;

            const timeCell = document.createElement("td");

            timeCell.textContent =
                `${lesson.start} - ${lesson.end}`;

            const lecturerCell = document.createElement("td");

            lecturerCell.textContent = lesson.lecturer;

            const roomCell = document.createElement("td");

            roomCell.textContent = lesson.room;

            row.append(
                subjectCell,
                timeCell,
                lecturerCell,
                roomCell
            );

            timetableBody.appendChild(row);

        });

    });

}


// CLASS NAME DISPLAY

document.getElementById("className")
.addEventListener("input", function() {

    document.getElementById("displayClass").textContent =
        this.value.trim() ? "Department: " + this.value.trim() : "";

});


// PRINT TIMETABLE

document.getElementById("print")
.addEventListener("click", function() {

    if (schedule.length === 0) {
        showMessage("Generate a timetable before printing.");
        return;
    }

    window.print();

});


// DOWNLOAD PDF

document.getElementById("downloadPDF")
.addEventListener("click", function() {

    if (schedule.length === 0) {
        showMessage("Generate a timetable before downloading.");
        return;
    }

    window.print();

});


// INITIAL STATISTICS

updateStats();
