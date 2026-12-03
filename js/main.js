// Student Class

class Student {

    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {

        if (name.trim() === "") {
            throw new Error("من فضلك ادخل اسم الطالب");
        }

        this.name = name.trim();
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    set grade1(value) {
        if (value === "" || !Number.isFinite(Number(value)) || value < 0 || value > 100) {
            throw new Error("درجة المادة الأولى يجب أن تكون من 0 إلى 100");
        }

        this.#grade1 = Number(value);
    }

    set grade2(value) {
        if (value === "" || !Number.isFinite(Number(value)) || value < 0 || value > 100) {
            throw new Error("درجة المادة الثانية يجب أن تكون من 0 إلى 100");
        }

        this.#grade2 = Number(value);
    }

    set grade3(value) {
        if (value === "" || !Number.isFinite(Number(value)) || value < 0 || value > 100) {
            throw new Error("درجة المادة الثالثة يجب أن تكون من 0 إلى 100");
        }

        this.#grade3 = Number(value);
    }

    set attendance(value) {
        if (value === "" || !Number.isFinite(Number(value)) || value < 0 || value > 100) {
            throw new Error("نسبة الحضور يجب أن تكون من 0 إلى 100");
        }

        this.#attendance = Number(value);
    }

    get grade1() {
        return this.#grade1;
    }

    get grade2() {
        return this.#grade2;
    }

    get grade3() {
        return this.#grade3;
    }

    get attendance() {
        return this.#attendance;
    }

    getAverage() {
        let grades = [this.#grade1, this.#grade2, this.#grade3];

        return grades.reduce((total, grade) => total + grade, 0) / grades.length;
    }
}


// Students List

let studentsList = [];
let mercyResults = null;


// HTML Elements

let studentName = document.getElementById("studentName");
let grade1 = document.getElementById("grade1");
let grade2 = document.getElementById("grade2");
let grade3 = document.getElementById("grade3");
let attendance = document.getElementById("attendance");

let addStudent = document.getElementById("addStudent");
let committeeBtn = document.getElementById("committeeBtn");

let errorMessage = document.getElementById("errorMessage");
let studentsDisplay = document.getElementById("studentsDisplay");
let report = document.getElementById("report");


// Grade and Result

function getGrade(average) {

    if (average >= 90) {
        return "A";
    } else if (average >= 80) {
        return "B";
    } else if (average >= 70) {
        return "C";
    } else if (average >= 60) {
        return "D";
    } else if (average >= 50) {
        return "E";
    } else {
        return "F";
    }
}


function getResult(average, attendance) {

    if (average >= 50 && attendance >= 75) {
        return "ناجح";
    } else {
        return "راسب";
    }
}


// Display Students

function displayStudents() {

    if (studentsList.length === 0) {
        studentsDisplay.innerHTML = `
            <tr>
                <td colspan="5">لم يتم إضافة طلاب حتى الآن</td>
            </tr>
        `;
        return;
    }

    studentsDisplay.innerHTML = studentsList.map(student => {

        let mercyStudent = mercyResults
            ? mercyResults.find(item => item.student === student)
            : null;

        let average = mercyStudent
            ? mercyStudent.average
            : student.getAverage();

        let grade = getGrade(average);
        let result = getResult(average, student.attendance);

        return `
            <tr>
                <td>${escapeHTML(student.name)}</td>
                <td>${average.toFixed(2)}</td>
                <td>${grade}</td>
                <td>${student.attendance}%</td>
                <td>${result}</td>
            </tr>
        `;

    }).join("");
}


// Prevent HTML Input Problems

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        let symbols = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return symbols[character];
    });
}


// Add Student

addStudent.onclick = function() {

    try {

        errorMessage.style.display = "none";

        let student = new Student(
            studentName.value,
            grade1.value,
            grade2.value,
            grade3.value,
            attendance.value
        );

        studentsList.push(student);

        mercyResults = null;

        displayStudents();

        report.innerHTML = `
            <p>تمت إضافة الطالب بنجاح.</p>
            <p>عدد الطلاب: ${studentsList.length}</p>
        `;

        studentName.value = "";
        grade1.value = "";
        grade2.value = "";
        grade3.value = "";
        attendance.value = "";

    }

    catch(error) {

        errorMessage.textContent = error.message;
        errorMessage.style.display = "block";

    }

};


// Mercy Committee

committeeBtn.onclick = function() {

    if (studentsList.length === 0) {

        report.innerHTML = "من فضلك أضف الطلاب أولاً.";
        return;

    }

    // Filter

    let failedStudents = studentsList.filter(student => {

        let average = student.getAverage();

        return average >= 40 && average <= 49;

    });


    // Map

    mercyResults = failedStudents.map(student => {

        return {
            student: student,
            name: student.name,
            oldAverage: student.getAverage(),
            average: student.getAverage() + 5
        };

    });


    // Reduce

    let total = mercyResults.reduce((sum, student) => {

        return sum + student.average;

    }, 0);


    let finalAverage = 0;

    if (mercyResults.length > 0) {

        finalAverage = total / mercyResults.length;

    }


    // Display Final Results

    displayStudents();


    if (mercyResults.length === 0) {

        report.innerHTML = `
            <h5>تقرير لجنة الرأفة</h5>
            <p>عدد الطلاب الذين يحتاجون إلى لجنة الرأفة: 0</p>
            <p>لا يوجد طلاب متوسطهم من 40 إلى 49.</p>
        `;

    } else {

        let studentsNames = mercyResults.map(student => {

            let finalResult = getResult(
                student.average,
                student.student.attendance
            );

            return `
                <li>
                    ${escapeHTML(student.name)}
                    - المتوسط قبل الرأفة: ${student.oldAverage.toFixed(2)}
                    - المتوسط بعد الرأفة: ${student.average.toFixed(2)}
                    - النتيجة: ${finalResult}
                </li>
            `;

        }).join("");


        report.innerHTML = `
            <h5>تقرير لجنة الرأفة</h5>

            <p>
                عدد الطلاب المستفيدين من لجنة الرأفة:
                ${mercyResults.length}
            </p>

            <h6>أسماء الطلاب:</h6>

            <ul>
                ${studentsNames}
            </ul>

            <p>
                المتوسط العام بعد الرأفة:
                <strong>${finalAverage.toFixed(2)}</strong>
            </p>
        `;

    }

};