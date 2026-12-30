
/* =====================================================
   UDAAN EXAM PREP
   COMPLETE QUIZ ENGINE
   Exams: SSC, Railway, Banking, Police,
          UPSC, JEE Main, JEE Advanced, CUET

   Features:
   - Hindi + English
   - Subject-wise question banks
   - Random questions
   - 30 second timer
   - +10 correct / -2 wrong
   - Practice and Test Mode
   - Result and Review
   - LocalStorage points
===================================================== */

"use strict";

/* =========================
   1. GLOBAL CONFIGURATION
========================= */

const $ = id => document.getElementById(id);

const CONFIG = {
    timePerQuestion: 30,
    correctPoints: 10,
    wrongPoints: -2,
    appName: "FUTURE WARRIOR"
};

const EXAMS = {
    "SSC": [
        "General Knowledge",
        "History",
        "Geography",
        "Polity",
        "Maths",
        "Reasoning",
        "English",
        "General Science"
    ],

    "Railway": [
        "General Knowledge",
        "General Science",
        "Maths",
        "Reasoning",
        "Current Affairs"
    ],

    "Banking": [
        "Reasoning",
        "Quantitative Aptitude",
        "English",
        "Banking Awareness",
        "Computer Knowledge"
    ],

    "Police": [
        "General Knowledge",
        "History",
        "Geography",
        "Maths",
        "Reasoning",
        "General Science"
    ],

    "UPSC": [
        "History",
        "Geography",
        "Polity",
        "Economy",
        "Environment",
        "Science"
    ],

    "JEE Main": [
        "Physics",
        "Chemistry",
        "Mathematics"
    ],

    "JEE Advanced": [
        "Physics",
        "Chemistry",
        "Mathematics"
    ],

    "CUET": ["English", "General Knowledge", "History", "Economics", "Political Science", "Geography"],
    "NEET UG": ["Physics", "Chemistry", "Botany", "Zoology"],
    "CAT": ["Quantitative Aptitude", "Verbal Ability & Reading Comprehension", "Data Interpretation", "Logical Reasoning"],
    "CMAT": ["Quantitative Techniques", "Logical Reasoning", "Language Comprehension", "General Awareness", "Innovation & Entrepreneurship"],
    "MAT": ["Language Comprehension", "Mathematical Skills", "Data Analysis", "Intelligence & Critical Reasoning", "Economic & Business Environment"],
    "XAT": ["Verbal Ability", "Decision Making", "Quantitative Aptitude", "General Knowledge"],
    "CLAT": ["English", "Current Affairs", "Legal Reasoning", "Logical Reasoning", "Quantitative Techniques"],
    "AILET": ["English", "Current Affairs", "Logical Reasoning"],
    "NDA": ["Mathematics", "English", "General Knowledge"],
    "CDS": ["English", "General Knowledge", "Elementary Mathematics"],
    "AFCAT": ["English", "General Awareness", "Numerical Ability", "Reasoning & Military Aptitude"],
    "SSC CHSL": ["English", "General Intelligence", "Quantitative Aptitude", "General Awareness"],
    "SSC MTS": ["Numerical Ability", "Reasoning", "English", "General Awareness"],
    "IBPS PO": ["Reasoning", "Quantitative Aptitude", "English", "General Awareness", "Computer Knowledge"],
    "IBPS Clerk": ["Reasoning", "Quantitative Aptitude", "English", "General/Financial Awareness"],
    "SBI PO": ["Reasoning", "Data Analysis", "English", "General/Economy/Banking Awareness"],
    "SBI Clerk": ["Reasoning", "Quantitative Aptitude", "English", "General/Financial Awareness"],
    "RRB NTPC": ["General Awareness", "Mathematics", "General Intelligence & Reasoning"],
    "RRB Group D": ["General Science", "Mathematics", "General Intelligence", "General Awareness"],
    "RRB ALP": ["Mathematics", "Reasoning", "General Science", "General Awareness"],
    "UP Police Constable": ["General Knowledge", "General Hindi", "Numerical & Mental Ability", "Reasoning"],
    "CTET": ["Child Development & Pedagogy", "Language I", "Language II", "Mathematics", "Environmental Studies"],
    "UPTET": ["Child Development", "Language I", "Language II", "Mathematics", "Environmental Studies"],
    "State PSC": ["History", "Geography", "Polity", "Economy", "General Science", "Current Affairs"]
};

/* =========================
   2. APPLICATION STATE
========================= */

let exam = "SSC";
let subject = "All Subjects";
let count = 10;
let language = "en";
let mode = "practice";

let questions = [];
let quiz = [];
let answers = [];

let current = 0;
let seconds = CONFIG.timePerQuestion;
let timerInterval = null;

let pointsEarned = 0;
let quizFinished = false;

let soundOn = false;
let audioContext = null;

/* =========================
   3. QUESTION DATABASE
========================= */

/*
हर प्रश्न का Format:

{
    exam: "SSC",
    subject: "General Knowledge",

    hi: "हिंदी में प्रश्न",
    en: "Question in English",

    hiOptions: [
        "विकल्प 1",
        "विकल्प 2",
        "विकल्प 3",
        "विकल्प 4"
    ],

    enOptions: [
        "Option 1",
        "Option 2",
        "Option 3",
        "Option 4"
    ],

    answer: 1,
    why: "उत्तर की व्याख्या"
}

answer की गिनती 0 से शुरू होती है।
0 = पहला विकल्प
1 = दूसरा विकल्प
2 = तीसरा विकल्प
3 = चौथा विकल्प

अलग-अलग वास्तविक प्रश्नों को यहाँ जोड़ें।
*/

const QUESTION_BANK = [];

/* =========================
   4. ADD QUESTIONS FUNCTION
========================= */

function addQuestions(examName, subjectName, data) {

    if (!EXAMS[examName]) {
        console.error("Unknown exam:", examName);
        return;
    }

    if (!EXAMS[examName].includes(subjectName)) {
        console.error("Unknown subject:", subjectName);
        return;
    }

    if (!Array.isArray(data)) {
        console.error("Questions must be an array.");
        return;
    }

    data.forEach((q, index) => {

        const valid =
            typeof q.hi === "string" &&
            typeof q.en === "string" &&
            Array.isArray(q.hiOptions) &&
            Array.isArray(q.enOptions) &&
            q.hiOptions.length === 4 &&
            q.enOptions.length === 4 &&
            Number.isInteger(q.answer) &&
            q.answer >= 0 &&
            q.answer <= 3 &&
            typeof q.why === "string";

        if (!valid) {
            console.warn(
                "Invalid question:",
                examName,
                subjectName,
                index
            );
            return;
        }

        QUESTION_BANK.push({
            id: examName + "_" + subjectName + "_" +
                (QUESTION_BANK.length + 1),

            exam: examName,
            subject: subjectName,

            hi: q.hi,
            en: q.en,

            hiOptions: q.hiOptions,
            enOptions: q.enOptions,

            answer: q.answer,
            why: q.why,
            solution: typeof q.solution === "string" ? q.solution : "",
            steps: Array.isArray(q.steps) ? q.steps.filter(step => typeof step === "string") : [],
            optionExplanations: Array.isArray(q.optionExplanations) ? q.optionExplanations : [],
            formula: typeof q.formula === "string" ? q.formula : "",
            year: Number.isInteger(q.year) ? q.year : null,
            source: typeof q.source === "string" ? q.source : "",
            topic: typeof q.topic === "string" ? q.topic : ""
        });

    });

}

/* =========================
   5. QUESTION BANK REPORT
========================= */

function getQuestionCount(examName, subjectName) {

    return QUESTION_BANK.filter(q =>
        q.exam === examName &&
        q.subject === subjectName
    ).length;

}

function getExamQuestionCount(examName) {

    return QUESTION_BANK.filter(q =>
        q.exam === examName
    ).length;

}

function getTotalQuestionCount() {
    return QUESTION_BANK.length;
}

function showQuestionReport() {

    console.table(
        Object.entries(EXAMS).flatMap(([examName, subjectList]) =>
            subjectList.map(subjectName => ({
                Exam: examName,
                Subject: subjectName,
                Available: getQuestionCount(examName, subjectName),
                Target: 200,
                Complete:
                    getQuestionCount(examName, subjectName) >= 200
            }))
        )
    );

    console.log(
        "Total Questions:",
        getTotalQuestionCount()
    );

}

/* =========================
   6. LOCAL STORAGE POINTS
========================= */

function getTotalPoints() {

    return Number(
        localStorage.getItem("udaanPoints") || 0
    );

}

function updateTotalPoints() {

    const element = $("totalPoints");

    if (element) {
        element.textContent = getTotalPoints();
    }

}

function savePoints() {

    const total = getTotalPoints() + pointsEarned;

    localStorage.setItem(
        "udaanPoints",
        String(total)
    );

    updateTotalPoints();

}

/* =========================
   7. PAGE NAVIGATION
========================= */

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.hidden = true;
    });

    const target = $(pageId);

    if (target) {
        target.hidden = false;
    } else {
        console.error("Page not found:", pageId);
    }

    window.scrollTo(0, 0);

}

/* =========================
   8. RANDOM SHUFFLE
========================= */

function shuffle(array) {

    const copy = [...array];

    for (let i = copy.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [copy[i], copy[j]] = [copy[j], copy[i]];

    }

    return copy;

}

/* =========================
   9. SOUND EFFECTS
========================= */

function playTone(frequency = 650) {

    if (!soundOn) return;

    try {

        audioContext = audioContext || new AudioContext();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.frequency.value = frequency;
        gain.gain.value = 0.04;

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.15
        );

        oscillator.stop(
            audioContext.currentTime + 0.15
        );

    } catch (error) {
        console.log("Sound unavailable", error);
    }

}

/* =========================
   10. EXAM SELECTION
========================= */

function initializeExamCards() {

    document.querySelectorAll(".exam-card").forEach(card => {

        card.addEventListener("click", () => {

            const selectedExam = card.dataset.exam;

            if (!EXAMS[selectedExam]) {
                alert("Exam configuration not found.");
                return;
            }

            exam = selectedExam;
            subject = "All Subjects";

            $("examTitle").textContent =
                exam + " Preparation";

            createSubjects();

            updateTotalPoints();

            showPage("setupPage");

            playTone(650);

        });

    });

}

/* =========================
   11. SUBJECT SELECTION
========================= */

function createSubjects() {

    const container = $("subjects");

    if (!container) return;

    container.innerHTML = "";

    const allSubjects = [
        "All Subjects",
        ...EXAMS[exam]
    ];

    allSubjects.forEach(item => {

        const button = document.createElement("button");

        button.textContent = item;

        if (item === subject) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => {

            subject = item;

            createSubjects();

            playTone(600);

        });

        container.appendChild(button);

    });

}

/* =========================
   12. AVAILABLE QUESTIONS
========================= */

function getAvailableQuestions() {

    return QUESTION_BANK.filter(q => {

        const correctExam = q.exam === exam;

        const correctSubject =
            subject === "All Subjects" ||
            q.subject === subject;

        return correctExam && correctSubject;

    });

}

/* =========================
   13. START QUIZ
========================= */

function startQuiz() {

    clearInterval(timerInterval);

    const available = getAvailableQuestions();

    if (available.length === 0) {

        alert(
            "इस परीक्षा और विषय के लिए अभी प्रश्न उपलब्ध नहीं हैं।"
        );

        return;

    }

    quiz = shuffle(available);

    if (count !== "all") {

        quiz = quiz.slice(
            0,
            Math.min(Number(count), quiz.length)
        );

    }

    if (count !== "all" && quiz.length < Number(count)) {

        alert(
            "इस विषय में अभी केवल " +
            quiz.length +
            " प्रश्न उपलब्ध हैं।"
        );

    }

    answers = new Array(quiz.length).fill(null);

    current = 0;
    pointsEarned = 0;
    quizFinished = false;

    $("quizExam").textContent =
        exam + " • " +
        (mode === "practice" ? "Practice" : "Test");

    showPage("quizPage");

    renderQuestion();

    startTimer();

}

/* =========================
   14. RENDER QUESTION
========================= */

function renderQuestion() {

    if (!quiz[current]) return;

    const q = quiz[current];

    const question =
        language === "hi" ? q.hi : q.en;

    const options =
        language === "hi" ? q.hiOptions : q.enOptions;

    $("questionNumber").textContent =
        `प्रश्न ${current + 1} / ${quiz.length}`;

    $("questionSubject").textContent = q.subject;

    $("questionText").textContent = question;

    $("progressBar").style.width =
        ((current + 1) / quiz.length * 100) + "%";

    $("options").innerHTML = "";

    $("feedback").textContent = "";

    options.forEach((option, index) => {

        const button = document.createElement("button");

        button.className = "answer";

        button.textContent =
            `${String.fromCharCode(65 + index)}. ${option}`;

        if (answers[current] === index) {
            button.classList.add("selected");
        }

        if (
            mode === "practice" &&
            answers[current] !== null
        ) {

            button.disabled = true;

            if (index === q.answer) {
                button.classList.add("correct");
            }

            if (
                index === answers[current] &&
                index !== q.answer
            ) {
                button.classList.add("incorrect");
            }

        }

        button.addEventListener("click", () => {
            selectAnswer(index);
        });

        $("options").appendChild(button);

    });

    $("previousButton").disabled = current === 0;

    $("nextButton").style.display =
        current === quiz.length - 1
            ? "none"
            : "inline-block";

}

/* =========================
   15. ANSWER SELECTION
========================= */

function selectAnswer(index) {

    if (quizFinished) return;

    if (answers[current] !== null) return;

    const q = quiz[current];

    answers[current] = index;

    const correct = index === q.answer;

    if (correct) {

        pointsEarned += CONFIG.correctPoints;

        playTone(850);

    } else {

        pointsEarned += CONFIG.wrongPoints;

        playTone(300);

    }

    renderQuestion();

    if (mode === "practice") {

        const options =
            language === "hi"
                ? q.hiOptions
                : q.enOptions;

        $("feedback").textContent =
            (
                correct
                    ? "✓ सही जवाब! "
                    : "✗ गलत जवाब। सही उत्तर: " +
                      options[q.answer] + ". "
            ) + q.why;

    }

}

/* =========================
   16. ACCURATE TIMER
========================= */

let timerDeadline = 0;

function startTimer() {

    clearInterval(timerInterval);

    seconds = CONFIG.timePerQuestion;

    timerDeadline =
        Date.now() + CONFIG.timePerQuestion * 1000;

    $("timer").textContent = seconds;

    timerInterval = setInterval(() => {

        if (quizFinished) {
            clearInterval(timerInterval);
            return;
        }

        const remaining =
            Math.max(0, timerDeadline - Date.now());

        seconds = Math.ceil(remaining / 1000);

        $("timer").textContent = seconds;

        $("timer").style.color =
            seconds <= 10 ? "#ff526f" : "#ff9db4";

        if (remaining <= 0) {

            clearInterval(timerInterval);

            moveToNextQuestion();

        }

    }, 100);

}

/* =========================
   17. NEXT QUESTION
========================= */

function moveToNextQuestion() {

    if (quizFinished) return;

    if (current < quiz.length - 1) {

        current++;

        renderQuestion();

        startTimer();

    } else {

        finishQuiz();

    }

}

/* =========================
   18. PREVIOUS QUESTION
========================= */

function moveToPreviousQuestion() {

    if (current > 0 && !quizFinished) {

        current--;

        renderQuestion();

        startTimer();

    }

}

/* =========================
   19. FINISH QUIZ
========================= */

function finishQuiz() {

    if (quizFinished) return;

    quizFinished = true;

    clearInterval(timerInterval);

    const correct = quiz.filter(
        (q, i) => answers[i] === q.answer
    ).length;

    const wrong = quiz.filter(
        (q, i) =>
            answers[i] !== null &&
            answers[i] !== q.answer
    ).length;

    const skipped =
        quiz.length - correct - wrong;

    const accuracy =
        Math.round(correct / quiz.length * 100);

    savePoints();

    $("earnedPoints").textContent =
        (pointsEarned >= 0 ? "+" : "") +
        pointsEarned;

    $("correct").textContent = correct;

    $("wrong").textContent = wrong;

    $("skipped").textContent = skipped;

    $("accuracy").textContent =
        accuracy + "%";

    if (accuracy >= 80) {

        $("motivation").textContent =
            "🌟 शानदार! आपकी तैयारी बहुत अच्छी है।";

    } else if (accuracy >= 50) {

        $("motivation").textContent =
            "👏 अच्छा प्रयास! अभ्यास जारी रखें।";

    } else {

        $("motivation").textContent =
            "💪 हार मत मानिए। मेहनत करते रहें!";

    }

    createReview();

    showPage("resultPage");

    playTone(900);

}

/* =========================
   20. ANSWER REVIEW
========================= */

function createReview() {

    $("review").innerHTML = "";

    quiz.forEach((q, i) => {

        const options =
            language === "hi"
                ? q.hiOptions
                : q.enOptions;

        const question =
            language === "hi"
                ? q.hi
                : q.en;

        const selected = answers[i];

        const item = document.createElement("div");

        item.className = "review-item";

        const title = document.createElement("b");

        title.textContent =
            `${i + 1}. ${question}`;

        const yourAnswer = document.createElement("p");

        yourAnswer.textContent =
            selected === null
                ? "आपने यह प्रश्न छोड़ दिया।"
                : "आपका उत्तर: " + options[selected];

        const correctAnswer = document.createElement("p");

        correctAnswer.textContent =
            "सही उत्तर: " + options[q.answer];

        const explanation = document.createElement("p");

        explanation.textContent =
            "समझें: " + q.why;

        item.append(
            title,
            yourAnswer,
            correctAnswer,
            explanation
        );

        $("review").appendChild(item);

    });

    $("review").hidden = true;

}

/* =========================
   21. BUTTON EVENTS
========================= */

function initializeButtons() {

    $("backHome").addEventListener("click", () => {
        showPage("homePage");
    });

    $("startButton").addEventListener("click", startQuiz);

    $("nextButton").addEventListener("click", moveToNextQuestion);

    $("previousButton").addEventListener("click", moveToPreviousQuestion);

    $("submitButton").addEventListener("click", () => {

        if (confirm("क्या आप अपना टेस्ट जमा करना चाहते हैं?")) {
            finishQuiz();
        }

    });

    $("exitButton").addEventListener("click", () => {

        if (confirm("क्या आप टेस्ट से बाहर जाना चाहते हैं?")) {

            clearInterval(timerInterval);

            quizFinished = true;

            showPage("setupPage");

        }

    });

    $("reviewButton").addEventListener("click", () => {

        $("review").hidden = !$("review").hidden;

        $("reviewButton").textContent =
            $("review").hidden
                ? "उत्तर देखें"
                : "उत्तर छिपाएँ";

    });

    $("againButton").addEventListener("click", () => {
        showPage("setupPage");
    });

    $("homeButton").addEventListener("click", () => {
        showPage("homePage");
    });

    $("soundButton").addEventListener("click", () => {

        soundOn = !soundOn;

        $("soundButton").textContent =
            soundOn ? "♫ Sound On" : "♫ Sound Off";

        if (soundOn) playTone(700);

    });

    $("counts").addEventListener("click", e => {

        const button = e.target.closest("[data-count]");

        if (!button) return;

        count =
            button.dataset.count === "all"
                ? "all"
                : Number(button.dataset.count);

        document.querySelectorAll("#counts button").forEach(b => {
            b.classList.remove("selected");
        });

        button.classList.add("selected");

    });

    $("languages").addEventListener("click", e => {

        const button = e.target.closest("[data-lang]");

        if (!button) return;

        language = button.dataset.lang;

        document.querySelectorAll("#languages button").forEach(b => {
            b.classList.remove("selected");
        });

        button.classList.add("selected");

    });

    document.querySelectorAll(".mode").forEach(button => {

        button.addEventListener("click", () => {

            mode = button.dataset.mode;

            document.querySelectorAll(".mode").forEach(b => {
                b.classList.remove("selected");
            });

            button.classList.add("selected");

        });

    });

}

/* =========================
   22. INTRO SCREEN
========================= */

function initializeIntro() {

    window.addEventListener("load", () => {

        setTimeout(() => {

            const intro = $("intro");

            if (intro) {
                intro.classList.add("hide");
            }

        }, 2800);

    });

}

/* =========================
   23. APP START
========================= */

function initializeApp() {

    initializeExamCards();

    initializeButtons();

    initializeIntro();

    updateTotalPoints();

    console.log("UDAAN EXAM PREP Ready!");

    console.log(
        "Question Bank Loaded:",
        getTotalQuestionCount()
    );

}

// Startup is intentionally deferred until the complete question bank is loaded.

/* =====================================================
   END OF QUIZ ENGINE
===================================================== */


/* =========================================
   SSC - GENERAL KNOWLEDGE
   50 IMPORTANT EXAM PRACTICE QUESTIONS
========================================= */

addQuestions("SSC", "General Knowledge", [

{
hi:"भारत की राजधानी क्या है?",
en:"What is the capital of India?",
hiOptions:["मुंबई","नई दिल्ली","कोलकाता","चेन्नई"],
enOptions:["Mumbai","New Delhi","Kolkata","Chennai"],
answer:1,
why:"नई दिल्ली भारत की राजधानी है।"
},

{
hi:"भारत का राष्ट्रीय पशु कौन है?",
en:"What is the national animal of India?",
hiOptions:["शेर","हाथी","बाघ","तेंदुआ"],
enOptions:["Lion","Elephant","Tiger","Leopard"],
answer:2,
why:"बाघ भारत का राष्ट्रीय पशु है।"
},

{
hi:"भारत का राष्ट्रीय पक्षी कौन है?",
en:"What is the national bird of India?",
hiOptions:["तोता","मोर","कबूतर","हंस"],
enOptions:["Parrot","Peacock","Pigeon","Swan"],
answer:1,
why:"मोर भारत का राष्ट्रीय पक्षी है।"
},

{
hi:"भारत का राष्ट्रीय फूल कौन सा है?",
en:"What is the national flower of India?",
hiOptions:["गुलाब","कमल","सूरजमुखी","गेंदा"],
enOptions:["Rose","Lotus","Sunflower","Marigold"],
answer:1,
why:"कमल भारत का राष्ट्रीय फूल है।"
},

{
hi:"भारत का राष्ट्रीय गान किसने लिखा?",
en:"Who wrote the national anthem of India?",
hiOptions:["बंकिमचंद्र चट्टोपाध्याय","रवींद्रनाथ टैगोर","प्रेमचंद","सरोजिनी नायडू"],
enOptions:["Bankim Chandra","Rabindranath Tagore","Premchand","Sarojini Naidu"],
answer:1,
why:"जन गण मन की रचना रवींद्रनाथ टैगोर ने की थी।"
},

{
hi:"भारत का राष्ट्रीय गीत कौन सा है?",
en:"What is the national song of India?",
hiOptions:["जन गण मन","वंदे मातरम्","सारे जहाँ से अच्छा","ऐ मेरे वतन के लोगों"],
enOptions:["Jana Gana Mana","Vande Mataram","Sare Jahan Se Achha","Ae Mere Watan"],
answer:1,
why:"वंदे मातरम् भारत का राष्ट्रीय गीत है।"
},

{
hi:"भारत का राष्ट्रीय गीत किसने लिखा?",
en:"Who wrote Vande Mataram?",
hiOptions:["रवींद्रनाथ टैगोर","बंकिमचंद्र चट्टोपाध्याय","महात्मा गांधी","सुभाष चंद्र बोस"],
enOptions:["Rabindranath Tagore","Bankim Chandra Chatterjee","Mahatma Gandhi","Subhas Chandra Bose"],
answer:1,
why:"वंदे मातरम् बंकिमचंद्र चट्टोपाध्याय ने लिखा था।"
},

{
hi:"भारत कब स्वतंत्र हुआ?",
en:"When did India become independent?",
hiOptions:["26 जनवरी 1950","15 अगस्त 1947","2 अक्टूबर 1947","15 अगस्त 1950"],
enOptions:["26 January 1950","15 August 1947","2 October 1947","15 August 1950"],
answer:1,
why:"भारत 15 अगस्त 1947 को स्वतंत्र हुआ।"
},

{
hi:"भारत का संविधान कब लागू हुआ?",
en:"When did the Constitution of India come into effect?",
hiOptions:["15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950","2 अक्टूबर 1950"],
enOptions:["15 August 1947","26 November 1949","26 January 1950","2 October 1950"],
answer:2,
why:"संविधान 26 जनवरी 1950 को लागू हुआ।"
},

{
hi:"भारत के प्रथम राष्ट्रपति कौन थे?",
en:"Who was the first President of India?",
hiOptions:["डॉ. एस. राधाकृष्णन","डॉ. राजेंद्र प्रसाद","जवाहरलाल नेहरू","डॉ. जाकिर हुसैन"],
enOptions:["Dr. S. Radhakrishnan","Dr. Rajendra Prasad","Jawaharlal Nehru","Dr. Zakir Husain"],
answer:1,
why:"डॉ. राजेंद्र प्रसाद भारत के प्रथम राष्ट्रपति थे।"
},

{
hi:"भारत के प्रथम प्रधानमंत्री कौन थे?",
en:"Who was the first Prime Minister of India?",
hiOptions:["सरदार पटेल","जवाहरलाल नेहरू","लाल बहादुर शास्त्री","राजेंद्र प्रसाद"],
enOptions:["Sardar Patel","Jawaharlal Nehru","Lal Bahadur Shastri","Rajendra Prasad"],
answer:1,
why:"जवाहरलाल नेहरू स्वतंत्र भारत के प्रथम प्रधानमंत्री थे।"
},

{
hi:"भारत की संसद के कितने सदन हैं?",
en:"How many Houses does the Indian Parliament have?",
hiOptions:["एक","दो","तीन","चार"],
enOptions:["One","Two","Three","Four"],
answer:1,
why:"भारतीय संसद में राष्ट्रपति और दो सदन होते हैं: लोकसभा तथा राज्यसभा।"
},

{
hi:"लोकसभा का सामान्य कार्यकाल कितना होता है?",
en:"What is the normal term of the Lok Sabha?",
hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","7 वर्ष"],
enOptions:["4 years","5 years","6 years","7 years"],
answer:1,
why:"लोकसभा का सामान्य कार्यकाल पाँच वर्ष है।"
},

{
hi:"भारत में मतदान की न्यूनतम आयु कितनी है?",
en:"What is the minimum voting age in India?",
hiOptions:["16 वर्ष","18 वर्ष","21 वर्ष","25 वर्ष"],
enOptions:["16 years","18 years","21 years","25 years"],
answer:1,
why:"भारत में मतदान की न्यूनतम आयु 18 वर्ष है।"
},

{
hi:"भारत का सर्वोच्च न्यायालय कहाँ स्थित है?",
en:"Where is the Supreme Court of India located?",
hiOptions:["मुंबई","नई दिल्ली","प्रयागराज","चेन्नई"],
enOptions:["Mumbai","New Delhi","Prayagraj","Chennai"],
answer:1,
why:"भारत का सर्वोच्च न्यायालय नई दिल्ली में स्थित है।"
},

{
hi:"क्षेत्रफल की दृष्टि से भारत का सबसे बड़ा राज्य कौन सा है?",
en:"Which is the largest Indian state by area?",
hiOptions:["उत्तर प्रदेश","मध्य प्रदेश","राजस्थान","महाराष्ट्र"],
enOptions:["Uttar Pradesh","Madhya Pradesh","Rajasthan","Maharashtra"],
answer:2,
why:"राजस्थान क्षेत्रफल के अनुसार भारत का सबसे बड़ा राज्य है।"
},

{
hi:"क्षेत्रफल की दृष्टि से भारत का सबसे छोटा राज्य कौन सा है?",
en:"Which is the smallest Indian state by area?",
hiOptions:["सिक्किम","गोवा","त्रिपुरा","मणिपुर"],
enOptions:["Sikkim","Goa","Tripura","Manipur"],
answer:1,
why:"गोवा क्षेत्रफल के अनुसार भारत का सबसे छोटा राज्य है।"
},

{
hi:"भारत की सबसे लंबी नदी कौन सी है?",
en:"Which is the longest river flowing within India?",
hiOptions:["यमुना","गोदावरी","गंगा","नर्मदा"],
enOptions:["Yamuna","Godavari","Ganga","Narmada"],
answer:2,
why:"भारत में बहने वाली सबसे लंबी नदी गंगा है।"
},

{
hi:"भारत का सबसे ऊँचा पर्वत शिखर कौन सा है?",
en:"Which is the highest mountain peak in India?",
hiOptions:["नंदा देवी","कंचनजंघा","अनामुडी","गुरु शिखर"],
enOptions:["Nanda Devi","Kangchenjunga","Anamudi","Guru Shikhar"],
answer:1,
why:"कंचनजंघा भारत का सर्वोच्च पर्वत शिखर है।"
},

{
hi:"भारत का सबसे बड़ा मरुस्थल कौन सा है?",
en:"Which is the largest desert in India?",
hiOptions:["सहारा","थार","गोबी","कालाहारी"],
enOptions:["Sahara","Thar","Gobi","Kalahari"],
answer:1,
why:"थार मरुस्थल मुख्य रूप से राजस्थान में स्थित है।"
},

{
hi:"भारत में हरित क्रांति का जनक किसे कहा जाता है?",
en:"Who is known as the father of the Green Revolution in India?",
hiOptions:["एम. एस. स्वामीनाथन","नॉर्मन बोरलॉग","वर्गीज कुरियन","होमी भाभा"],
enOptions:["M. S. Swaminathan","Norman Borlaug","Verghese Kurien","Homi Bhabha"],
answer:0,
why:"भारत में हरित क्रांति का श्रेय एम. एस. स्वामीनाथन को दिया जाता है।"
},

{
hi:"श्वेत क्रांति का संबंध किससे है?",
en:"The White Revolution is related to which sector?",
hiOptions:["गेहूँ उत्पादन","दूध उत्पादन","मछली उत्पादन","तेल उत्पादन"],
enOptions:["Wheat production","Milk production","Fish production","Oil production"],
answer:1,
why:"श्वेत क्रांति भारत में दूध उत्पादन बढ़ाने से संबंधित है।"
},

{
hi:"भारत में श्वेत क्रांति के जनक कौन हैं?",
en:"Who is known as the father of the White Revolution in India?",
hiOptions:["एम. एस. स्वामीनाथन","वर्गीज कुरियन","होमी भाभा","विक्रम साराभाई"],
enOptions:["M. S. Swaminathan","Verghese Kurien","Homi Bhabha","Vikram Sarabhai"],
answer:1,
why:"डॉ. वर्गीज कुरियन को भारत में श्वेत क्रांति का जनक कहा जाता है।"
},

{
hi:"भारतीय रिजर्व बैंक की स्थापना कब हुई?",
en:"When was the Reserve Bank of India established?",
hiOptions:["1930","1935","1947","1950"],
enOptions:["1930","1935","1947","1950"],
answer:1,
why:"भारतीय रिजर्व बैंक की स्थापना 1 अप्रैल 1935 को हुई।"
},

{
hi:"भारतीय रिजर्व बैंक का मुख्यालय कहाँ है?",
en:"Where is the headquarters of the RBI?",
hiOptions:["नई दिल्ली","मुंबई","कोलकाता","चेन्नई"],
enOptions:["New Delhi","Mumbai","Kolkata","Chennai"],
answer:1,
why:"RBI का केंद्रीय कार्यालय मुंबई में है।"
},

{
hi:"भारत में एक रुपये का नोट कौन जारी करता है?",
en:"Who issues the one-rupee note in India?",
hiOptions:["RBI","वित्त मंत्रालय","SBI","SEBI"],
enOptions:["RBI","Ministry of Finance","SBI","SEBI"],
answer:1,
why:"एक रुपये का नोट भारत सरकार के वित्त मंत्रालय द्वारा जारी किया जाता है।"
},

{
hi:"पंचायती राज व्यवस्था को संवैधानिक दर्जा किस संशोधन से मिला?",
en:"Which amendment gave constitutional status to Panchayati Raj?",
hiOptions:["42वाँ","44वाँ","73वाँ","74वाँ"],
enOptions:["42nd","44th","73rd","74th"],
answer:2,
why:"73वें संविधान संशोधन अधिनियम, 1992 ने पंचायती राज संस्थाओं को संवैधानिक दर्जा दिया।"
},

{
hi:"नगरपालिकाओं से संबंधित संविधान संशोधन कौन सा है?",
en:"Which constitutional amendment relates to municipalities?",
hiOptions:["72वाँ","73वाँ","74वाँ","75वाँ"],
enOptions:["72nd","73rd","74th","75th"],
answer:2,
why:"74वाँ संविधान संशोधन नगरपालिकाओं से संबंधित है।"
},

{
hi:"भारत का राष्ट्रीय कैलेंडर किस संवत पर आधारित है?",
en:"The Indian national calendar is based on which era?",
hiOptions:["विक्रम संवत","शक संवत","हिजरी संवत","गुप्त संवत"],
enOptions:["Vikram Era","Saka Era","Hijri Era","Gupta Era"],
answer:1,
why:"भारत का राष्ट्रीय कैलेंडर शक संवत पर आधारित है।"
},

{
hi:"भारत में पहली यात्री रेलगाड़ी कब चली?",
en:"When did the first passenger train run in India?",
hiOptions:["1853","1869","1885","1901"],
enOptions:["1853","1869","1885","1901"],
answer:0,
why:"पहली यात्री रेलगाड़ी 16 अप्रैल 1853 को मुंबई से ठाणे के बीच चली।"
},

{
hi:"भारत की पहली यात्री रेलगाड़ी किन दो स्थानों के बीच चली?",
en:"Between which two places did India's first passenger train run?",
hiOptions:["दिल्ली-आगरा","मुंबई-ठाणे","कोलकाता-हावड़ा","चेन्नई-बेंगलुरु"],
enOptions:["Delhi-Agra","Mumbai-Thane","Kolkata-Howrah","Chennai-Bengaluru"],
answer:1,
why:"पहली यात्री ट्रेन मुंबई के बोरीबंदर से ठाणे तक चली थी।"
},

{
hi:"भारतीय अंतरिक्ष अनुसंधान संगठन का संक्षिप्त नाम क्या है?",
en:"What is the abbreviation of the Indian Space Research Organisation?",
hiOptions:["DRDO","ISRO","NASA","BARC"],
enOptions:["DRDO","ISRO","NASA","BARC"],
answer:1,
why:"ISRO का पूरा नाम Indian Space Research Organisation है।"
},

{
hi:"ISRO की स्थापना किस वर्ष हुई?",
en:"In which year was ISRO established?",
hiOptions:["1958","1962","1969","1975"],
enOptions:["1958","1962","1969","1975"],
answer:2,
why:"ISRO की स्थापना 15 अगस्त 1969 को हुई थी।"
},

{
hi:"भारत के अंतरिक्ष कार्यक्रम के जनक किसे कहा जाता है?",
en:"Who is known as the father of the Indian space programme?",
hiOptions:["होमी भाभा","विक्रम साराभाई","ए. पी. जे. अब्दुल कलाम","सतीश धवन"],
enOptions:["Homi Bhabha","Vikram Sarabhai","A. P. J. Abdul Kalam","Satish Dhawan"],
answer:1,
why:"डॉ. विक्रम साराभाई को भारतीय अंतरिक्ष कार्यक्रम का जनक कहा जाता है।"
},

{
hi:"भारत का पहला उपग्रह कौन सा था?",
en:"What was India's first satellite?",
hiOptions:["रोहिणी","भास्कर","आर्यभट्ट","इनसैट-1A"],
enOptions:["Rohini","Bhaskara","Aryabhata","INSAT-1A"],
answer:2,
why:"आर्यभट्ट भारत का पहला उपग्रह था, जिसे 1975 में प्रक्षेपित किया गया।"
},

{
hi:"चंद्रयान-3 ने चंद्रमा पर सफल लैंडिंग कब की?",
en:"When did Chandrayaan-3 successfully land on the Moon?",
hiOptions:["14 जुलाई 2023","23 अगस्त 2023","15 अगस्त 2022","2 सितंबर 2023"],
enOptions:["14 July 2023","23 August 2023","15 August 2022","2 September 2023"],
answer:1,
why:"चंद्रयान-3 ने 23 अगस्त 2023 को चंद्रमा पर सफल सॉफ्ट लैंडिंग की।"
},

{
hi:"भारत का पहला परमाणु परीक्षण किस वर्ष हुआ?",
en:"In which year did India conduct its first nuclear test?",
hiOptions:["1969","1974","1984","1998"],
enOptions:["1969","1974","1984","1998"],
answer:1,
why:"भारत ने 18 मई 1974 को पोखरण में पहला परमाणु परीक्षण किया।"
},

{
hi:"भारत में परमाणु ऊर्जा कार्यक्रम के जनक किसे कहा जाता है?",
en:"Who is known as the father of India's nuclear programme?",
hiOptions:["विक्रम साराभाई","होमी जे. भाभा","ए. पी. जे. अब्दुल कलाम","सी. वी. रमन"],
enOptions:["Vikram Sarabhai","Homi J. Bhabha","A. P. J. Abdul Kalam","C. V. Raman"],
answer:1,
why:"डॉ. होमी जे. भाभा को भारत के परमाणु कार्यक्रम का जनक कहा जाता है।"
},

{
hi:"नोबेल पुरस्कार प्राप्त करने वाले पहले भारतीय कौन थे?",
en:"Who was the first Indian to receive a Nobel Prize?",
hiOptions:["सी. वी. रमन","रवींद्रनाथ टैगोर","मदर टेरेसा","अमर्त्य सेन"],
enOptions:["C. V. Raman","Rabindranath Tagore","Mother Teresa","Amartya Sen"],
answer:1,
why:"रवींद्रनाथ टैगोर को 1913 में साहित्य का नोबेल पुरस्कार मिला।"
},

{
hi:"भारत रत्न भारत का किस प्रकार का सम्मान है?",
en:"What type of honour is the Bharat Ratna?",
hiOptions:["सैन्य सम्मान","सर्वोच्च नागरिक सम्मान","खेल सम्मान","साहित्य सम्मान"],
enOptions:["Military honour","Highest civilian award","Sports award","Literary award"],
answer:1,
why:"भारत रत्न भारत का सर्वोच्च नागरिक सम्मान है।"
},

{
hi:"भारत रत्न की शुरुआत किस वर्ष हुई?",
en:"In which year was the Bharat Ratna instituted?",
hiOptions:["1947","1950","1954","1962"],
enOptions:["1947","1950","1954","1962"],
answer:2,
why:"भारत रत्न पुरस्कार की शुरुआत 1954 में हुई।"
},

{
hi:"ओलंपिक के प्रतीक में कितने छल्ले होते हैं?",
en:"How many rings are there in the Olympic symbol?",
hiOptions:["चार","पाँच","छह","सात"],
enOptions:["Four","Five","Six","Seven"],
answer:1,
why:"ओलंपिक प्रतीक में पाँच परस्पर जुड़े छल्ले होते हैं।"
},

{
hi:"हॉकी की एक टीम में मैदान पर कितने खिलाड़ी होते हैं?",
en:"How many players are on the field in one hockey team?",
hiOptions:["9","10","11","12"],
enOptions:["9","10","11","12"],
answer:2,
why:"फील्ड हॉकी की एक टीम में मैदान पर 11 खिलाड़ी होते हैं।"
},

{
hi:"क्रिकेट के एक ओवर में कितनी वैध गेंदें होती हैं?",
en:"How many legal deliveries are there in one cricket over?",
hiOptions:["5","6","7","8"],
enOptions:["5","6","7","8"],
answer:1,
why:"एक सामान्य ओवर में छह वैध गेंदें होती हैं।"
},

{
hi:"भारत का राष्ट्रीय जलीय जीव कौन है?",
en:"What is India's national aquatic animal?",
hiOptions:["नीली व्हेल","गंगा नदी डॉल्फिन","मगरमच्छ","समुद्री कछुआ"],
enOptions:["Blue whale","Ganges river dolphin","Crocodile","Sea turtle"],
answer:1,
why:"गंगा नदी डॉल्फिन भारत का राष्ट्रीय जलीय जीव है।"
},

{
hi:"विश्व पर्यावरण दिवस कब मनाया जाता है?",
en:"When is World Environment Day observed?",
hiOptions:["5 जून","22 अप्रैल","16 सितंबर","1 दिसंबर"],
enOptions:["5 June","22 April","16 September","1 December"],
answer:0,
why:"विश्व पर्यावरण दिवस हर वर्ष 5 जून को मनाया जाता है।"
},

{
hi:"अंतरराष्ट्रीय योग दिवस कब मनाया जाता है?",
en:"When is International Yoga Day celebrated?",
hiOptions:["5 जून","21 जून","11 जुलाई","2 अक्टूबर"],
enOptions:["5 June","21 June","11 July","2 October"],
answer:1,
why:"अंतरराष्ट्रीय योग दिवस 21 जून को मनाया जाता है।"
},

{
hi:"विश्व स्वास्थ्य दिवस कब मनाया जाता है?",
en:"When is World Health Day observed?",
hiOptions:["7 अप्रैल","1 मई","10 दिसंबर","24 अक्टूबर"],
enOptions:["7 April","1 May","10 December","24 October"],
answer:0,
why:"विश्व स्वास्थ्य दिवस हर वर्ष 7 अप्रैल को मनाया जाता है।"
},

{
hi:"संयुक्त राष्ट्र संघ की स्थापना कब हुई?",
en:"When was the United Nations established?",
hiOptions:["1919","1945","1947","1950"],
enOptions:["1919","1945","1947","1950"],
answer:1,
why:"संयुक्त राष्ट्र संघ की स्थापना 24 अक्टूबर 1945 को हुई।"
},

{
hi:"संयुक्त राष्ट्र संघ का मुख्यालय कहाँ है?",
en:"Where is the headquarters of the United Nations?",
hiOptions:["लंदन","पेरिस","न्यूयॉर्क","जिनेवा"],
enOptions:["London","Paris","New York","Geneva"],
answer:2,
why:"संयुक्त राष्ट्र संघ का मुख्यालय न्यूयॉर्क में है।"
},

{
hi:"विश्व बैंक का मुख्यालय कहाँ है?",
en:"Where is the headquarters of the World Bank?",
hiOptions:["लंदन","वाशिंगटन डी.सी.","पेरिस","रोम"],
enOptions:["London","Washington, D.C.","Paris","Rome"],
answer:1,
why:"विश्व बैंक का मुख्यालय वाशिंगटन डी.सी. में है।"
},

{
hi:"WHO का पूरा नाम क्या है?",
en:"What is the full form of WHO?",
hiOptions:["World Health Organization","World Human Office","World Heritage Organization","World Housing Organization"],
enOptions:["World Health Organization","World Human Office","World Heritage Organization","World Housing Organization"],
answer:0,
why:"WHO का पूरा नाम World Health Organization है।"
},

{
hi:"सार्क (SAARC) का मुख्यालय कहाँ है?",
en:"Where is the SAARC Secretariat located?",
hiOptions:["नई दिल्ली","ढाका","काठमांडू","कोलंबो"],
enOptions:["New Delhi","Dhaka","Kathmandu","Colombo"],
answer:2,
why:"सार्क सचिवालय काठमांडू, नेपाल में स्थित है।"
},

{
hi:"भारत का राष्ट्रीय वृक्ष कौन सा है?",
en:"What is the national tree of India?",
hiOptions:["नीम","बरगद","पीपल","आम"],
enOptions:["Neem","Banyan","Peepal","Mango"],
answer:1,
why:"बरगद भारत का राष्ट्रीय वृक्ष है।"
},

{
hi:"भारत का राष्ट्रीय फल कौन सा है?",
en:"What is the national fruit of India?",
hiOptions:["सेब","केला","आम","अमरूद"],
enOptions:["Apple","Banana","Mango","Guava"],
answer:2,
why:"आम भारत का राष्ट्रीय फल है।"
}

]);

console.log(
    "SSC General Knowledge Questions:",
    getQuestionCount("SSC", "General Knowledge")
);

addQuestions("Railway", "General Knowledge", [
  {
    hi:"भारत में पहली यात्री ट्रेन कब चली थी?",
    en:"When did the first passenger train run in India?",
    hiOptions:["1853","1857","1861","1885"],
    enOptions:["1853","1857","1861","1885"],
    answer:0,
    why:"भारत की पहली यात्री ट्रेन 16 अप्रैल 1853 को चली थी।"
  },
  {
    hi:"भारत की पहली यात्री ट्रेन किन दो स्थानों के बीच चली थी?",
    en:"Between which two places did India's first passenger train run?",
    hiOptions:["दिल्ली-आगरा","मुंबई-ठाणे","हावड़ा-पटना","चेन्नई-बेंगलुरु"],
    enOptions:["Delhi-Agra","Mumbai-Thane","Howrah-Patna","Chennai-Bengaluru"],
    answer:1,
    why:"पहली ट्रेन मुंबई के बोरी बंदर से ठाणे तक चली थी।"
  },
  {
    hi:"भारतीय रेलवे का मुख्यालय कहाँ है?",
    en:"Where is the headquarters of Indian Railways?",
    hiOptions:["मुंबई","कोलकाता","नई दिल्ली","चेन्नई"],
    enOptions:["Mumbai","Kolkata","New Delhi","Chennai"],
    answer:2,
    why:"भारतीय रेलवे का मुख्यालय नई दिल्ली में है।"
  },
  {
    hi:"भारत में रेलवे का राष्ट्रीयकरण कब हुआ?",
    en:"When was Indian Railways nationalized?",
    hiOptions:["1947","1950","1951","1955"],
    enOptions:["1947","1950","1951","1955"],
    answer:2,
    why:"भारतीय रेलवे का राष्ट्रीयकरण 1951 में हुआ।"
  },
  {
    hi:"भारत की पहली मेट्रो रेल किस शहर में शुरू हुई?",
    en:"In which city did India's first metro rail start?",
    hiOptions:["दिल्ली","मुंबई","कोलकाता","चेन्नई"],
    enOptions:["Delhi","Mumbai","Kolkata","Chennai"],
    answer:2,
    why:"भारत की पहली मेट्रो सेवा 1984 में कोलकाता में शुरू हुई।"
  },
  {
    hi:"भारत में सबसे लंबा रेलवे प्लेटफॉर्म किस स्टेशन पर है?",
    en:"Which station has the longest railway platform in India?",
    hiOptions:["गोरखपुर","हुबली","नई दिल्ली","खड़गपुर"],
    enOptions:["Gorakhpur","Hubballi","New Delhi","Kharagpur"],
    answer:1,
    why:"हुबली रेलवे स्टेशन का प्लेटफॉर्म भारत का सबसे लंबा प्लेटफॉर्म है।"
  },
  {
    hi:"रेलवे बोर्ड की स्थापना किस वर्ष हुई?",
    en:"In which year was the Railway Board established?",
    hiOptions:["1901","1905","1911","1925"],
    enOptions:["1901","1905","1911","1925"],
    answer:1,
    why:"रेलवे बोर्ड की स्थापना 1905 में हुई थी।"
  },
  {
    hi:"भारत की पहली विद्युत ट्रेन कब चली?",
    en:"When did India's first electric train run?",
    hiOptions:["1925","1930","1947","1951"],
    enOptions:["1925","1930","1947","1951"],
    answer:0,
    why:"भारत की पहली इलेक्ट्रिक ट्रेन 1925 में चली थी।"
  },
  {
    hi:"भारत में पहली इलेक्ट्रिक ट्रेन किन स्थानों के बीच चली?",
    en:"Between which places did India's first electric train run?",
    hiOptions:["मुंबई VT-कुर्ला","दिल्ली-आगरा","हावड़ा-बर्दवान","चेन्नई-अरक्कोनम"],
    enOptions:["Mumbai VT-Kurla","Delhi-Agra","Howrah-Bardhaman","Chennai-Arakkonam"],
    answer:0,
    why:"पहली इलेक्ट्रिक ट्रेन मुंबई VT और कुर्ला के बीच चली थी।"
  },
  {
    hi:"भारतीय रेलवे का सबसे बड़ा जोन कौन-सा है?",
    en:"Which is the largest zone of Indian Railways?",
    hiOptions:["उत्तर रेलवे","मध्य रेलवे","पूर्व रेलवे","दक्षिण रेलवे"],
    enOptions:["Northern Railway","Central Railway","Eastern Railway","Southern Railway"],
    answer:0,
    why:"मार्ग की लंबाई के आधार पर उत्तर रेलवे सबसे बड़े जोनों में शामिल है।"
  },
  {
    hi:"भारत का संविधान कब लागू हुआ?",
    en:"When did the Constitution of India come into force?",
    hiOptions:["15 अगस्त 1947","26 जनवरी 1950","26 नवंबर 1949","2 अक्टूबर 1950"],
    enOptions:["15 August 1947","26 January 1950","26 November 1949","2 October 1950"],
    answer:1,
    why:"भारतीय संविधान 26 जनवरी 1950 को लागू हुआ।"
  },
  {
    hi:"भारत के प्रथम राष्ट्रपति कौन थे?",
    en:"Who was the first President of India?",
    hiOptions:["डॉ. राजेंद्र प्रसाद","डॉ. राधाकृष्णन","जवाहरलाल नेहरू","सरदार पटेल"],
    enOptions:["Dr. Rajendra Prasad","Dr. Radhakrishnan","Jawaharlal Nehru","Sardar Patel"],
    answer:0,
    why:"डॉ. राजेंद्र प्रसाद भारत के पहले राष्ट्रपति थे।"
  },
  {
    hi:"भारत के प्रथम प्रधानमंत्री कौन थे?",
    en:"Who was the first Prime Minister of India?",
    hiOptions:["लाल बहादुर शास्त्री","जवाहरलाल नेहरू","सरदार पटेल","राजेंद्र प्रसाद"],
    enOptions:["Lal Bahadur Shastri","Jawaharlal Nehru","Sardar Patel","Rajendra Prasad"],
    answer:1,
    why:"जवाहरलाल नेहरू भारत के पहले प्रधानमंत्री थे।"
  },
  {
    hi:"भारत का राष्ट्रीय जलीय जीव कौन है?",
    en:"What is the national aquatic animal of India?",
    hiOptions:["मगरमच्छ","गंगा डॉल्फिन","कछुआ","शार्क"],
    enOptions:["Crocodile","Ganges River Dolphin","Turtle","Shark"],
    answer:1,
    why:"गंगा नदी डॉल्फिन भारत का राष्ट्रीय जलीय जीव है।"
  },
  {
    hi:"भारत का राष्ट्रीय वृक्ष कौन-सा है?",
    en:"What is the national tree of India?",
    hiOptions:["नीम","पीपल","बरगद","आम"],
    enOptions:["Neem","Peepal","Banyan","Mango"],
    answer:2,
    why:"बरगद भारत का राष्ट्रीय वृक्ष है।"
  },
  {
    hi:"भारत का राष्ट्रीय फल कौन-सा है?",
    en:"What is the national fruit of India?",
    hiOptions:["सेब","आम","केला","अमरूद"],
    enOptions:["Apple","Mango","Banana","Guava"],
    answer:1,
    why:"आम भारत का राष्ट्रीय फल है।"
  },
  {
    hi:"भारत का राष्ट्रीय गीत किसने लिखा?",
    en:"Who wrote India's national song?",
    hiOptions:["रवींद्रनाथ टैगोर","बंकिम चंद्र चट्टोपाध्याय","महात्मा गांधी","सरोजिनी नायडू"],
    enOptions:["Rabindranath Tagore","Bankim Chandra Chatterjee","Mahatma Gandhi","Sarojini Naidu"],
    answer:1,
    why:"वंदे मातरम् की रचना बंकिम चंद्र चट्टोपाध्याय ने की थी।"
  },
  {
    hi:"भारत का राष्ट्रीय गान किसने लिखा?",
    en:"Who wrote India's national anthem?",
    hiOptions:["बंकिम चंद्र","रवींद्रनाथ टैगोर","प्रेमचंद","सुभाष चंद्र बोस"],
    enOptions:["Bankim Chandra","Rabindranath Tagore","Premchand","Subhas Chandra Bose"],
    answer:1,
    why:"जन गण मन की रचना रवींद्रनाथ टैगोर ने की थी।"
  },
  {
    hi:"भारत छोड़ो आंदोलन किस वर्ष शुरू हुआ?",
    en:"In which year did the Quit India Movement begin?",
    hiOptions:["1930","1935","1942","1947"],
    enOptions:["1930","1935","1942","1947"],
    answer:2,
    why:"भारत छोड़ो आंदोलन 8 अगस्त 1942 को शुरू हुआ।"
  },
  {
    hi:"जलियांवाला बाग हत्याकांड कब हुआ?",
    en:"When did the Jallianwala Bagh massacre take place?",
    hiOptions:["1915","1917","1919","1921"],
    enOptions:["1915","1917","1919","1921"],
    answer:2,
    why:"जलियांवाला बाग हत्याकांड 13 अप्रैल 1919 को हुआ।"
  },
  {
    hi:"दांडी मार्च किस वर्ष हुआ?",
    en:"In which year did the Dandi March take place?",
    hiOptions:["1920","1925","1930","1942"],
    enOptions:["1920","1925","1930","1942"],
    answer:2,
    why:"महात्मा गांधी ने 1930 में नमक सत्याग्रह के लिए दांडी मार्च किया।"
  },
  {
    hi:"भारत का सबसे बड़ा राज्य क्षेत्रफल के आधार पर कौन-सा है?",
    en:"Which is the largest Indian state by area?",
    hiOptions:["उत्तर प्रदेश","मध्य प्रदेश","राजस्थान","महाराष्ट्र"],
    enOptions:["Uttar Pradesh","Madhya Pradesh","Rajasthan","Maharashtra"],
    answer:2,
    why:"क्षेत्रफल के आधार पर राजस्थान भारत का सबसे बड़ा राज्य है।"
  },
  {
    hi:"भारत का सबसे छोटा राज्य क्षेत्रफल के आधार पर कौन-सा है?",
    en:"Which is the smallest Indian state by area?",
    hiOptions:["गोवा","सिक्किम","त्रिपुरा","मणिपुर"],
    enOptions:["Goa","Sikkim","Tripura","Manipur"],
    answer:0,
    why:"गोवा क्षेत्रफल के आधार पर भारत का सबसे छोटा राज्य है।"
  },
  {
    hi:"भारत की सबसे लंबी नदी कौन-सी है?",
    en:"Which is the longest river in India?",
    hiOptions:["यमुना","गंगा","गोदावरी","नर्मदा"],
    enOptions:["Yamuna","Ganga","Godavari","Narmada"],
    answer:1,
    why:"भारत में बहने वाली प्रमुख नदियों में गंगा सबसे लंबी है।"
  },
  {
    hi:"भारत का सबसे ऊँचा बाँध कौन-सा है?",
    en:"Which is the highest dam in India?",
    hiOptions:["भाखड़ा नांगल","टिहरी बाँध","हीराकुंड","सरदार सरोवर"],
    enOptions:["Bhakra Nangal","Tehri Dam","Hirakud","Sardar Sarovar"],
    answer:1,
    why:"टिहरी बाँध भारत का सबसे ऊँचा बाँध है।"
  },
  {
    hi:"लोकसभा का सामान्य कार्यकाल कितने वर्ष का होता है?",
    en:"What is the normal term of the Lok Sabha?",
    hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","7 वर्ष"],
    enOptions:["4 years","5 years","6 years","7 years"],
    answer:1,
    why:"लोकसभा का सामान्य कार्यकाल पाँच वर्ष होता है।"
  },
  {
    hi:"भारत में मतदान करने की न्यूनतम आयु कितनी है?",
    en:"What is the minimum voting age in India?",
    hiOptions:["16 वर्ष","18 वर्ष","21 वर्ष","25 वर्ष"],
    enOptions:["16 years","18 years","21 years","25 years"],
    answer:1,
    why:"भारत में मतदान की न्यूनतम आयु 18 वर्ष है।"
  },
  {
    hi:"भारतीय संसद के कितने सदन हैं?",
    en:"How many Houses does the Indian Parliament have?",
    hiOptions:["एक","दो","तीन","चार"],
    enOptions:["One","Two","Three","Four"],
    answer:1,
    why:"भारतीय संसद के दो सदन लोकसभा और राज्यसभा हैं।"
  },
  {
    hi:"भारत का सर्वोच्च न्यायालय कहाँ स्थित है?",
    en:"Where is the Supreme Court of India located?",
    hiOptions:["मुंबई","नई दिल्ली","कोलकाता","चेन्नई"],
    enOptions:["Mumbai","New Delhi","Kolkata","Chennai"],
    answer:1,
    why:"भारत का सर्वोच्च न्यायालय नई दिल्ली में स्थित है।"
  },
  {
    hi:"भारतीय रिजर्व बैंक की स्थापना कब हुई?",
    en:"When was the Reserve Bank of India established?",
    hiOptions:["1930","1935","1947","1950"],
    enOptions:["1930","1935","1947","1950"],
    answer:1,
    why:"भारतीय रिजर्व बैंक की स्थापना 1 अप्रैल 1935 को हुई थी।"
  }
]);

console.log(
  "Railway Group D GK:",
  getQuestionCount("Railway", "General Knowledge")
);

addQuestions("JEE Main", "Physics", [
  {
    hi:"बल का SI मात्रक क्या है?",
    en:"What is the SI unit of force?",
    hiOptions:["जूल","न्यूटन","वाट","पास्कल"],
    enOptions:["Joule","Newton","Watt","Pascal"],
    answer:1,
    why:"बल का SI मात्रक न्यूटन (N) है।"
  },
  {
    hi:"न्यूटन का प्रथम नियम किससे संबंधित है?",
    en:"Newton's first law is related to:",
    hiOptions:["जड़त्व","ऊर्जा","संवेग","गुरुत्वाकर्षण"],
    enOptions:["Inertia","Energy","Momentum","Gravitation"],
    answer:0,
    why:"प्रथम नियम वस्तु के जड़त्व को बताता है।"
  },
  {
    hi:"कार्य का SI मात्रक क्या है?",
    en:"What is the SI unit of work?",
    hiOptions:["न्यूटन","जूल","वाट","मीटर"],
    enOptions:["Newton","Joule","Watt","Metre"],
    answer:1,
    why:"कार्य का SI मात्रक जूल (J) है।"
  },
  {
    hi:"शक्ति का SI मात्रक क्या है?",
    en:"What is the SI unit of power?",
    hiOptions:["जूल","वाट","न्यूटन","कूलॉम"],
    enOptions:["Joule","Watt","Newton","Coulomb"],
    answer:1,
    why:"शक्ति का SI मात्रक वाट (W) है।"
  },
  {
    hi:"गतिज ऊर्जा का सूत्र क्या है?",
    en:"What is the formula for kinetic energy?",
    hiOptions:["mv","1/2 mv²","mgh","F × d"],
    enOptions:["mv","1/2 mv²","mgh","F × d"],
    answer:1,
    why:"गतिज ऊर्जा = 1/2 mv² होती है।"
  },
  {
    hi:"स्थितिज ऊर्जा का गुरुत्वीय सूत्र क्या है?",
    en:"What is the formula for gravitational potential energy?",
    hiOptions:["mv²/2","mgh","F/a","Pt"],
    enOptions:["mv²/2","mgh","F/a","Pt"],
    answer:1,
    why:"पृथ्वी की सतह के पास स्थितिज ऊर्जा mgh होती है।"
  },
  {
    hi:"संवेग का SI मात्रक क्या है?",
    en:"What is the SI unit of momentum?",
    hiOptions:["kg m/s","kg m/s²","Joule","Watt"],
    enOptions:["kg m/s","kg m/s²","Joule","Watt"],
    answer:0,
    why:"संवेग = द्रव्यमान × वेग।"
  },
  {
    hi:"गुरुत्वीय त्वरण का औसत मान कितना है?",
    en:"What is the approximate value of acceleration due to gravity?",
    hiOptions:["4.9 m/s²","9.8 m/s²","12 m/s²","15 m/s²"],
    enOptions:["4.9 m/s²","9.8 m/s²","12 m/s²","15 m/s²"],
    answer:1,
    why:"पृथ्वी की सतह पर g का औसत मान लगभग 9.8 m/s² है।"
  },
  {
    hi:"वृत्तीय गति में अभिकेंद्रीय बल की दिशा कैसी होती है?",
    en:"In circular motion, the centripetal force acts:",
    hiOptions:["बाहर की ओर","केंद्र की ओर","ऊपर की ओर","स्पर्शरेखा की दिशा में"],
    enOptions:["Outward","Towards the centre","Upward","Tangentially"],
    answer:1,
    why:"अभिकेंद्रीय बल हमेशा वृत्त के केंद्र की ओर होता है।"
  },
  {
    hi:"न्यूटन का दूसरा नियम किस समीकरण से व्यक्त होता है?",
    en:"Newton's second law is expressed by which equation?",
    hiOptions:["F = ma","F = mv","P = mv²","W = mg"],
    enOptions:["F = ma","F = mv","P = mv²","W = mg"],
    answer:0,
    why:"बल = द्रव्यमान × त्वरण।"
  },
  {
    hi:"यदि किसी वस्तु का वेग दोगुना हो जाए, तो उसकी गतिज ऊर्जा कितनी हो जाएगी?",
    en:"If the velocity of an object doubles, what happens to its kinetic energy?",
    hiOptions:["दोगुनी","तीन गुनी","चार गुनी","आधी"],
    enOptions:["Doubled","Tripled","Four times","Halved"],
    answer:2,
    why:"गतिज ऊर्जा वेग के वर्ग के समानुपाती होती है।"
  },
  {
    hi:"आवेग किसके बराबर होता है?",
    en:"Impulse is equal to:",
    hiOptions:["बल × दूरी","संवेग में परिवर्तन","द्रव्यमान × दूरी","कार्य / समय"],
    enOptions:["Force × distance","Change in momentum","Mass × distance","Work / time"],
    answer:1,
    why:"आवेग = संवेग में परिवर्तन।"
  },
  {
    hi:"पृथ्वी के केंद्र पर गुरुत्वीय त्वरण कितना होता है?",
    en:"What is the acceleration due to gravity at Earth's centre?",
    hiOptions:["9.8 m/s²","4.9 m/s²","शून्य","अनंत"],
    enOptions:["9.8 m/s²","4.9 m/s²","Zero","Infinite"],
    answer:2,
    why:"पृथ्वी के केंद्र पर सभी दिशाओं के गुरुत्वीय प्रभाव का परिणामी शून्य होता है।"
  },
  {
    hi:"सरल आवर्त गति में त्वरण किसके समानुपाती होता है?",
    en:"In simple harmonic motion, acceleration is proportional to:",
    hiOptions:["विस्थापन के विपरीत दिशा में","वेग के समान दिशा में","समय","द्रव्यमान"],
    enOptions:["Displacement in the opposite direction","Velocity in the same direction","Time","Mass"],
    answer:0,
    why:"SHM में a = -ω²x होता है।"
  },
  {
    hi:"एक सेकंड में होने वाले दोलनों की संख्या क्या कहलाती है?",
    en:"The number of oscillations per second is called:",
    hiOptions:["आवर्तकाल","आवृत्ति","आयाम","तरंगदैर्ध्य"],
    enOptions:["Time period","Frequency","Amplitude","Wavelength"],
    answer:1,
    why:"आवृत्ति एक सेकंड में होने वाले दोलनों की संख्या है।"
  },
  {
    hi:"आवृत्ति का SI मात्रक क्या है?",
    en:"What is the SI unit of frequency?",
    hiOptions:["मीटर","सेकंड","हर्ट्ज","न्यूटन"],
    enOptions:["Metre","Second","Hertz","Newton"],
    answer:2,
    why:"आवृत्ति का SI मात्रक हर्ट्ज (Hz) है।"
  },
  {
    hi:"ध्वनि तरंग किस प्रकार की तरंग है?",
    en:"What type of wave is a sound wave in air?",
    hiOptions:["अनुप्रस्थ","अनुदैर्ध्य","विद्युत चुंबकीय","स्थिर"],
    enOptions:["Transverse","Longitudinal","Electromagnetic","Stationary"],
    answer:1,
    why:"वायु में ध्वनि तरंग अनुदैर्ध्य यांत्रिक तरंग होती है।"
  },
  {
    hi:"प्रकाश की निर्वात में चाल लगभग कितनी है?",
    en:"What is the approximate speed of light in vacuum?",
    hiOptions:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10⁵ m/s","3 × 10¹⁰ m/s"],
    enOptions:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10⁵ m/s","3 × 10¹⁰ m/s"],
    answer:1,
    why:"प्रकाश की चाल लगभग 3 × 10⁸ m/s है।"
  },
  {
    hi:"प्रकाश का अपवर्तन किस कारण होता है?",
    en:"Why does refraction of light occur?",
    hiOptions:["आवृत्ति बदलने से","माध्यम बदलने पर चाल बदलने से","द्रव्यमान बदलने से","ताप बदलने से"],
    enOptions:["Change in frequency","Change in speed between media","Change in mass","Change in temperature"],
    answer:1,
    why:"माध्यम बदलने पर प्रकाश की चाल बदलती है, जिससे अपवर्तन होता है।"
  },
  {
    hi:"लेंस की शक्ति का SI मात्रक क्या है?",
    en:"What is the unit of power of a lens?",
    hiOptions:["मीटर","डायोप्टर","जूल","वाट"],
    enOptions:["Metre","Dioptre","Joule","Watt"],
    answer:1,
    why:"लेंस की शक्ति का मात्रक डायोप्टर है।"
  },
  {
    hi:"उत्तल लेंस को क्या कहा जाता है?",
    en:"A convex lens is also called:",
    hiOptions:["अपसारी लेंस","अभिसारी लेंस","समतल लेंस","बेलनाकार लेंस"],
    enOptions:["Diverging lens","Converging lens","Plane lens","Cylindrical lens"],
    answer:1,
    why:"उत्तल लेंस समानांतर किरणों को एक बिंदु पर अभिसारित करता है।"
  },
  {
    hi:"निकट दृष्टि दोष को किस लेंस से ठीक किया जाता है?",
    en:"Which lens is used to correct myopia?",
    hiOptions:["उत्तल","अवतल","बेलनाकार","द्विफोकसी"],
    enOptions:["Convex","Concave","Cylindrical","Bifocal"],
    answer:1,
    why:"निकट दृष्टि दोष को अवतल लेंस से ठीक किया जाता है।"
  },
  {
    hi:"विद्युत धारा का SI मात्रक क्या है?",
    en:"What is the SI unit of electric current?",
    hiOptions:["वोल्ट","एम्पियर","ओम","कूलॉम"],
    enOptions:["Volt","Ampere","Ohm","Coulomb"],
    answer:1,
    why:"विद्युत धारा का SI मात्रक एम्पियर है।"
  },
  {
    hi:"विद्युत आवेश का SI मात्रक क्या है?",
    en:"What is the SI unit of electric charge?",
    hiOptions:["एम्पियर","कूलॉम","वोल्ट","ओम"],
    enOptions:["Ampere","Coulomb","Volt","Ohm"],
    answer:1,
    why:"विद्युत आवेश का SI मात्रक कूलॉम है।"
  },
  {
    hi:"ओम का नियम क्या है?",
    en:"What is Ohm's law?",
    hiOptions:["V = IR","P = VI","F = ma","Q = It²"],
    enOptions:["V = IR","P = VI","F = ma","Q = It²"],
    answer:0,
    why:"स्थिर ताप पर V = IR होता है।"
  },
  {
    hi:"प्रतिरोध का SI मात्रक क्या है?",
    en:"What is the SI unit of resistance?",
    hiOptions:["वोल्ट","एम्पियर","ओम","वाट"],
    enOptions:["Volt","Ampere","Ohm","Watt"],
    answer:2,
    why:"विद्युत प्रतिरोध का मात्रक ओम (Ω) है।"
  },
  {
    hi:"विद्युत शक्ति का सूत्र कौन-सा है?",
    en:"Which is the formula for electric power?",
    hiOptions:["P = VI","P = V/I","P = IR","P = QV"],
    enOptions:["P = VI","P = V/I","P = IR","P = QV"],
    answer:0,
    why:"विद्युत शक्ति P = VI होती है।"
  },
  {
    hi:"किस उपकरण से विद्युत धारा मापी जाती है?",
    en:"Which instrument measures electric current?",
    hiOptions:["वोल्टमीटर","एमीटर","गैल्वेनोमीटर","बैरोमीटर"],
    enOptions:["Voltmeter","Ammeter","Galvanometer","Barometer"],
    answer:1,
    why:"एमीटर का उपयोग विद्युत धारा मापने में होता है।"
  },
  {
    hi:"वोल्टमीटर को परिपथ में कैसे जोड़ा जाता है?",
    en:"How is a voltmeter connected in a circuit?",
    hiOptions:["श्रेणीक्रम में","समानांतर क्रम में","दोनों में","कभी नहीं"],
    enOptions:["In series","In parallel","Both","Never"],
    answer:1,
    why:"विभवांतर मापने के लिए वोल्टमीटर समानांतर जोड़ा जाता है।"
  },
  {
    hi:"किसी चालक का प्रतिरोध उसकी लंबाई बढ़ाने पर क्या होता है?",
    en:"What happens to resistance when the length of a conductor increases?",
    hiOptions:["घटता है","बढ़ता है","शून्य होता है","अपरिवर्तित रहता है"],
    enOptions:["Decreases","Increases","Becomes zero","Remains unchanged"],
    answer:1,
    why:"R = ρL/A के अनुसार प्रतिरोध लंबाई के समानुपाती है।"
  },
  {
    hi:"किरचॉफ का धारा नियम किस सिद्धांत पर आधारित है?",
    en:"Kirchhoff's current law is based on which principle?",
    hiOptions:["ऊर्जा संरक्षण","आवेश संरक्षण","द्रव्यमान संरक्षण","संवेग संरक्षण"],
    enOptions:["Conservation of energy","Conservation of charge","Conservation of mass","Conservation of momentum"],
    answer:1,
    why:"किसी जंक्शन पर कुल आने वाली धारा और जाने वाली धारा बराबर होती है।"
  },
  {
    hi:"चुंबकीय क्षेत्र का SI मात्रक क्या है?",
    en:"What is the SI unit of magnetic field?",
    hiOptions:["टेस्ला","वेबर","हेनरी","फैरड"],
    enOptions:["Tesla","Weber","Henry","Farad"],
    answer:0,
    why:"चुंबकीय क्षेत्र का SI मात्रक टेस्ला है।"
  },
  {
    hi:"विद्युत मोटर किस ऊर्जा को किस ऊर्जा में बदलती है?",
    en:"An electric motor converts which form of energy into which?",
    hiOptions:["यांत्रिक से विद्युत","विद्युत से यांत्रिक","ऊष्मा से प्रकाश","रासायनिक से ऊष्मा"],
    enOptions:["Mechanical to electrical","Electrical to mechanical","Heat to light","Chemical to heat"],
    answer:1,
    why:"विद्युत मोटर विद्युत ऊर्जा को यांत्रिक ऊर्जा में बदलती है।"
  },
  {
    hi:"विद्युत जनित्र किस सिद्धांत पर कार्य करता है?",
    en:"An electric generator works on which principle?",
    hiOptions:["ओम का नियम","विद्युत चुंबकीय प्रेरण","कूलॉम का नियम","परावर्तन"],
    enOptions:["Ohm's law","Electromagnetic induction","Coulomb's law","Reflection"],
    answer:1,
    why:"जनित्र विद्युत चुंबकीय प्रेरण के सिद्धांत पर कार्य करता है।"
  },
  {
    hi:"ट्रांसफॉर्मर किस धारा पर कार्य करता है?",
    en:"A transformer works with which type of current?",
    hiOptions:["केवल DC","AC","दोनों बिना बदलाव","स्थिर धारा"],
    enOptions:["Only DC","AC","Both without change","Constant current"],
    answer:1,
    why:"ट्रांसफॉर्मर पारस्परिक प्रेरण के कारण AC पर कार्य करता है।"
  },
  {
    hi:"परमाणु के नाभिक में कौन-कौन से कण होते हैं?",
    en:"Which particles are present in an atomic nucleus?",
    hiOptions:["इलेक्ट्रॉन और प्रोटॉन","प्रोटॉन और न्यूट्रॉन","केवल इलेक्ट्रॉन","फोटॉन और इलेक्ट्रॉन"],
    enOptions:["Electrons and protons","Protons and neutrons","Only electrons","Photons and electrons"],
    answer:1,
    why:"सामान्य परमाणु के नाभिक में प्रोटॉन और न्यूट्रॉन होते हैं।"
  },
  {
    hi:"इलेक्ट्रॉन पर कितना आवेश होता है?",
    en:"What is the charge on an electron?",
    hiOptions:["धनात्मक","ऋणात्मक","शून्य","परिवर्तनीय"],
    enOptions:["Positive","Negative","Zero","Variable"],
    answer:1,
    why:"इलेक्ट्रॉन पर ऋणात्मक आवेश होता है।"
  },
  {
    hi:"फोटॉन का विराम द्रव्यमान कितना होता है?",
    en:"What is the rest mass of a photon?",
    hiOptions:["1 kg","9.1 × 10⁻³¹ kg","शून्य","अनंत"],
    enOptions:["1 kg","9.1 × 10⁻³¹ kg","Zero","Infinite"],
    answer:2,
    why:"फोटॉन का विराम द्रव्यमान शून्य होता है।"
  },
  {
    hi:"प्रकाश विद्युत प्रभाव की व्याख्या किसने की?",
    en:"Who explained the photoelectric effect?",
    hiOptions:["न्यूटन","आइंस्टीन","रदरफोर्ड","बोर"],
    enOptions:["Newton","Einstein","Rutherford","Bohr"],
    answer:1,
    why:"आइंस्टीन ने प्रकाश के क्वांटम सिद्धांत से इसकी व्याख्या की।"
  },
  {
    hi:"डी-ब्रॉग्ली तरंगदैर्ध्य का सूत्र क्या है?",
    en:"What is the de Broglie wavelength formula?",
    hiOptions:["λ = h/p","λ = hf","λ = mc²","λ = p/h²"],
    enOptions:["λ = h/p","λ = hf","λ = mc²","λ = p/h²"],
    answer:0,
    why:"डी-ब्रॉग्ली तरंगदैर्ध्य λ = h/p होता है।"
  },
  {
    hi:"अर्धायु (Half-life) किसे कहते हैं?",
    en:"What is half-life?",
    hiOptions:["पूरा पदार्थ समाप्त होने का समय","आधे रेडियोधर्मी नाभिकों के क्षय का समय","दोगुना होने का समय","ताप आधा होने का समय"],
    enOptions:["Time for complete decay","Time for half the radioactive nuclei to decay","Time to double","Time for temperature to halve"],
    answer:1,
    why:"आधे रेडियोधर्मी नाभिकों के क्षय में लगने वाला समय अर्धायु कहलाता है।"
  },
  {
    hi:"रेडियोधर्मिता की SI इकाई क्या है?",
    en:"What is the SI unit of radioactivity?",
    hiOptions:["क्यूरी","बेकरेल","टेस्ला","जूल"],
    enOptions:["Curie","Becquerel","Tesla","Joule"],
    answer:1,
    why:"रेडियोधर्मिता की SI इकाई बेकरेल (Bq) है।"
  },
  {
    hi:"अर्धचालक का उदाहरण कौन-सा है?",
    en:"Which of the following is a semiconductor?",
    hiOptions:["तांबा","चाँदी","सिलिकॉन","लकड़ी"],
    enOptions:["Copper","Silver","Silicon","Wood"],
    answer:2,
    why:"सिलिकॉन एक प्रमुख अर्धचालक पदार्थ है।"
  },
  {
    hi:"p-n जंक्शन डायोड का मुख्य उपयोग क्या है?",
    en:"What is the main use of a p-n junction diode?",
    hiOptions:["AC को DC में बदलना","ध्वनि बढ़ाना","ताप मापना","चुंबक बनाना"],
    enOptions:["Converting AC to DC","Amplifying sound","Measuring temperature","Making magnets"],
    answer:0,
    why:"डायोड का उपयोग रेक्टिफायर में AC को DC में बदलने के लिए होता है।"
  },
  {
    hi:"निर्वात में ऊष्मा का स्थानांतरण किस विधि से होता है?",
    en:"How is heat transferred through a vacuum?",
    hiOptions:["चालन","संवहन","विकिरण","इनमें से कोई नहीं"],
    enOptions:["Conduction","Convection","Radiation","None of these"],
    answer:2,
    why:"विकिरण के लिए किसी माध्यम की आवश्यकता नहीं होती।"
  },
  {
    hi:"ऊष्मा का SI मात्रक क्या है?",
    en:"What is the SI unit of heat?",
    hiOptions:["कैलोरी","जूल","वाट","केल्विन"],
    enOptions:["Calorie","Joule","Watt","Kelvin"],
    answer:1,
    why:"ऊष्मा ऊर्जा का एक रूप है, इसका SI मात्रक जूल है।"
  },
  {
    hi:"आदर्श गैस समीकरण कौन-सा है?",
    en:"Which is the ideal gas equation?",
    hiOptions:["PV = nRT","P = IV","V = IR","F = ma"],
    enOptions:["PV = nRT","P = IV","V = IR","F = ma"],
    answer:0,
    why:"आदर्श गैस समीकरण PV = nRT है।"
  },
  {
    hi:"किस तापमान पर पानी का घनत्व लगभग अधिकतम होता है?",
    en:"At what temperature is the density of water approximately maximum?",
    hiOptions:["0°C","4°C","25°C","100°C"],
    enOptions:["0°C","4°C","25°C","100°C"],
    answer:1,
    why:"पानी का घनत्व लगभग 4°C पर अधिकतम होता है।"
  },
  {
    hi:"पृष्ठ तनाव का SI मात्रक क्या है?",
    en:"What is the SI unit of surface tension?",
    hiOptions:["N/m","N/m²","J/s","kg/m³"],
    enOptions:["N/m","N/m²","J/s","kg/m³"],
    answer:0,
    why:"पृष्ठ तनाव का SI मात्रक न्यूटन प्रति मीटर है।"
  },
  {
    hi:"द्रव में डूबी वस्तु पर ऊपर की ओर लगने वाला बल क्या कहलाता है?",
    en:"What is the upward force acting on an object immersed in a fluid called?",
    hiOptions:["घर्षण बल","उत्प्लावन बल","अभिकेंद्रीय बल","चुंबकीय बल"],
    enOptions:["Frictional force","Buoyant force","Centripetal force","Magnetic force"],
    answer:1,
    why:"द्रव द्वारा वस्तु पर लगाया गया ऊपर की ओर बल उत्प्लावन बल कहलाता है।"
  }
]);

console.log(
  "JEE Main Physics Questions:",
  getQuestionCount("JEE Main", "Physics")
);

addQuestions("JEE Advanced", "Physics", [
  {
    hi:"एक कण का विस्थापन x = 3t² + 2t है। t = 2 s पर वेग कितना होगा?",
    en:"A particle has displacement x = 3t² + 2t. Find its velocity at t = 2 s.",
    hiOptions:["8 m/s","10 m/s","12 m/s","14 m/s"],
    enOptions:["8 m/s","10 m/s","12 m/s","14 m/s"],
    answer:3,
    why:"v = dx/dt = 6t + 2. t = 2 पर v = 14 m/s."
  },
  {
    hi:"एक वस्तु विराम से 2 m/s² त्वरण से 5 सेकंड चलती है। अंतिम वेग कितना होगा?",
    en:"An object starts from rest and moves with acceleration 2 m/s² for 5 seconds. Find its final velocity.",
    hiOptions:["5 m/s","10 m/s","15 m/s","20 m/s"],
    enOptions:["5 m/s","10 m/s","15 m/s","20 m/s"],
    answer:1,
    why:"v = u + at = 0 + 2 × 5 = 10 m/s."
  },
  {
    hi:"यदि किसी वस्तु का द्रव्यमान दोगुना और वेग आधा हो जाए, तो संवेग पर क्या प्रभाव पड़ेगा?",
    en:"If the mass of an object doubles and its velocity becomes half, what happens to its momentum?",
    hiOptions:["दोगुना","आधा","अपरिवर्तित","चार गुना"],
    enOptions:["Doubles","Halves","Remains unchanged","Four times"],
    answer:2,
    why:"p = mv. नया संवेग = 2m × v/2 = mv."
  },
  {
    hi:"एक प्रक्षेप्य को 45° पर फेंका जाता है। इसकी क्षैतिज परास का अधिकतम मान किस स्थिति में मिलेगा?",
    en:"A projectile is launched at 45°. Under ideal conditions, what is its range?",
    hiOptions:["u²/2g","u²/g","2u²/g","u²/4g"],
    enOptions:["u²/2g","u²/g","2u²/g","u²/4g"],
    answer:1,
    why:"R = u² sin 2θ/g. θ = 45° पर sin 90° = 1."
  },
  {
    hi:"एक समान वृत्तीय गति में कण की चाल स्थिर रहती है। कौन-सी राशि बदलती है?",
    en:"In uniform circular motion, the speed remains constant. Which quantity changes?",
    hiOptions:["द्रव्यमान","चाल","वेग","त्रिज्या"],
    enOptions:["Mass","Speed","Velocity","Radius"],
    answer:2,
    why:"वेग की दिशा लगातार बदलती है, इसलिए वेग बदलता है।"
  },
  {
    hi:"किसी वस्तु पर 10 N बल 2 m दूरी तक बल की दिशा में कार्य करता है। किया गया कार्य कितना है?",
    en:"A force of 10 N acts through 2 m in its direction. Find the work done.",
    hiOptions:["5 J","10 J","20 J","40 J"],
    enOptions:["5 J","10 J","20 J","40 J"],
    answer:2,
    why:"W = Fs cos 0° = 10 × 2 = 20 J."
  },
  {
    hi:"यदि किसी प्रणाली पर बाहरी परिणामी बल शून्य है, तो कौन-सी राशि संरक्षित रहती है?",
    en:"If the net external force on a system is zero, which quantity is conserved?",
    hiOptions:["केवल ऊर्जा","कुल संवेग","केवल वेग","त्वरण"],
    enOptions:["Only energy","Total momentum","Only velocity","Acceleration"],
    answer:1,
    why:"बाहरी परिणामी बल शून्य होने पर कुल रैखिक संवेग संरक्षित रहता है।"
  },
  {
    hi:"एक स्प्रिंग का बल नियतांक k है। इसे x दूरी तक खींचने में किया गया कार्य क्या होगा?",
    en:"A spring has force constant k. What work is required to stretch it by x?",
    hiOptions:["kx","kx²","1/2 kx²","2kx²"],
    enOptions:["kx","kx²","1/2 kx²","2kx²"],
    answer:2,
    why:"स्प्रिंग में संचित ऊर्जा और किया गया कार्य 1/2 kx² है।"
  },
  {
    hi:"घर्षण रहित सतह पर रखे ब्लॉक पर क्षैतिज बल लगाया जाए, तो त्वरण किस पर निर्भर करेगा?",
    en:"A horizontal force acts on a block on a frictionless surface. Its acceleration depends on:",
    hiOptions:["केवल द्रव्यमान","केवल बल","बल और द्रव्यमान दोनों","केवल क्षेत्रफल"],
    enOptions:["Mass only","Force only","Both force and mass","Area only"],
    answer:2,
    why:"न्यूटन के दूसरे नियम के अनुसार a = F/m."
  },
  {
    hi:"यदि किसी ग्रह की त्रिज्या समान रहे और द्रव्यमान चार गुना हो जाए, तो सतह पर g कितना होगा?",
    en:"If a planet's radius remains the same and its mass becomes four times, what happens to surface gravity?",
    hiOptions:["एक चौथाई","आधा","दोगुना","चार गुना"],
    enOptions:["One-fourth","Half","Double","Four times"],
    answer:3,
    why:"g = GM/R². R स्थिर होने पर g द्रव्यमान के समानुपाती है।"
  },
  {
    hi:"पृथ्वी की सतह से ऊँचाई h बहुत कम हो, तो g का लगभग मान क्या होगा?",
    en:"For a small height h above Earth's surface, the approximate value of g is:",
    hiOptions:["g(1 + 2h/R)","g(1 - 2h/R)","g(1 - h/R)","g"],
    enOptions:["g(1 + 2h/R)","g(1 - 2h/R)","g(1 - h/R)","g"],
    answer:1,
    why:"छोटी ऊँचाई के लिए g_h ≈ g(1 - 2h/R)."
  },
  {
    hi:"एक उपग्रह वृत्ताकार कक्षा में घूमता है। उसकी कक्षीय चाल किस पर निर्भर करती है?",
    en:"A satellite moves in a circular orbit. Its orbital speed depends on:",
    hiOptions:["उपग्रह के द्रव्यमान पर","केंद्रीय पिंड के द्रव्यमान और कक्षा की त्रिज्या पर","उपग्रह के रंग पर","केवल समय पर"],
    enOptions:["Satellite mass","Central mass and orbital radius","Satellite colour","Time only"],
    answer:1,
    why:"v = √(GM/r)."
  },
  {
    hi:"सरल आवर्त गति में अधिकतम वेग का सूत्र क्या है?",
    en:"What is the formula for maximum speed in simple harmonic motion?",
    hiOptions:["ωA","ω²A","A/ω","ω/A"],
    enOptions:["ωA","ω²A","A/ω","ω/A"],
    answer:0,
    why:"SHM में vmax = ωA होता है।"
  },
  {
    hi:"एक सरल लोलक की लंबाई चार गुना कर दी जाए, तो उसका आवर्तकाल कितना होगा?",
    en:"If the length of a simple pendulum is made four times, its time period becomes:",
    hiOptions:["आधा","दोगुना","चार गुना","अपरिवर्तित"],
    enOptions:["Half","Double","Four times","Unchanged"],
    answer:1,
    why:"T = 2π√(L/g). लंबाई चार गुना होने पर T दोगुना होगा।"
  },
  {
    hi:"दो समान आवृत्ति वाली तरंगों के बीच कलांतर π हो, तो परिणामी आयाम क्या होगा? दोनों के आयाम A हैं।",
    en:"Two waves of equal frequency have a phase difference of π. Each has amplitude A. What is the resultant amplitude?",
    hiOptions:["2A","A","शून्य","A/2"],
    enOptions:["2A","A","Zero","A/2"],
    answer:2,
    why:"विपरीत कला में समान आयाम वाली तरंगें एक-दूसरे को निरस्त करती हैं।"
  },
  {
    hi:"डॉप्लर प्रभाव किससे संबंधित है?",
    en:"The Doppler effect is related to:",
    hiOptions:["आवृत्ति में आभासी परिवर्तन","द्रव्यमान में परिवर्तन","प्रकाश की चाल में परिवर्तन","ताप में परिवर्तन"],
    enOptions:["Apparent change in frequency","Change in mass","Change in speed of light","Change in temperature"],
    answer:0,
    why:"स्रोत और प्रेक्षक की सापेक्ष गति से आवृत्ति में आभासी परिवर्तन होता है।"
  },
  {
    hi:"एक आदर्श गैस के अणुओं की औसत अनुवादिक गतिज ऊर्जा किसके समानुपाती होती है?",
    en:"The average translational kinetic energy of ideal gas molecules is proportional to:",
    hiOptions:["दाब","आयतन","परम ताप","घनत्व"],
    enOptions:["Pressure","Volume","Absolute temperature","Density"],
    answer:2,
    why:"औसत अनुवादिक ऊर्जा = 3kT/2."
  },
  {
    hi:"ऊष्मागतिकी के प्रथम नियम का सही रूप कौन-सा है?",
    en:"Which is the correct form of the first law of thermodynamics?",
    hiOptions:["Q = ΔU + W","Q = ΔU - W","Q = W - ΔU","Q = 0"],
    enOptions:["Q = ΔU + W","Q = ΔU - W","Q = W - ΔU","Q = 0"],
    answer:0,
    why:"जब W गैस द्वारा किया गया कार्य हो, तब Q = ΔU + W."
  },
  {
    hi:"एक आदर्श गैस के समतापी प्रक्रम में आंतरिक ऊर्जा में परिवर्तन कितना होता है?",
    en:"What is the change in internal energy during an isothermal process of an ideal gas?",
    hiOptions:["धनात्मक","ऋणात्मक","शून्य","अनंत"],
    enOptions:["Positive","Negative","Zero","Infinite"],
    answer:2,
    why:"आदर्श गैस की आंतरिक ऊर्जा केवल ताप पर निर्भर करती है।"
  },
  {
    hi:"कार्नो इंजन की दक्षता का सूत्र क्या है?",
    en:"What is the efficiency formula of a Carnot engine?",
    hiOptions:["1 - Tc/Th","1 + Tc/Th","Tc/Th","Th/Tc"],
    enOptions:["1 - Tc/Th","1 + Tc/Th","Tc/Th","Th/Tc"],
    answer:0,
    why:"η = 1 - Tc/Th, जहाँ तापमान केल्विन में हैं।"
  },
  {
    hi:"कूलॉम बल दूरी के किस घात के व्युत्क्रमानुपाती होता है?",
    en:"Coulomb's force is inversely proportional to which power of distance?",
    hiOptions:["पहली","दूसरी","तीसरी","चौथी"],
    enOptions:["First","Second","Third","Fourth"],
    answer:1,
    why:"F ∝ 1/r²."
  },
  {
    hi:"दो समान धन आवेशों के बीच बल कैसा होगा?",
    en:"What is the force between two identical positive charges?",
    hiOptions:["आकर्षण","प्रतिकर्षण","शून्य","पहले आकर्षण फिर प्रतिकर्षण"],
    enOptions:["Attraction","Repulsion","Zero","First attraction then repulsion"],
    answer:1,
    why:"समान प्रकृति के आवेश एक-दूसरे को प्रतिकर्षित करते हैं।"
  },
  {
    hi:"विद्युत क्षेत्र की SI इकाई क्या है?",
    en:"What is the SI unit of electric field?",
    hiOptions:["N/C","C/N","J/C","C·m"],
    enOptions:["N/C","C/N","J/C","C·m"],
    answer:0,
    why:"विद्युत क्षेत्र = बल/आवेश, इसलिए इकाई N/C है।"
  },
  {
    hi:"एक बिंदु आवेश से दूरी दोगुनी करने पर विद्युत क्षेत्र कितना हो जाएगा?",
    en:"If the distance from a point charge is doubled, what happens to the electric field?",
    hiOptions:["दोगुना","आधा","एक चौथाई","चार गुना"],
    enOptions:["Double","Half","One-fourth","Four times"],
    answer:2,
    why:"E ∝ 1/r². दूरी दोगुनी होने पर क्षेत्र एक चौथाई हो जाता है।"
  },
  {
    hi:"बंद पृष्ठ से कुल विद्युत फ्लक्स किसके समानुपाती है?",
    en:"The total electric flux through a closed surface is proportional to:",
    hiOptions:["पृष्ठ के क्षेत्रफल","पृष्ठ के अंदर कुल आवेश","पृष्ठ के आकार","बाहर के आवेश"],
    enOptions:["Surface area","Total enclosed charge","Shape of surface","External charge"],
    answer:1,
    why:"गॉस के नियम के अनुसार Φ = Q enclosed/ε₀."
  },
  {
    hi:"समांतर प्लेट संधारित्र की धारिता बढ़ाने के लिए क्या किया जा सकता है?",
    en:"How can the capacitance of a parallel plate capacitor be increased?",
    hiOptions:["प्लेटों की दूरी बढ़ाकर","प्लेटों का क्षेत्रफल बढ़ाकर","क्षेत्रफल घटाकर","प्लेटें हटाकर"],
    enOptions:["Increasing plate separation","Increasing plate area","Decreasing area","Removing plates"],
    answer:1,
    why:"C = ε₀A/d. क्षेत्रफल बढ़ाने से धारिता बढ़ती है।"
  },
  {
    hi:"संधारित्र में संचित ऊर्जा का सूत्र क्या है?",
    en:"What is the formula for energy stored in a capacitor?",
    hiOptions:["CV²","1/2 CV²","2CV²","C/V²"],
    enOptions:["CV²","1/2 CV²","2CV²","C/V²"],
    answer:1,
    why:"U = 1/2 CV²."
  },
  {
    hi:"श्रेणीक्रम में जुड़े संधारित्रों की समतुल्य धारिता कैसी होती है?",
    en:"How is the equivalent capacitance of capacitors connected in series?",
    hiOptions:["सभी का योग","सबसे बड़े से बड़ी","सबसे छोटे से छोटी","अनंत"],
    enOptions:["Sum of all","Greater than the largest","Less than the smallest","Infinite"],
    answer:2,
    why:"Series में 1/Ceq = 1/C1 + 1/C2 + ... होता है।"
  },
  {
    hi:"विद्युत धारा और अपवाह वेग के बीच संबंध कौन-सा है?",
    en:"Which relation connects electric current and drift velocity?",
    hiOptions:["I = neAvd","I = nA/vd","I = eA/vd","I = ne/vd"],
    enOptions:["I = neAvd","I = nA/vd","I = eA/vd","I = ne/vd"],
    answer:0,
    why:"I = neAvd, जहाँ n वाहक घनत्व है।"
  },
  {
    hi:"एक तार की लंबाई दोगुनी और अनुप्रस्थ क्षेत्रफल आधा कर दिया जाए। उसका प्रतिरोध कितना होगा?",
    en:"A wire's length is doubled and its cross-sectional area is halved. Its resistance becomes:",
    hiOptions:["दोगुना","चार गुना","आधा","आठ गुना"],
    enOptions:["Double","Four times","Half","Eight times"],
    answer:1,
    why:"R = ρL/A. नया प्रतिरोध = 2L/(A/2) के अनुपात में 4R."
  },
  {
    hi:"व्हीटस्टोन ब्रिज के संतुलन की शर्त क्या है?",
    en:"What is the balance condition of a Wheatstone bridge?",
    hiOptions:["P + Q = R + S","P/Q = R/S","PR = Q + S","P = Q = R = S हमेशा"],
    enOptions:["P + Q = R + S","P/Q = R/S","PR = Q + S","P = Q = R = S always"],
    answer:1,
    why:"संतुलन की शर्त P/Q = R/S होती है।"
  },
  {
    hi:"किसी चुंबकीय क्षेत्र में गतिमान आवेश पर बल अधिकतम कब होता है?",
    en:"When is the magnetic force on a moving charge maximum?",
    hiOptions:["वेग क्षेत्र के समानांतर हो","वेग क्षेत्र के लंबवत हो","आवेश स्थिर हो","वेग शून्य हो"],
    enOptions:["Velocity parallel to field","Velocity perpendicular to field","Charge is stationary","Velocity is zero"],
    answer:1,
    why:"F = qvB sinθ. θ = 90° पर बल अधिकतम होता है।"
  },
  {
    hi:"चुंबकीय क्षेत्र में आवेशित कण का वृत्तीय पथ की त्रिज्या किसके समानुपाती है?",
    en:"The radius of the circular path of a charged particle in a magnetic field is proportional to:",
    hiOptions:["आवेश","द्रव्यमान","चुंबकीय क्षेत्र","आवेश के वर्ग"],
    enOptions:["Charge","Mass","Magnetic field","Square of charge"],
    answer:1,
    why:"r = mv/(|q|B). स्थिर v, q और B पर r द्रव्यमान के समानुपाती है।"
  },
  {
    hi:"फैराडे के विद्युत चुंबकीय प्रेरण नियम में प्रेरित EMF किसके समानुपाती है?",
    en:"According to Faraday's law, induced EMF is proportional to:",
    hiOptions:["चुंबकीय फ्लक्स के परिवर्तन की दर","कुल प्रतिरोध","तार की लंबाई मात्र","आवेश का मान"],
    enOptions:["Rate of change of magnetic flux","Total resistance","Wire length only","Amount of charge"],
    answer:0,
    why:"ε = -dΦB/dt."
  },
  {
    hi:"लेंज़ का नियम किसके संरक्षण पर आधारित है?",
    en:"Lenz's law is based on the conservation of:",
    hiOptions:["आवेश","ऊर्जा","द्रव्यमान","ताप"],
    enOptions:["Charge","Energy","Mass","Heat"],
    answer:1,
    why:"प्रेरित धारा की दिशा ऊर्जा संरक्षण के सिद्धांत के अनुरूप होती है।"
  },
  {
    hi:"AC परिपथ में शुद्ध प्रतिरोध के लिए धारा और वोल्टेज के बीच कलांतर कितना होता है?",
    en:"In a purely resistive AC circuit, what is the phase difference between current and voltage?",
    hiOptions:["π/2","π","शून्य","π/4"],
    enOptions:["π/2","π","Zero","π/4"],
    answer:2,
    why:"शुद्ध प्रतिरोधी परिपथ में धारा और वोल्टेज समान कला में होते हैं।"
  },
  {
    hi:"एक आदर्श ट्रांसफॉर्मर में कौन-सी राशि लगभग संरक्षित रहती है?",
    en:"Which quantity is approximately conserved in an ideal transformer?",
    hiOptions:["प्राथमिक और द्वितीयक शक्ति","धारा","वोल्टेज","प्रतिरोध"],
    enOptions:["Primary and secondary power","Current","Voltage","Resistance"],
    answer:0,
    why:"आदर्श ट्रांसफॉर्मर में इनपुट शक्ति = आउटपुट शक्ति।"
  },
  {
    hi:"प्रकाश के व्यतिकरण में उज्ज्वल फ्रिंज के लिए पथांतर की शर्त क्या है?",
    en:"What is the path difference condition for a bright fringe in interference?",
    hiOptions:["(n + 1/2)λ","nλ","λ/4","2n + 1"],
    enOptions:["(n + 1/2)λ","nλ","λ/4","2n + 1"],
    answer:1,
    why:"रचनात्मक व्यतिकरण के लिए पथांतर nλ होता है।"
  },
  {
    hi:"एकल स्लिट विवर्तन में केंद्रीय अधिकतम की चौड़ाई किसके समानुपाती है?",
    en:"In single-slit diffraction, the width of the central maximum is proportional to:",
    hiOptions:["स्लिट की चौड़ाई","तरंगदैर्ध्य","तरंगदैर्ध्य/स्लिट चौड़ाई","स्लिट चौड़ाई का वर्ग"],
    enOptions:["Slit width","Wavelength","Wavelength / slit width","Square of slit width"],
    answer:2,
    why:"कोणीय चौड़ाई लगभग 2λ/a होती है।"
  },
  {
    hi:"दे-ब्रॉग्ली तरंगदैर्ध्य किसके व्युत्क्रमानुपाती है?",
    en:"De Broglie wavelength is inversely proportional to:",
    hiOptions:["संवेग","ऊर्जा हमेशा","आवेश","समय"],
    enOptions:["Momentum","Energy always","Charge","Time"],
    answer:0,
    why:"λ = h/p."
  },
  {
    hi:"प्रकाश विद्युत प्रभाव में उत्सर्जित इलेक्ट्रॉनों की अधिकतम गतिज ऊर्जा किस पर निर्भर करती है?",
    en:"In the photoelectric effect, the maximum kinetic energy of emitted electrons depends on:",
    hiOptions:["प्रकाश की तीव्रता मात्र","प्रकाश की आवृत्ति","धातु का क्षेत्रफल","स्रोत की दूरी मात्र"],
    enOptions:["Intensity only","Frequency of light","Area of metal","Source distance only"],
    answer:1,
    why:"Kmax = hν - φ. यह आवृत्ति पर निर्भर करती है।"
  },
  {
    hi:"बोर मॉडल में इलेक्ट्रॉन का कोणीय संवेग किसके बराबर होता है?",
    en:"In the Bohr model, the electron's angular momentum is:",
    hiOptions:["nh/2π","nh","h/n","2πnh"],
    enOptions:["nh/2π","nh","h/n","2πnh"],
    answer:0,
    why:"mvr = nh/2π."
  },
  {
    hi:"रेडियोधर्मी क्षय में कौन-सी राशि समय के साथ घटती है?",
    en:"Which quantity decreases with time during radioactive decay?",
    hiOptions:["क्षय नियतांक","अवशिष्ट नाभिकों की संख्या","प्रारंभिक संख्या","प्रकाश की चाल"],
    enOptions:["Decay constant","Number of undecayed nuclei","Initial number","Speed of light"],
    answer:1,
    why:"N = N₀e^(-λt), इसलिए अवशिष्ट नाभिकों की संख्या घटती है।"
  },
  {
    hi:"एक नाभिक की बंधन ऊर्जा किससे प्राप्त होती है?",
    en:"The binding energy of a nucleus is obtained from:",
    hiOptions:["द्रव्यमान दोष","इलेक्ट्रॉन की चाल","नाभिक का आयतन मात्र","तापमान"],
    enOptions:["Mass defect","Electron speed","Nuclear volume only","Temperature"],
    answer:0,
    why:"बंधन ऊर्जा = द्रव्यमान दोष × c²."
  },
  {
    hi:"p-n जंक्शन डायोड को अग्र अभिनत करने पर अवरोधक विभव पर क्या प्रभाव पड़ता है?",
    en:"What happens to the barrier potential of a p-n junction diode under forward bias?",
    hiOptions:["बढ़ता है","घटता है","अपरिवर्तित रहता है","अनंत हो जाता है"],
    enOptions:["Increases","Decreases","Remains unchanged","Becomes infinite"],
    answer:1,
    why:"Forward bias में अवरोधक विभव घटता है और धारा आसानी से बहती है।"
  },
  {
    hi:"जेनर डायोड का मुख्य उपयोग क्या है?",
    en:"What is the main application of a Zener diode?",
    hiOptions:["वोल्टेज नियमन","धारा मापन","ताप मापन","ध्वनि उत्पादन"],
    enOptions:["Voltage regulation","Current measurement","Temperature measurement","Sound production"],
    answer:0,
    why:"जेनर डायोड का उपयोग वोल्टेज रेगुलेटर के रूप में किया जाता है।"
  },
  {
    hi:"एक आदर्श लॉजिक AND गेट का आउटपुट 1 कब होता है?",
    en:"When does an ideal AND gate produce output 1?",
    hiOptions:["कोई एक इनपुट 1 हो","दोनों इनपुट 0 हों","सभी इनपुट 1 हों","सभी इनपुट अलग हों"],
    enOptions:["Any one input is 1","Both inputs are 0","All inputs are 1","All inputs are different"],
    answer:2,
    why:"AND gate का आउटपुट तभी 1 होता है जब सभी इनपुट 1 हों।"
  },
  {
    hi:"यदि किसी वस्तु का अपवर्तनांक n है, तो माध्यम में प्रकाश की चाल क्या होगी?",
    en:"If the refractive index of a medium is n, what is the speed of light in it?",
    hiOptions:["nc","c/n","c+n","c-n"],
    enOptions:["nc","c/n","c+n","c-n"],
    answer:1,
    why:"अपवर्तनांक n = c/v, इसलिए v = c/n."
  },
  {
    hi:"एक उत्तल लेंस की फोकस दूरी 20 cm है। उसकी शक्ति कितनी होगी?",
    en:"A convex lens has focal length 20 cm. What is its power?",
    hiOptions:["+2 D","+5 D","-5 D","+0.2 D"],
    enOptions:["+2 D","+5 D","-5 D","+0.2 D"],
    answer:1,
    why:"f = +0.20 m, P = 1/f = +5 D."
  }
]);

console.log(
  "JEE Advanced Physics Questions:",
  getQuestionCount("JEE Advanced", "Physics")
);

addQuestions("JEE Advanced", "Chemistry", [

  // PHYSICAL CHEMISTRY

  {
    hi:"एक मोल आदर्श गैस का तापमान स्थिर रखते हुए आयतन दोगुना किया जाए, तो दाब कितना होगा?",
    en:"If the volume of one mole of an ideal gas is doubled at constant temperature, what happens to its pressure?",
    hiOptions:["दोगुना","आधा","चार गुना","अपरिवर्तित"],
    enOptions:["Doubled","Halved","Four times","Unchanged"],
    answer:1,
    why:"बॉयल के नियम PV = constant के अनुसार आयतन दोगुना होने पर दाब आधा होगा।"
  },
  {
    hi:"एक अभिक्रिया का वेग दोगुना हो जाता है जब तापमान 10°C बढ़ाया जाता है। तापमान 20°C बढ़ाने पर वेग लगभग कितना होगा?",
    en:"The rate of a reaction doubles when temperature increases by 10°C. Approximately how much does it increase for a 20°C rise?",
    hiOptions:["2 गुना","3 गुना","4 गुना","8 गुना"],
    enOptions:["2 times","3 times","4 times","8 times"],
    answer:2,
    why:"हर 10°C पर वेग दोगुना होने पर 20°C पर 2² = 4 गुना होगा।"
  },
  {
    hi:"प्रथम कोटि अभिक्रिया की अर्धायु किस पर निर्भर नहीं करती?",
    en:"The half-life of a first-order reaction does not depend on:",
    hiOptions:["वेग नियतांक","प्रारंभिक सांद्रता","तापमान","अभिक्रिया का वेग नियतांक"],
    enOptions:["Rate constant","Initial concentration","Temperature","Rate constant of reaction"],
    answer:1,
    why:"प्रथम कोटि अभिक्रिया में t½ = 0.693/k होता है।"
  },
  {
    hi:"pH = 3 वाले विलयन में H⁺ आयन की सांद्रता कितनी है?",
    en:"What is the H⁺ ion concentration in a solution of pH 3?",
    hiOptions:["10⁻³ M","10⁻⁷ M","10⁻¹ M","10⁻¹⁴ M"],
    enOptions:["10⁻³ M","10⁻⁷ M","10⁻¹ M","10⁻¹⁴ M"],
    answer:0,
    why:"pH = -log[H⁺], इसलिए [H⁺] = 10⁻³ M."
  },
  {
    hi:"एक बफर विलयन का मुख्य कार्य क्या है?",
    en:"What is the main function of a buffer solution?",
    hiOptions:["तापमान बढ़ाना","pH में परिवर्तन का विरोध करना","रंग बदलना","गैस बनाना"],
    enOptions:["Increase temperature","Resist change in pH","Change colour","Produce gas"],
    answer:1,
    why:"बफर विलयन थोड़ी मात्रा में अम्ल या क्षार मिलाने पर pH में बड़े परिवर्तन को रोकता है।"
  },
  {
    hi:"गिब्स मुक्त ऊर्जा में परिवर्तन ऋणात्मक होने पर अभिक्रिया कैसी होती है?",
    en:"What does a negative change in Gibbs free energy indicate?",
    hiOptions:["अस्वतः","स्वतः","संतुलन पर ही","असंभव"],
    enOptions:["Non-spontaneous","Spontaneous","Only at equilibrium","Impossible"],
    answer:1,
    why:"स्थिर ताप और दाब पर ΔG < 0 होने पर प्रक्रिया स्वतः होती है।"
  },
  {
    hi:"किसी आदर्श विलयन में कौन-सा नियम लागू होता है?",
    en:"Which law applies to an ideal solution?",
    hiOptions:["हुक का नियम","राउल्ट का नियम","फैराडे का नियम","चार्ल्स का नियम"],
    enOptions:["Hooke's law","Raoult's law","Faraday's law","Charles's law"],
    answer:1,
    why:"आदर्श विलयन राउल्ट के नियम का पालन करता है।"
  },
  {
    hi:"समान मोलरता वाले NaCl और CaCl₂ विलयनों में आदर्श स्थिति में किसका परासरण दाब अधिक होगा?",
    en:"For equal molarity, which solution has greater osmotic pressure under ideal conditions?",
    hiOptions:["NaCl","CaCl₂","दोनों समान","निर्धारित नहीं किया जा सकता"],
    enOptions:["NaCl","CaCl₂","Both equal","Cannot be determined"],
    answer:1,
    why:"CaCl₂ आदर्श रूप से तीन आयन देता है, जबकि NaCl दो; इसलिए इसका van't Hoff factor अधिक है।"
  },
  {
    hi:"विद्युत अपघटन में निक्षेपित पदार्थ का द्रव्यमान किसके समानुपाती होता है?",
    en:"In electrolysis, the mass of deposited substance is proportional to:",
    hiOptions:["केवल समय","प्रवाहित आवेश","केवल तापमान","प्रतिरोध"],
    enOptions:["Time only","Charge passed","Temperature only","Resistance"],
    answer:1,
    why:"फैराडे के प्रथम नियम के अनुसार m ∝ Q."
  },
  {
    hi:"एक गैल्वैनिक सेल में ऑक्सीकरण कहाँ होता है?",
    en:"Where does oxidation occur in a galvanic cell?",
    hiOptions:["कैथोड","एनोड","सॉल्ट ब्रिज","इलेक्ट्रोलाइट में हर जगह"],
    enOptions:["Cathode","Anode","Salt bridge","Everywhere in electrolyte"],
    answer:1,
    why:"गैल्वैनिक सेल में ऑक्सीकरण एनोड पर होता है।"
  },
  {
    hi:"यदि किसी अभिक्रिया के लिए ΔH ऋणात्मक और ΔS धनात्मक है, तो वह किस स्थिति में स्वतः होगी?",
    en:"If ΔH is negative and ΔS is positive, when is the reaction spontaneous?",
    hiOptions:["केवल उच्च ताप पर","केवल निम्न ताप पर","सभी तापमान पर","किसी ताप पर नहीं"],
    enOptions:["Only at high temperature","Only at low temperature","At all temperatures","At no temperature"],
    answer:2,
    why:"ΔG = ΔH - TΔS; दोनों योगदान ΔG को ऋणात्मक बनाते हैं।"
  },
  {
    hi:"एक आदर्श गैस के समतापी प्रसार में आंतरिक ऊर्जा परिवर्तन कितना होता है?",
    en:"What is the change in internal energy during isothermal expansion of an ideal gas?",
    hiOptions:["धनात्मक","ऋणात्मक","शून्य","अनंत"],
    enOptions:["Positive","Negative","Zero","Infinite"],
    answer:2,
    why:"आदर्श गैस की आंतरिक ऊर्जा केवल तापमान पर निर्भर करती है।"
  },
  {
    hi:"किसी तत्व की ऑक्सीकरण संख्या मुक्त अवस्था में कितनी होती है?",
    en:"What is the oxidation number of an element in its free state?",
    hiOptions:["+1","-1","0","+2"],
    enOptions:["+1","-1","0","+2"],
    answer:2,
    why:"मुक्त तत्व जैसे H₂, O₂ और Na की ऑक्सीकरण संख्या शून्य होती है।"
  },
  {
    hi:"किसी अभिक्रिया का संतुलन स्थिरांक K बहुत अधिक होने का क्या अर्थ है?",
    en:"What does a very large equilibrium constant K indicate?",
    hiOptions:["अभिकारक अधिक हैं","उत्पाद अधिक अनुकूल हैं","अभिक्रिया नहीं होती","संतुलन नहीं बनता"],
    enOptions:["Reactants are favoured","Products are favoured","Reaction does not occur","No equilibrium forms"],
    answer:1,
    why:"बड़ा K उत्पादों की ओर संतुलन को दर्शाता है।"
  },
  {
    hi:"क्वांटम संख्या l = 2 किस उपकोश को दर्शाती है?",
    en:"Which subshell is represented by azimuthal quantum number l = 2?",
    hiOptions:["s","p","d","f"],
    enOptions:["s","p","d","f"],
    answer:2,
    why:"l = 0, 1, 2, 3 क्रमशः s, p, d, f उपकोश दर्शाते हैं।"
  },
  {
    hi:"एक d उपकोश में अधिकतम कितने इलेक्ट्रॉन हो सकते हैं?",
    en:"What is the maximum number of electrons in a d subshell?",
    hiOptions:["2","6","10","14"],
    enOptions:["2","6","10","14"],
    answer:2,
    why:"d उपकोश में 5 ऑर्बिटल होते हैं, प्रत्येक में 2 इलेक्ट्रॉन आ सकते हैं।"
  },
  {
    hi:"किसी तत्व का प्रथम आयनीकरण एन्थैल्पी सामान्यतः किस प्रवृत्ति के साथ बढ़ती है?",
    en:"The first ionization enthalpy generally increases with:",
    hiOptions:["परमाणु आकार बढ़ने पर","प्रभावी नाभिकीय आवेश बढ़ने पर","परिरक्षण बढ़ने पर","परमाणु संख्या घटने पर"],
    enOptions:["Increasing atomic size","Increasing effective nuclear charge","Increasing shielding","Decreasing atomic number"],
    answer:1,
    why:"प्रभावी नाभिकीय आवेश बढ़ने से इलेक्ट्रॉन अधिक मजबूती से बंधते हैं।"
  },

  // ORGANIC CHEMISTRY

  {
    hi:"CH₄ अणु की ज्यामिति क्या होती है?",
    en:"What is the geometry of the CH₄ molecule?",
    hiOptions:["समतलीय","चतुष्फलकीय","रैखिक","त्रिकोणीय समतलीय"],
    enOptions:["Planar","Tetrahedral","Linear","Trigonal planar"],
    answer:1,
    why:"कार्बन के चार sp³ संकरित बंध चतुष्फलकीय ज्यामिति बनाते हैं।"
  },
  {
    hi:"एथीन में कार्बन का संकरण क्या होता है?",
    en:"What is the hybridization of carbon in ethene?",
    hiOptions:["sp","sp²","sp³","dsp²"],
    enOptions:["sp","sp²","sp³","dsp²"],
    answer:1,
    why:"एथीन में प्रत्येक कार्बन sp² संकरित होता है।"
  },
  {
    hi:"सबसे स्थिर कार्बोकैटायन सामान्यतः कौन-सा है?",
    en:"Which is generally the most stable among these carbocations?",
    hiOptions:["मिथाइल","प्राथमिक","द्वितीयक","तृतीयक"],
    enOptions:["Methyl","Primary","Secondary","Tertiary"],
    answer:3,
    why:"अल्किल समूहों के +I प्रभाव और हाइपरकंजुगेशन से तृतीयक कार्बोकैटायन अधिक स्थिर होता है।"
  },
  {
    hi:"बेंजीन में कुल कितने π इलेक्ट्रॉन होते हैं?",
    en:"How many pi electrons are present in benzene?",
    hiOptions:["2","4","6","8"],
    enOptions:["2","4","6","8"],
    answer:2,
    why:"बेंजीन में तीन π बंधों से कुल 6 π इलेक्ट्रॉन होते हैं।"
  },
  {
    hi:"बेंजीन किस नियम के अनुसार एरोमैटिक है?",
    en:"According to which rule is benzene aromatic?",
    hiOptions:["मार्कोवनीकॉफ नियम","हकल नियम","जाइटसेफ नियम","हंड नियम"],
    enOptions:["Markovnikov's rule","Huckel's rule","Saytzeff's rule","Hund's rule"],
    answer:1,
    why:"चक्रीय, समतलीय और संयुग्मित प्रणाली में 4n+2 π इलेक्ट्रॉन होने पर हकल नियम लागू होता है।"
  },
  {
    hi:"SN1 अभिक्रिया में सामान्यतः कौन-सा मध्यवर्ती बनता है?",
    en:"Which intermediate is generally formed in an SN1 reaction?",
    hiOptions:["कार्बेन","कार्बोकैटायन","कार्बेनियन","फ्री रेडिकल"],
    enOptions:["Carbene","Carbocation","Carbanion","Free radical"],
    answer:1,
    why:"SN1 अभिक्रिया में पहले लीविंग ग्रुप निकलता है और कार्बोकैटायन बनता है।"
  },
  {
    hi:"SN2 अभिक्रिया में न्यूक्लियोफाइल किस दिशा से आक्रमण करता है?",
    en:"From which direction does the nucleophile attack in an SN2 reaction?",
    hiOptions:["फ्रंट साइड","बैक साइड","ऊपर से","किसी भी दिशा से समान रूप से"],
    enOptions:["Front side","Back side","From above","Equally from any direction"],
    answer:1,
    why:"SN2 में बैक-साइड अटैक से विन्यास का उलटाव होता है।"
  },
  {
    hi:"एल्डिहाइड का क्रियात्मक समूह कौन-सा है?",
    en:"What is the functional group of an aldehyde?",
    hiOptions:["-OH","-CHO","-COOH","-O-"],
    enOptions:["-OH","-CHO","-COOH","-O-"],
    answer:1,
    why:"एल्डिहाइड का क्रियात्मक समूह -CHO है।"
  },
  {
    hi:"कार्बोक्सिलिक अम्ल का क्रियात्मक समूह कौन-सा है?",
    en:"What is the functional group of a carboxylic acid?",
    hiOptions:["-CHO","-COOH","-NH₂","-CO-"],
    enOptions:["-CHO","-COOH","-NH₂","-CO-"],
    answer:1,
    why:"कार्बोक्सिलिक अम्ल में -COOH समूह होता है।"
  },
  {
    hi:"फिनॉल, एथेनॉल की तुलना में अधिक अम्लीय क्यों है?",
    en:"Why is phenol more acidic than ethanol?",
    hiOptions:["फिनॉल का आकार बड़ा है","फिनॉक्साइड आयन अनुनाद से स्थिर होता है","एथेनॉल में ऑक्सीजन नहीं है","फिनॉल में कोई बंध नहीं है"],
    enOptions:["Phenol is larger","Phenoxide ion is resonance stabilized","Ethanol has no oxygen","Phenol has no bonds"],
    answer:1,
    why:"फिनॉल से बना फिनॉक्साइड आयन अनुनाद द्वारा स्थिर होता है।"
  },
  {
    hi:"टॉलेंस अभिकर्मक किसकी पहचान के लिए प्रयोग होता है?",
    en:"Tollens' reagent is used to identify:",
    hiOptions:["अल्केन","एल्डिहाइड","ईथर","अल्काइल हैलाइड"],
    enOptions:["Alkane","Aldehyde","Ether","Alkyl halide"],
    answer:1,
    why:"एल्डिहाइड टॉलेंस अभिकर्मक को अपचयित करके सिल्वर मिरर देता है।"
  },
  {
    hi:"आयोडोफॉर्म परीक्षण कौन-सा विशिष्ट पीला अवक्षेप देता है?",
    en:"Which characteristic yellow precipitate is formed in the iodoform test?",
    hiOptions:["CHI₃","CHCl₃","CCl₄","CH₄"],
    enOptions:["CHI₃","CHCl₃","CCl₄","CH₄"],
    answer:0,
    why:"आयोडोफॉर्म परीक्षण में पीले रंग का CHI₃ बनता है।"
  },
  {
    hi:"एनिलीन में -NH₂ समूह किस प्रकार का निर्देशक है?",
    en:"What type of directing group is -NH₂ in aniline?",
    hiOptions:["मेटा निर्देशक","ऑर्थो-पैरा निर्देशक","केवल मेटा","निर्देशन नहीं करता"],
    enOptions:["Meta directing","Ortho-para directing","Only meta","Non-directing"],
    answer:1,
    why:"-NH₂ समूह इलेक्ट्रॉन दान करता है और सामान्यतः ऑर्थो-पैरा निर्देशन करता है।"
  },
  {
    hi:"कौन-सा यौगिक कैनिजारो अभिक्रिया देता है?",
    en:"Which compound undergoes the Cannizzaro reaction?",
    hiOptions:["जिसमें α-H हो","जिसमें α-H न हो","सभी कीटोन","सभी अल्कोहल"],
    enOptions:["Compounds with α-H","Compounds without α-H","All ketones","All alcohols"],
    answer:1,
    why:"α-हाइड्रोजन रहित एल्डिहाइड सान्द्र क्षार में कैनिजारो अभिक्रिया देते हैं।"
  },
  {
    hi:"ग्रिग्नार्ड अभिकर्मक का सामान्य सूत्र क्या है?",
    en:"What is the general formula of a Grignard reagent?",
    hiOptions:["RMgX","RLi₂","R₂MgX","RX₂"],
    enOptions:["RMgX","RLi₂","R₂MgX","RX₂"],
    answer:0,
    why:"ग्रिग्नार्ड अभिकर्मक का सूत्र RMgX होता है।"
  },
  {
    hi:"पॉलिमराइजेशन में एथीन से कौन-सा पॉलिमर बनता है?",
    en:"Which polymer is formed by polymerization of ethene?",
    hiOptions:["PVC","पॉलीथीन","नायलॉन-6","टेफ्लॉन"],
    enOptions:["PVC","Polyethylene","Nylon-6","Teflon"],
    answer:1,
    why:"एथीन के योग बहुलकीकरण से पॉलीथीन बनता है।"
  },

  // INORGANIC CHEMISTRY

  {
    hi:"आवर्त सारणी में सबसे अधिक विद्युत ऋणात्मक तत्व कौन-सा है?",
    en:"Which is the most electronegative element in the periodic table?",
    hiOptions:["ऑक्सीजन","क्लोरीन","फ्लोरीन","नाइट्रोजन"],
    enOptions:["Oxygen","Chlorine","Fluorine","Nitrogen"],
    answer:2,
    why:"फ्लोरीन सबसे अधिक विद्युत ऋणात्मक तत्व है।"
  },
  {
    hi:"आवर्त सारणी के किस समूह में निष्क्रिय गैसें होती हैं?",
    en:"Which group contains noble gases?",
    hiOptions:["1","2","17","18"],
    enOptions:["1","2","17","18"],
    answer:3,
    why:"समूह 18 में निष्क्रिय गैसें होती हैं।"
  },
  {
    hi:"NaCl क्रिस्टल में प्रत्येक Na⁺ के निकटतम Cl⁻ आयनों की संख्या कितनी होती है?",
    en:"In NaCl crystal, how many nearest Cl⁻ ions surround each Na⁺ ion?",
    hiOptions:["4","6","8","12"],
    enOptions:["4","6","8","12"],
    answer:1,
    why:"NaCl संरचना में समन्वय संख्या 6:6 होती है।"
  },
  {
    hi:"फ्लोराइड आयन F⁻ का इलेक्ट्रॉनिक विन्यास किस निष्क्रिय गैस के समान है?",
    en:"The electronic configuration of F⁻ is the same as which noble gas?",
    hiOptions:["He","Ne","Ar","Kr"],
    enOptions:["He","Ne","Ar","Kr"],
    answer:1,
    why:"F⁻ में 10 इलेक्ट्रॉन होते हैं, जो Ne के समान हैं।"
  },
  {
    hi:"KMnO₄ में मैंगनीज की ऑक्सीकरण संख्या क्या है?",
    en:"What is the oxidation state of manganese in KMnO₄?",
    hiOptions:["+2","+4","+6","+7"],
    enOptions:["+2","+4","+6","+7"],
    answer:3,
    why:"(+1) + x + 4(-2) = 0, इसलिए x = +7."
  },
  {
    hi:"K₂Cr₂O₇ में क्रोमियम की ऑक्सीकरण संख्या क्या है?",
    en:"What is the oxidation state of chromium in K₂Cr₂O₇?",
    hiOptions:["+3","+4","+6","+7"],
    enOptions:["+3","+4","+6","+7"],
    answer:2,
    why:"2(+1) + 2x + 7(-2) = 0, इसलिए x = +6."
  },
  {
    hi:"लैंथेनाइड संकुचन का मुख्य कारण क्या है?",
    en:"What is the main cause of lanthanide contraction?",
    hiOptions:["4f इलेक्ट्रॉनों का कमजोर परिरक्षण","परमाणु द्रव्यमान","तापमान","रासायनिक बंध"],
    enOptions:["Poor shielding by 4f electrons","Atomic mass","Temperature","Chemical bonding"],
    answer:0,
    why:"4f इलेक्ट्रॉनों का परिरक्षण कमजोर होता है, इसलिए प्रभावी नाभिकीय आवेश बढ़ता है।"
  },
  {
    hi:"[Fe(CN)₆]⁴⁻ में Fe की ऑक्सीकरण संख्या क्या है?",
    en:"What is the oxidation state of Fe in [Fe(CN)₆]⁴⁻?",
    hiOptions:["+1","+2","+3","+4"],
    enOptions:["+1","+2","+3","+4"],
    answer:1,
    why:"x + 6(-1) = -4, इसलिए x = +2."
  },
  {
    hi:"[Fe(CN)₆]⁴⁻ में Fe²⁺ का d इलेक्ट्रॉन विन्यास क्या है?",
    en:"What is the d-electron configuration of Fe²⁺ in [Fe(CN)₆]⁴⁻?",
    hiOptions:["d⁴","d⁵","d⁶","d⁸"],
    enOptions:["d⁴","d⁵","d⁶","d⁸"],
    answer:2,
    why:"Fe का परमाणु क्रमांक 26 है; Fe²⁺ का विन्यास 3d⁶ होता है।"
  },
  {
    hi:"मजबूत क्षेत्र लिगैंड का उदाहरण कौन-सा है?",
    en:"Which of the following is a strong-field ligand?",
    hiOptions:["I⁻","Br⁻","CN⁻","Cl⁻"],
    enOptions:["I⁻","Br⁻","CN⁻","Cl⁻"],
    answer:2,
    why:"CN⁻ स्पेक्ट्रोकेमिकल श्रेणी में मजबूत क्षेत्र लिगैंड है।"
  },
  {hi:"निम्न में से कौन-सी गैस ग्रीनहाउस गैस है?",
    en:"Which of the following is a greenhouse gas?",
    hiOptions:["ऑक्सीजन","नाइट्रोजन","कार्बन डाइऑक्साइड","हीलियम"],
    enOptions:["Oxygen","Nitrogen","Carbon dioxide","Helium"],
    answer:2,
    why:"CO₂ पृथ्वी के वायुमंडल में ऊष्मा अवशोषित करने वाली ग्रीनहाउस गैस है।"
  },
  {
    hi:"ओजोन का रासायनिक सूत्र क्या है?",
    en:"What is the chemical formula of ozone?",
    hiOptions:["O","O₂","O₃","O₄"],
    enOptions:["O","O₂","O₃","O₄"],
    answer:2,
    why:"ओजोन ऑक्सीजन का त्रिपरमाणुक अपररूप है।"
  },
  {
    hi:"अमोनिया का आकार कैसा होता है?",
    en:"What is the shape of ammonia molecule?",
    hiOptions:["रैखिक","त्रिकोणीय पिरामिडीय","चतुष्फलकीय","वर्ग समतलीय"],
    enOptions:["Linear","Trigonal pyramidal","Tetrahedral","Square planar"],
    answer:1,
    why:"NH₃ में एक lone pair और तीन bond pairs होते हैं।"
  },
  {
    hi:"BF₃ अणु की ज्यामिति क्या है?",
    en:"What is the geometry of BF₃ molecule?",
    hiOptions:["त्रिकोणीय समतलीय","पिरामिडीय","चतुष्फलकीय","रैखिक"],
    enOptions:["Trigonal planar","Pyramidal","Tetrahedral","Linear"],
    answer:0,
    why:"BF₃ में बोरॉन sp² संकरित होता है और ज्यामिति त्रिकोणीय समतलीय है।"
  },
  {
    hi:"कौन-सा ऑक्साइड उभयधर्मी है?",
    en:"Which oxide is amphoteric?",
    hiOptions:["Na₂O","CO₂","Al₂O₃","SO₂"],
    enOptions:["Na₂O","CO₂","Al₂O₃","SO₂"],
    answer:2,
    why:"Al₂O₃ अम्ल और क्षार दोनों के साथ अभिक्रिया करता है।"
  }
]);

console.log(
  "JEE Advanced Chemistry Questions:",
  getQuestionCount("JEE Advanced", "Chemistry")
);

addQuestions("JEE Advanced", "Mathematics", [

  // ALGEBRA

  {
    hi:"यदि α और β, x² - 5x + 6 = 0 के मूल हैं, तो α + β का मान क्या होगा?",
    en:"If α and β are roots of x² - 5x + 6 = 0, find α + β.",
    hiOptions:["2","3","5","6"],
    enOptions:["2","3","5","6"],
    answer:2,
    why:"द्विघात समीकरण में मूलों का योग = -b/a = 5."
  },
  {
    hi:"यदि α और β, x² - 7x + 10 = 0 के मूल हैं, तो αβ कितना होगा?",
    en:"If α and β are roots of x² - 7x + 10 = 0, find αβ.",
    hiOptions:["5","7","10","17"],
    enOptions:["5","7","10","17"],
    answer:2,
    why:"मूलों का गुणनफल = c/a = 10."
  },
  {
    hi:"i² का मान क्या है?",
    en:"What is the value of i²?",
    hiOptions:["1","-1","i","-i"],
    enOptions:["1","-1","i","-i"],
    answer:1,
    why:"काल्पनिक इकाई i के लिए i² = -1."
  },
  {
    hi:"(1 + i)² का मान क्या है?",
    en:"Find the value of (1 + i)².",
    hiOptions:["2i","2","1 + 2i","-2i"],
    enOptions:["2i","2","1 + 2i","-2i"],
    answer:0,
    why:"(1+i)² = 1 + 2i + i² = 2i."
  },
  {
    hi:"यदि किसी AP का पहला पद 3 और सार्व अंतर 2 है, तो दसवाँ पद क्या होगा?",
    en:"If the first term of an AP is 3 and common difference is 2, find the tenth term.",
    hiOptions:["19","20","21","23"],
    enOptions:["19","20","21","23"],
    answer:2,
    why:"aₙ = a + (n-1)d = 3 + 9×2 = 21."
  },
  {
    hi:"GP का पहला पद 2 और सार्व अनुपात 3 है। तीसरा पद क्या होगा?",
    en:"A GP has first term 2 and common ratio 3. Find the third term.",
    hiOptions:["6","9","18","27"],
    enOptions:["6","9","18","27"],
    answer:2,
    why:"a₃ = ar² = 2×3² = 18."
  },
  {
    hi:"1 + 2 + 3 + ... + 20 का योग कितना है?",
    en:"Find the sum 1 + 2 + 3 + ... + 20.",
    hiOptions:["190","200","210","220"],
    enOptions:["190","200","210","220"],
    answer:2,
    why:"n(n+1)/2 = 20×21/2 = 210."
  },
  {
    hi:"द्विपद प्रसार में (x + y)⁴ का मध्य पद कौन-सा है?",
    en:"Which is the middle term in the expansion of (x + y)⁴?",
    hiOptions:["4x³y","6x²y²","4xy³","x⁴"],
    enOptions:["4x³y","6x²y²","4xy³","x⁴"],
    answer:1,
    why:"पाँच पद होते हैं, तीसरा पद 6x²y² है।"
  },
  {
    hi:"यदि nCr = nC(n-r), तो यह किस गुण का उदाहरण है?",
    en:"The identity nCr = nC(n-r) represents which property?",
    hiOptions:["क्रमचय गुण","संयोजन की सममिति","वितरण गुण","लघुगणक नियम"],
    enOptions:["Permutation property","Symmetry of combinations","Distributive property","Logarithm rule"],
    answer:1,
    why:"nCr = nC(n-r) संयोजन का सममिति गुण है।"
  },
  {
    hi:"5 अलग-अलग वस्तुओं को कितने तरीकों से व्यवस्थित किया जा सकता है?",
    en:"In how many ways can 5 distinct objects be arranged?",
    hiOptions:["25","60","100","120"],
    enOptions:["25","60","100","120"],
    answer:3,
    why:"व्यवस्थाओं की संख्या 5! = 120 है।"
  },
  {
    hi:"एक पासे को फेंकने पर सम संख्या आने की प्रायिकता क्या है?",
    en:"What is the probability of getting an even number on a fair die?",
    hiOptions:["1/6","1/3","1/2","2/3"],
    enOptions:["1/6","1/3","1/2","2/3"],
    answer:2,
    why:"सम संख्याएँ 2, 4, 6 हैं। प्रायिकता = 3/6 = 1/2."
  },
  {
    hi:"दो सिक्के उछालने पर दोनों में चित आने की प्रायिकता क्या है?",
    en:"What is the probability of getting heads on both coins when two fair coins are tossed?",
    hiOptions:["1/2","1/3","1/4","3/4"],
    enOptions:["1/2","1/3","1/4","3/4"],
    answer:2,
    why:"संभावित परिणाम HH, HT, TH, TT हैं। अनुकूल परिणाम एक है।"
  },
  {
    hi:"यदि A और B स्वतंत्र घटनाएँ हैं, तो P(A∩B) क्या होगा?",
    en:"If A and B are independent events, what is P(A∩B)?",
    hiOptions:["P(A)+P(B)","P(A)P(B)","P(A)-P(B)","P(A)/P(B)"],
    enOptions:["P(A)+P(B)","P(A)P(B)","P(A)-P(B)","P(A)/P(B)"],
    answer:1,
    why:"स्वतंत्र घटनाओं के लिए संयुक्त प्रायिकता दोनों प्रायिकताओं का गुणनफल है।"
  },

  // MATRICES AND DETERMINANTS

  {
    hi:"2×2 इकाई मैट्रिक्स का सारणिक कितना होता है?",
    en:"What is the determinant of a 2×2 identity matrix?",
    hiOptions:["0","1","2","-1"],
    enOptions:["0","1","2","-1"],
    answer:1,
    why:"इकाई मैट्रिक्स का determinant 1 होता है।"
  },
  {
    hi:"यदि A = [[1,2],[3,4]], तो |A| कितना है?",
    en:"If A = [[1,2],[3,4]], find its determinant.",
    hiOptions:["-2","2","10","-10"],
    enOptions:["-2","2","10","-10"],
    answer:0,
    why:"|A| = 1×4 - 2×3 = -2."
  },
  {
    hi:"किस स्थिति में किसी वर्ग मैट्रिक्स का प्रतिलोम मौजूद होता है?",
    en:"When does a square matrix have an inverse?",
    hiOptions:["det(A)=0","det(A)≠0","सभी तत्व शून्य हों","केवल विकर्ण तत्व हों"],
    enOptions:["det(A)=0","det(A)≠0","All elements are zero","Only diagonal elements exist"],
    answer:1,
    why:"वर्ग मैट्रिक्स का inverse तभी मौजूद होता है जब determinant शून्य न हो।"
  },
  {
    hi:"यदि A एक 2×2 मैट्रिक्स है और det(A)=5, तो det(2A) कितना होगा?",
    en:"If A is a 2×2 matrix and det(A)=5, find det(2A).",
    hiOptions:["10","15","20","25"],
    enOptions:["10","15","20","25"],
    answer:2,
    why:"det(kA)=kⁿ det(A). यहाँ n=2, इसलिए 4×5=20."
  },
  {
    hi:"यदि A और B समान क्रम के वर्ग मैट्रिक्स हैं, तो det(AB) बराबर है:",
    en:"For square matrices A and B of the same order, det(AB) equals:",
    hiOptions:["det(A)+det(B)","det(A)det(B)","det(A)-det(B)","0"],
    enOptions:["det(A)+det(B)","det(A)det(B)","det(A)-det(B)","0"],
    answer:1,
    why:"सारणिक का गुणन नियम det(AB)=det(A)det(B) है।"
  },

  // CALCULUS

  {
    hi:"d/dx (x³) का मान क्या है?",
    en:"Find d/dx (x³).",
    hiOptions:["x²","2x","3x²","3x"],
    enOptions:["x²","2x","3x²","3x"],
    answer:2,
    why:"घात नियम के अनुसार d(xⁿ)/dx = nxⁿ⁻¹."
  },
  {
    hi:"d/dx (sin x) क्या है?",
    en:"Find the derivative of sin x.",
    hiOptions:["cos x","-cos x","sin x","-sin x"],
    enOptions:["cos x","-cos x","sin x","-sin x"],
    answer:0,
    why:"sin x का अवकलज cos x है।"
  },
  {
    hi:"d/dx (eˣ) क्या है?",
    en:"Find the derivative of eˣ.",
    hiOptions:["xeˣ","eˣ","1/eˣ","0"],
    enOptions:["xeˣ","eˣ","1/eˣ","0"],
    answer:1,
    why:"eˣ का अवकलज eˣ ही होता है।"
  },
  {
    hi:"d/dx (ln x) क्या है?",
    en:"Find the derivative of ln x.",
    hiOptions:["x","1/x","ln x","eˣ"],
    enOptions:["x","1/x","ln x","eˣ"],
    answer:1,
    why:"ln x का अवकलज 1/x है, जहाँ x > 0."
  },
  {
    hi:"यदि y = x² + 3x, तो x=2 पर dy/dx कितना होगा?",
    en:"If y = x² + 3x, find dy/dx at x=2.",
    hiOptions:["5","6","7","8"],
    enOptions:["5","6","7","8"],
    answer:2,
    why:"dy/dx = 2x+3. x=2 पर 7."
  },
  {
    hi:"∫ x² dx का मान क्या है?",
    en:"Evaluate ∫ x² dx.",
    hiOptions:["x³/3 + C","2x + C","x²/2 + C","3x² + C"],
    enOptions:["x³/3 + C","2x + C","x²/2 + C","3x² + C"],
    answer:0,
    why:"∫xⁿdx = xⁿ⁺¹/(n+1)+C."
  },
  {
    hi:"∫ cos x dx का मान क्या है?",
    en:"Evaluate ∫ cos x dx.",
    hiOptions:["-sin x + C","sin x + C","cos x + C","-cos x + C"],
    enOptions:["-sin x + C","sin x + C","cos x + C","-cos x + C"],
    answer:1,
    why:"cos x का समाकलन sin x + C है।"
  },
  {
    hi:"∫₀¹ x dx का मान क्या है?",
    en:"Evaluate the definite integral ∫₀¹ x dx.",
    hiOptions:["1/4","1/2","1","2"],
    enOptions:["1/4","1/2","1","2"],
    answer:1,
    why:"[x²/2]₀¹ = 1/2."
  },
  {
    hi:"यदि f'(x)>0 किसी अंतराल में हो, तो फलन कैसा होता है?",
    en:"If f'(x)>0 in an interval, the function is:",
    hiOptions:["घटता हुआ","बढ़ता हुआ","स्थिर","अपरिभाषित"],
    enOptions:["Decreasing","Increasing","Constant","Undefined"],
    answer:1,
    why:"धनात्मक अवकलज उस अंतराल में फलन के बढ़ने को दर्शाता है।"
  },
  {
    hi:"फलन f(x)=x² का न्यूनतम मान क्या है?",
    en:"What is the minimum value of f(x)=x²?",
    hiOptions:["-1","0","1","2"],
    enOptions:["-1","0","1","2"],
    answer:1,
    why:"वास्तविक x के लिए x² ≥ 0, इसलिए न्यूनतम मान 0 है।"
  },
  {
    hi:"यदि f'(a)=0 और f''(a)>0 हो, तो x=a पर क्या होगा?",
    en:"If f'(a)=0 and f''(a)>0, what occurs at x=a?",
    hiOptions:["स्थानीय अधिकतम","स्थानीय न्यूनतम","अनंत","कोई निष्कर्ष नहीं"],
    enOptions:["Local maximum","Local minimum","Infinity","No conclusion"],
    answer:1,
    why:"द्वितीय अवकलज परीक्षण के अनुसार स्थानीय न्यूनतम होता है।"
  },
  {
    hi:"d/dx (tan x) क्या है?",
    en:"Find the derivative of tan x.",
    hiOptions:["sec²x","cosec²x","-sec²x","cot x"],
    enOptions:["sec²x","cosec²x","-sec²x","cot x"],
    answer:0,
    why:"tan x का अवकलज sec²x है।"
  },
  {
    hi:"यदि y = x sin x, तो dy/dx क्या होगा?",
    en:"If y = x sin x, find dy/dx.",
    hiOptions:["sin x + x cos x","x cos x","sin x - x cos x","cos x"],
    enOptions:["sin x + x cos x","x cos x","sin x - x cos x","cos x"],
    answer:0,
    why:"गुणन नियम से dy/dx = sin x + x cos x."
  },
  {
    hi:"∫ 1/x dx का मान क्या है?",
    en:"Evaluate ∫ 1/x dx.",
    hiOptions:["x + C","ln|x| + C","1/x² + C","eˣ + C"],
    enOptions:["x + C","ln|x| + C","1/x² + C","eˣ + C"],
    answer:1,
    why:"∫1/x dx = ln|x| + C."
  },
  {
    hi:"∫₀π sin x dx का मान कितना है?",
    en:"Evaluate ∫₀π sin x dx.",
    hiOptions:["0","1","2","π"],
    enOptions:["0","1","2","π"],
    answer:2,
    why:"[-cos x]₀π = 1 - (-1) = 2."
  },

  // COORDINATE GEOMETRY

  {
    hi:"बिंदुओं (0,0) और (3,4) के बीच दूरी कितनी है?",
    en:"Find the distance between (0,0) and (3,4).",
    hiOptions:["3","4","5","7"],
    enOptions:["3","4","5","7"],
    answer:2,
    why:"दूरी = √(3²+4²) = 5."
  },
  {
    hi:"बिंदुओं (2,4) और (6,8) का मध्यबिंदु क्या है?",
    en:"Find the midpoint of (2,4) and (6,8).",
    hiOptions:["(3,5)","(4,6)","(5,7)","(8,12)"],
    enOptions:["(3,5)","(4,6)","(5,7)","(8,12)"],
    answer:1,
    why:"मध्यबिंदु = ((2+6)/2,(4+8)/2) = (4,6)."
  },
  {
    hi:"वृत्त x² + y² = 25 की त्रिज्या कितनी है?",
    en:"Find the radius of the circle x² + y² = 25.",
    hiOptions:["3","4","5","25"],
    enOptions:["3","4","5","25"],
    answer:2,
    why:"मानक समीकरण x²+y²=r² है, इसलिए r=5."
  },
  {
    hi:"रेखा y = 3x + 2 की ढाल क्या है?",
    en:"Find the slope of the line y = 3x + 2.",
    hiOptions:["2","3","-3","1/3"],
    enOptions:["2","3","-3","1/3"],
    answer:1,
    why:"y=mx+c में ढाल m होती है।"
  },
  {
    hi:"दो लंबवत रेखाओं की ढालों का गुणनफल क्या होता है?",
    en:"What is the product of slopes of two perpendicular lines?",
    hiOptions:["0","1","-1","2"],
    enOptions:["0","1","-1","2"],
    answer:2,
    why:"दोनों ढालें परिभाषित होने पर m₁m₂ = -1."
  },
  {
    hi:"परवलय y² = 4ax का फोकस कहाँ होता है?",
    en:"Where is the focus of the parabola y² = 4ax?",
    hiOptions:["(a,0)","(0,a)","(-a,0)","(0,-a)"],
    enOptions:["(a,0)","(0,a)","(-a,0)","(0,-a)"],
    answer:0,
    why:"मानक परवलय y²=4ax का फोकस (a,0) होता है।"
  },
  {
    hi:"दीर्घवृत्त x²/a² + y²/b² = 1 में यदि a>b हो, तो प्रमुख अक्ष किस दिशा में होता है?",
    en:"For the ellipse x²/a² + y²/b² = 1 with a>b, the major axis lies along:",
    hiOptions:["Y-अक्ष","X-अक्ष","दोनों","कोई नहीं"],
    enOptions:["Y-axis","X-axis","Both","Neither"],
    answer:1,
    why:"बड़े हर वाला पद x²/a² है, इसलिए प्रमुख अक्ष X-अक्ष के समानांतर है।"
  },
  {
    hi:"अतिपरवलय x²/a² - y²/b² = 1 का अनुप्रस्थ अक्ष किस दिशा में होता है?",
    en:"The transverse axis of x²/a² - y²/b² = 1 lies along:",
    hiOptions:["X-अक्ष","Y-अक्ष","रेखा y=x","रेखा y=-x"],
    enOptions:["X-axis","Y-axis","Line y=x","Line y=-x"],
    answer:0,
    why:"इस मानक अतिपरवलय का अनुप्रस्थ अक्ष X-अक्ष के along होता है।"
  },

  // TRIGONOMETRY

  {
    hi:"sin²θ + cos²θ का मान क्या है?",
    en:"What is the value of sin²θ + cos²θ?",
    hiOptions:["0","1","2","tan θ"],
    enOptions:["0","1","2","tan θ"],
    answer:1,
    why:"यह मूल त्रिकोणमितीय सर्वसमिका है।"
  },
  {
    hi:"tan 45° का मान क्या है?",
    en:"What is the value of tan 45°?",
    hiOptions:["0","1","√3","1/√3"],
    enOptions:["0","1","√3","1/√3"],
    answer:1,
    why:"tan 45° = 1."
  },
  {
    hi:"cos 60° का मान क्या है?",
    en:"What is the value of cos 60°?",
    hiOptions:["1","1/2","√3/2","0"],
    enOptions:["1","1/2","√3/2","0"],
    answer:1,
    why:"cos 60° = 1/2."
  },
  {
    hi:"sin 30° का मान क्या है?",
    en:"What is the value of sin 30°?",
    hiOptions:["1/2","√3/2","1","0"],
    enOptions:["1/2","√3/2","1","0"],
    answer:0,
    why:"sin 30° = 1/2."
  },
  {
    hi:"1 + tan²θ किसके बराबर है?",
    en:"What is 1 + tan²θ equal to?",
    hiOptions:["cosec²θ","sec²θ","cot²θ","sin²θ"],
    enOptions:["cosec²θ","sec²θ","cot²θ","sin²θ"],
    answer:1,
    why:"त्रिकोणमितीय सर्वसमिका 1+tan²θ = sec²θ है।"
  },

  // VECTORS AND 3D GEOMETRY

  {
    hi:"दो सदिशों का डॉट गुणनफल क्या देता है?",
    en:"What does the dot product of two vectors give?",
    hiOptions:["सदिश","अदिश","मैट्रिक्स","मैट्रिक्स का सारणिक"],
    enOptions:["Vector","Scalar","Matrix","Determinant"],
    answer:1,
    why:"डॉट गुणनफल A·B = |A||B|cosθ एक अदिश राशि है।"
  },
  {
    hi:"दो सदिशों का क्रॉस गुणनफल किस प्रकार की राशि है?",
    en:"What type of quantity is the cross product of two vectors?",
    hiOptions:["अदिश","सदिश","केवल संख्या","कोण"],
    enOptions:["Scalar","Vector","Only a number","Angle"],
    answer:1,
    why:"क्रॉस गुणनफल A×B एक सदिश होता है।"
  },
  {
    hi:"यदि दो सदिश परस्पर लंबवत हों, तो उनका डॉट गुणनफल कितना होगा?",
    en:"If two vectors are perpendicular, what is their dot product?",
    hiOptions:["1","-1","0","अनंत"],
    enOptions:["1","-1","0","Infinity"],
    answer:2,
    why:"A·B = |A||B|cos90° = 0."
  },
  {
    hi:"यदि दो सदिश समानांतर हों, तो उनके क्रॉस गुणनफल का परिमाण कितना होगा?",
    en:"If two vectors are parallel, what is the magnitude of their cross product?",
    hiOptions:["AB","0","A+B","A-B"],
    enOptions:["AB","0","A+B","A-B"],
    answer:1,
    why:"A×B = AB sin0° = 0."
  },
  {
    hi:"बिंदु (1,2,3) और (1,2,7) के बीच दूरी कितनी है?",
    en:"Find the distance between (1,2,3) and (1,2,7).",
    hiOptions:["2","3","4","5"],
    enOptions:["2","3","4","5"],
    answer:2,
    why:"दूरी = √[(0)²+(0)²+(4)²] = 4."
  },
  {
    hi:"त्रिविमीय अंतरिक्ष में मूल बिंदु से (2,3,6) की दूरी कितनी है?",
    en:"Find the distance of (2,3,6) from the origin in 3D space.",
    hiOptions:["5","6","7","√41"],
    enOptions:["5","6","7","√41"],
    answer:2,
    why:"दूरी = √(2²+3²+6²) = √49 = 7."
  },
  {
    hi:"यदि सदिश a = 2i + 3j है, तो इसका परिमाण क्या है?",
    en:"If vector a = 2i + 3j, find its magnitude.",
    hiOptions:["5","√13","√5","13"],
    enOptions:["5","√13","√5","13"],
    answer:1,
    why:"|a| = √(2²+3²) = √13."
  },
  {
    hi:"दो सदिशों के बीच कोण θ है। उनका डॉट गुणनफल किसके बराबर है?",
    en:"If the angle between two vectors is θ, their dot product is:",
    hiOptions:["AB sinθ","AB cosθ","A+B","A-B"],
    enOptions:["AB sinθ","AB cosθ","A+B","A-B"],
    answer:1,
    why:"A·B = |A||B|cosθ."
  },

  // LIMITS AND FUNCTIONS

  {
    hi:"lim x→0 (sin x)/x का मान क्या है?",
    en:"Evaluate lim x→0 (sin x)/x.",
    hiOptions:["0","1","∞","-1"],
    enOptions:["0","1","∞","-1"],
    answer:1,
    why:"यह एक मानक सीमा है जिसका मान 1 है।"
  },
  {
    hi:"lim x→0 (1-cos x)/x² का मान क्या है?",
    en:"Evaluate lim x→0 (1-cos x)/x².",
    hiOptions:["0","1/2","1","2"],
    enOptions:["0","1/2","1","2"],
    answer:1,
    why:"मानक सीमा के अनुसार इसका मान 1/2 है।"
  },
  {
    hi:"फलन f(x)=|x|, x=0 पर कैसा है?",
    en:"What is the nature of f(x)=|x| at x=0?",
    hiOptions:["अवकलनीय","सतत लेकिन अवकलनीय नहीं","असतत","अनंत"],
    enOptions:["Differentiable","Continuous but not differentiable","Discontinuous","Infinite"],
    answer:1,
    why:"x=0 पर बायाँ और दायाँ अवकलज अलग हैं, पर फलन सतत है।"
  },
  {
    hi:"यदि f(x)=x³, तो x=1 पर f'(x) कितना होगा?",
    en:"If f(x)=x³, find f'(1).",
    hiOptions:["1","2","3","4"],
    enOptions:["1","2","3","4"],
    answer:2,
    why:"f'(x)=3x², इसलिए f'(1)=3."
  },
  {
    hi:"∫₀² 2x dx का मान क्या है?",
    en:"Evaluate ∫₀² 2x dx.",
    hiOptions:["2","4","6","8"],
    enOptions:["2","4","6","8"],
    answer:1,
    why:"[x²]₀² = 4."
  }
]);

console.log(
  "JEE Advanced Mathematics Questions:",
  getQuestionCount("JEE Advanced", "Mathematics")
);

addQuestions("JEE Main", "Chemistry", [

  // PHYSICAL CHEMISTRY (1–17)

  {
    hi:"एक मोल में कणों की संख्या कितनी होती है?",
    en:"How many particles are present in one mole?",
    hiOptions:["6.022 × 10²³","3.011 × 10²³","6.022 × 10²²","1.66 × 10⁻²⁴"],
    enOptions:["6.022 × 10²³","3.011 × 10²³","6.022 × 10²²","1.66 × 10⁻²⁴"],
    answer:0,
    why:"एक मोल में एवोगैड्रो संख्या 6.022 × 10²³ कण होते हैं।"
  },
  {
    hi:"आदर्श गैस समीकरण कौन-सा है?",
    en:"Which is the ideal gas equation?",
    hiOptions:["PV = nRT","P = nVRT","PV = RT/n","PT = nRV"],
    enOptions:["PV = nRT","P = nVRT","PV = RT/n","PT = nRV"],
    answer:0,
    why:"आदर्श गैस का समीकरण PV = nRT है।"
  },
  {
    hi:"एक आदर्श गैस के समतापी परिवर्तन में आंतरिक ऊर्जा में परिवर्तन कितना होता है?",
    en:"What is the change in internal energy during an isothermal process for an ideal gas?",
    hiOptions:["शून्य","धनात्मक","ऋणात्मक","अनंत"],
    enOptions:["Zero","Positive","Negative","Infinite"],
    answer:0,
    why:"आदर्श गैस की आंतरिक ऊर्जा केवल तापमान पर निर्भर करती है।"
  },
  {
    hi:"pH = 3 वाले विलयन में H⁺ आयन की सांद्रता कितनी है?",
    en:"What is the H⁺ concentration in a solution of pH 3?",
    hiOptions:["10⁻³ M","10⁻⁷ M","10³ M","10⁻¹⁴ M"],
    enOptions:["10⁻³ M","10⁻⁷ M","10³ M","10⁻¹⁴ M"],
    answer:0,
    why:"pH = -log[H⁺], इसलिए [H⁺] = 10⁻³ M."
  },
  {
    hi:"298 K पर शुद्ध जल का pH लगभग कितना होता है?",
    en:"What is the approximate pH of pure water at 298 K?",
    hiOptions:["1","5","7","14"],
    enOptions:["1","5","7","14"],
    answer:2,
    why:"298 K पर शुद्ध जल उदासीन होता है और उसका pH लगभग 7 है।"
  },
  {
    hi:"प्रथम कोटि अभिक्रिया के वेग स्थिरांक की इकाई क्या है?",
    en:"What is the unit of the rate constant for a first-order reaction?",
    hiOptions:["mol L⁻¹ s⁻¹","s⁻¹","L mol⁻¹ s⁻¹","mol² L⁻² s⁻¹"],
    enOptions:["mol L⁻¹ s⁻¹","s⁻¹","L mol⁻¹ s⁻¹","mol² L⁻² s⁻¹"],
    answer:1,
    why:"प्रथम कोटि अभिक्रिया के लिए k की इकाई समय का व्युत्क्रम होती है।"
  },
  {
    hi:"प्रथम कोटि अभिक्रिया का अर्ध-आयुकाल किस पर निर्भर करता है?",
    en:"The half-life of a first-order reaction depends on:",
    hiOptions:["प्रारंभिक सांद्रता","वेग स्थिरांक","दाब ही केवल","आयतन ही केवल"],
    enOptions:["Initial concentration","Rate constant","Only pressure","Only volume"],
    answer:1,
    why:"t½ = 0.693/k, इसलिए यह वेग स्थिरांक पर निर्भर करता है।"
  },
  {
    hi:"उत्प्रेरक अभिक्रिया में क्या परिवर्तन करता है?",
    en:"What does a catalyst change in a reaction?",
    hiOptions:["सक्रियण ऊर्जा","संतुलन स्थिरांक","अभिक्रिया की कुल एन्थैल्पी","परमाणु संख्या"],
    enOptions:["Activation energy","Equilibrium constant","Overall enthalpy change","Atomic number"],
    answer:0,
    why:"उत्प्रेरक कम सक्रियण ऊर्जा वाला वैकल्पिक मार्ग प्रदान करता है।"
  },
  {
    hi:"ऊष्माक्षेपी अभिक्रिया के लिए ΔH का मान कैसा होता है?",
    en:"What is the sign of ΔH for an exothermic reaction?",
    hiOptions:["धनात्मक","ऋणात्मक","शून्य हमेशा","अनंत"],
    enOptions:["Positive","Negative","Always zero","Infinite"],
    answer:1,
    why:"ऊष्माक्षेपी अभिक्रिया में ऊष्मा निकलती है, इसलिए ΔH ऋणात्मक होता है।"
  },
  {
    hi:"किसी विलयन की मोलरता किसके बराबर होती है?",
    en:"Molarity of a solution is equal to:",
    hiOptions:["विलेय के मोल / विलयन का आयतन (L)","विलायक का द्रव्यमान / मोल","विलेय का द्रव्यमान × आयतन","मोल × तापमान"],
    enOptions:["Moles of solute / volume of solution (L)","Mass of solvent / moles","Mass of solute × volume","Moles × temperature"],
    answer:0,
    why:"M = विलेय के मोल / विलयन का आयतन लीटर में।"
  },
  {
    hi:"समान तापमान पर परासरण दाब किसके समानुपाती होता है?",
    en:"At the same temperature, osmotic pressure is proportional to:",
    hiOptions:["मोलर सांद्रता","केवल रंग","पात्र का आकार","केवल दाब"],
    enOptions:["Molar concentration","Colour only","Container size","Pressure only"],
    answer:0,
    why:"वान्ट हॉफ समीकरण π = CRT है।"
  },
  {
    hi:"आदर्श विलयन किस नियम का पालन करता है?",
    en:"An ideal solution obeys which law?",
    hiOptions:["राउल्ट का नियम","चार्ल्स का नियम","फैराडे का नियम","हेस का नियम"],
    enOptions:["Raoult's law","Charles' law","Faraday's law","Hess's law"],
    answer:0,
    why:"आदर्श विलयन सभी संघटन पर राउल्ट के नियम का पालन करता है।"
  },
  {
    hi:"गैल्वैनिक सेल में ऑक्सीकरण कहाँ होता है?",
    en:"Where does oxidation occur in a galvanic cell?",
    hiOptions:["कैथोड","एनोड","लवण सेतु","इलेक्ट्रोलाइट में हर जगह"],
    enOptions:["Cathode","Anode","Salt bridge","Everywhere in electrolyte"],
    answer:1,
    why:"गैल्वैनिक सेल में एनोड पर ऑक्सीकरण होता है।"
  },
  {
    hi:"फैराडे नियतांक का लगभग मान क्या है?",
    en:"What is the approximate value of the Faraday constant?",
    hiOptions:["96500 C mol⁻¹","8.314 J mol⁻¹ K⁻¹","6.022 × 10²³","1.38 × 10⁻²³"],
    enOptions:["96500 C mol⁻¹","8.314 J mol⁻¹ K⁻¹","6.022 × 10²³","1.38 × 10⁻²³"],
    answer:0,
    why:"एक मोल इलेक्ट्रॉनों का आवेश लगभग 96500 कूलॉम होता है।"
  },
  {
    hi:"किसी तत्व की ऑक्सीकरण संख्या मुक्त अवस्था में कितनी होती है?",
    en:"What is the oxidation number of an element in its free state?",
    hiOptions:["+1","-1","0","+2"],
    enOptions:["+1","-1","0","+2"],
    answer:2,
    why:"मुक्त तत्व जैसे H₂, O₂ और Na की ऑक्सीकरण संख्या शून्य होती है।"
  },
  {
    hi:"यदि किसी अभिक्रिया का ΔG ऋणात्मक है, तो वह किस प्रकार की है?",
    en:"If ΔG is negative for a reaction, the reaction is:",
    hiOptions:["स्वतःस्फूर्त","अस्वतःस्फूर्त","संतुलन पर अनिवार्य","असंभव"],
    enOptions:["Spontaneous","Non-spontaneous","Necessarily at equilibrium","Impossible"],
    answer:0,
    why:"स्थिर ताप और दाब पर ΔG < 0 स्वतःस्फूर्त प्रक्रिया को दर्शाता है।"
  },
  {
    hi:"क्वांटम संख्या n किसका निर्धारण करती है?",
    en:"What does the quantum number n primarily determine?",
    hiOptions:["मुख्य ऊर्जा स्तर और कक्षक का आकार","केवल स्पिन","केवल अभिविन्यास","केवल चुंबकीय गुण"],
    enOptions:["Principal energy level and orbital size","Spin only","Orientation only","Magnetic property only"],
    answer:0,
    why:"मुख्य क्वांटम संख्या n ऊर्जा स्तर और कक्षक के आकार से संबंधित है।"
  },

  // ORGANIC CHEMISTRY (18–34)

  {
    hi:"मीथेन का आणविक सूत्र क्या है?",
    en:"What is the molecular formula of methane?",
    hiOptions:["CH₄","C₂H₆","C₂H₄","C₂H₂"],
    enOptions:["CH₄","C₂H₆","C₂H₄","C₂H₂"],
    answer:0,
    why:"मीथेन सबसे सरल एल्केन है और इसका सूत्र CH₄ है।"
  },
  {
    hi:"एल्केन का सामान्य सूत्र क्या है?",
    en:"What is the general formula of alkanes?",
    hiOptions:["CₙH₂ₙ","CₙH₂ₙ₊₂","CₙH₂ₙ₋₂","CₙHₙ"],
    enOptions:["CₙH₂ₙ","CₙH₂ₙ₊₂","CₙH₂ₙ₋₂","CₙHₙ"],
    answer:1,
    why:"खुली शृंखला वाले संतृप्त एल्केन का सामान्य सूत्र CₙH₂ₙ₊₂ है।"
  },
  {
    hi:"एथीन में कार्बन-कार्बन बंध किस प्रकार का होता है?",
    en:"What type of carbon-carbon bond is present in ethene?",
    hiOptions:["एकल","द्वि","त्रि","आयनिक"],
    enOptions:["Single","Double","Triple","Ionic"],
    answer:1,
    why:"एथीन में C=C द्विबंध होता है।"
  },
  {
    hi:"एथाइन में कार्बन का संकरण क्या होता है?",
    en:"What is the hybridisation of carbon in ethyne?",
    hiOptions:["sp","sp²","sp³","dsp²"],
    enOptions:["sp","sp²","sp³","dsp²"],
    answer:0,
    why:"एथाइन में प्रत्येक कार्बन sp संकरित होता है।"
  },
  {
    hi:"बेंजीन का आणविक सूत्र क्या है?",
    en:"What is the molecular formula of benzene?",
    hiOptions:["C₆H₆","C₆H₁₂","C₆H₁₄","C₅H₆"],
    enOptions:["C₆H₆","C₆H₁₂","C₆H₁₄","C₅H₆"],
    answer:0,
    why:"बेंजीन एक सुगंधित हाइड्रोकार्बन है जिसका सूत्र C₆H₆ है।"
  },
  {
    hi:"निम्न में से सबसे अधिक अम्लीय कौन है?",
    en:"Which of the following is the most acidic?",
    hiOptions:["एथेनॉल","फिनॉल","एथेन","ईथर"],
    enOptions:["Ethanol","Phenol","Ethane","Ether"],
    answer:1,
    why:"फिनॉक्साइड आयन अनुनाद द्वारा स्थिर होता है, इसलिए फिनॉल अधिक अम्लीय है।"
  },
  {
    hi:"एल्डिहाइड का क्रियात्मक समूह कौन-सा है?",
    en:"Which is the functional group of an aldehyde?",
    hiOptions:["-OH","-CHO","-COOH","-O-"],
    enOptions:["-OH","-CHO","-COOH","-O-"],
    answer:1,
    why:"एल्डिहाइड में -CHO क्रियात्मक समूह होता है।"
  },
  {
    hi:"कीटोन का क्रियात्मक समूह कौन-सा है?",
    en:"Which functional group is present in ketones?",
    hiOptions:["-CO-","-CHO","-COOH","-NH₂"],
    enOptions:["-CO-","-CHO","-COOH","-NH₂"],
    answer:0,
    why:"कीटोन में कार्बोनिल समूह दो कार्बन समूहों के बीच होता है।"
  },
  {
    hi:"कार्बोक्सिलिक अम्ल का क्रियात्मक समूह क्या है?",
    en:"What is the functional group of carboxylic acids?",
    hiOptions:["-OH","-COOH","-CHO","-NH₂"],
    enOptions:["-OH","-COOH","-CHO","-NH₂"],
    answer:1,
    why:"कार्बोक्सिलिक अम्ल में -COOH समूह होता है।"
  },
  {
    hi:"SN2 अभिक्रिया में न्यूक्लियोफाइल किस दिशा से आक्रमण करता है?",
    en:"From which direction does a nucleophile attack in an SN2 reaction?",
    hiOptions:["सामने से","पीछे की ओर से","किसी भी दिशा से समान रूप से","आक्रमण नहीं करता"],
    enOptions:["Front side","Back side","Equally from any direction","No attack occurs"],
    answer:1,
    why:"SN2 अभिक्रिया में backside attack होता है और विन्यास का उलटाव होता है।"
  },
  {
    hi:"कार्बोकैटायन की स्थिरता का सामान्य क्रम क्या है?",
    en:"What is the usual stability order of simple alkyl carbocations?",
    hiOptions:["3° > 2° > 1° > CH₃⁺","1° > 2° > 3° > CH₃⁺","CH₃⁺ > 1° > 2° > 3°","2° > 1° > 3° > CH₃⁺"],
    enOptions:["3° > 2° > 1° > CH₃⁺","1° > 2° > 3° > CH₃⁺","CH₃⁺ > 1° > 2° > 3°","2° > 1° > 3° > CH₃⁺"],
    answer:0,
    why:"सामान्य एल्किल कार्बोकैटायन में हाइपरसंयुग्मन और +I प्रभाव के कारण 3° सबसे स्थिर होता है।"
  },
  {
    hi:"मार्कोनीकॉफ नियम किसके योग पर लागू होता है?",
    en:"Markovnikov's rule applies to the addition of which reagent?",
    hiOptions:["HX का असममित एल्कीन पर योग","O₂ का योग","NaCl का योग","H₂O₂ का अपघटन"],
    enOptions:["Addition of HX to an unsymmetrical alkene","Addition of O₂","Addition of NaCl","Decomposition of H₂O₂"],
    answer:0,
    why:"मार्कोनीकॉफ नियम असममित एल्कीन पर HX के योग की दिशा बताता है।"
  },
  {
    hi:"टॉलेंस अभिकर्मक किसकी पहचान के लिए प्रयोग होता है?",
    en:"Tollens' reagent is used to identify:",
    hiOptions:["एल्डिहाइड","एल्केन","ईथर","एल्काइन"],
    enOptions:["Aldehydes","Alkanes","Ethers","Alkynes"],
    answer:0,
    why:"एल्डिहाइड टॉलेंस अभिकर्मक को अपचयित करके सिल्वर मिरर दे सकता है।"
  },
  {
    hi:"आयोडोफॉर्म परीक्षण में पीले रंग का कौन-सा अवक्षेप बनता है?",
    en:"Which yellow precipitate is formed in the iodoform test?",
    hiOptions:["CHI₃","CHCl₃","CCl₄","CH₄"],
    enOptions:["CHI₃","CHCl₃","CCl₄","CH₄"],
    answer:0,
    why:"आयोडोफॉर्म परीक्षण में पीला अवक्षेप CHI₃ बनता है।"
  },
  {
    hi:"पॉलिमराइजेशन में छोटे अणु मिलकर क्या बनाते हैं?",
    en:"In polymerisation, small molecules combine to form:",
    hiOptions:["पॉलिमर","धातु","लवण","अम्ल"],
    enOptions:["Polymers","Metals","Salts","Acids"],
    answer:0,
    why:"मोनोमर इकाइयाँ जुड़कर बड़े अणु अर्थात पॉलिमर बनाती हैं।"
  },
  {
    hi:"प्राथमिक ऐमीन का क्रियात्मक समूह कौन-सा है?",
    en:"What is the functional group of a primary amine?",
    hiOptions:["-NH₂","-NO₂","-COOH","-CHO"],
    enOptions:["-NH₂","-NO₂","-COOH","-CHO"],
    answer:0,
    why:"प्राथमिक ऐमीन में -NH₂ समूह होता है।"
  },
  {
    hi:"ग्लूकोज किस प्रकार का कार्बोहाइड्रेट है?",
    en:"What type of carbohydrate is glucose?",
    hiOptions:["मोनोसैकराइड","डाइसैकराइड","पॉलीसैकराइड","प्रोटीन"],
    enOptions:["Monosaccharide","Disaccharide","Polysaccharide","Protein"],
    answer:0,
    why:"ग्लूकोज एक सरल मोनोसैकराइड है।"
  },

  // INORGANIC CHEMISTRY (35–50)

  {
    hi:"आधुनिक आवर्त सारणी किस आधार पर व्यवस्थित है?",
    en:"The modern periodic table is arranged according to:",
    hiOptions:["परमाणु द्रव्यमान","परमाणु संख्या","न्यूट्रॉन संख्या","घनत्व"],
    enOptions:["Atomic mass","Atomic number","Number of neutrons","Density"],
    answer:1,
    why:"आधुनिक आवर्त नियम परमाणु संख्या पर आधारित है।"
  },
  {
    hi:"आवर्त में बाएँ से दाएँ जाने पर सामान्यतः परमाणु त्रिज्या क्या होती है?",
    en:"What generally happens to atomic radius from left to right across a period?",
    hiOptions:["बढ़ती है","घटती है","समान रहती है","पहले शून्य होती है"],
    enOptions:["Increases","Decreases","Remains constant","First becomes zero"],
    answer:1,
    why:"प्रभावी नाभिकीय आवेश बढ़ने से परमाणु त्रिज्या सामान्यतः घटती है।"
  },
  {
    hi:"सबसे अधिक विद्युतऋणात्मक तत्व कौन-सा है?",
    en:"Which is the most electronegative element?",
    hiOptions:["ऑक्सीजन","क्लोरीन","फ्लोरीन","नाइट्रोजन"],
    enOptions:["Oxygen","Chlorine","Fluorine","Nitrogen"],
    answer:2,
    why:"फ्लोरीन सबसे अधिक विद्युतऋणात्मक तत्व है।"
  },
  {
    hi:"निष्क्रिय गैसों के बाहरी कोश में सामान्यतः कितने इलेक्ट्रॉन होते हैं?",
    en:"How many electrons are generally present in the valence shell of noble gases?",
    hiOptions:["2 या 8","1","3","5"],
    enOptions:["2 or 8","1","3","5"],
    answer:0,
    why:"हीलियम में 2 और अन्य सामान्य निष्क्रिय गैसों में 8 संयोजक इलेक्ट्रॉन होते हैं।"
  },
  {
    hi:"NaCl में किस प्रकार का बंध पाया जाता है?",
    en:"What type of bond is present in NaCl?",
    hiOptions:["सहसंयोजक","आयनिक","धात्विक","हाइड्रोजन"],
    enOptions:["Covalent","Ionic","Metallic","Hydrogen"],
    answer:1,
    why:"NaCl में Na⁺ और Cl⁻ आयनों के बीच आयनिक बंध होता है।"
  },
  {
    hi:"BF₃ अणु की आकृति क्या है?",
    en:"What is the shape of BF₃ molecule?",
    hiOptions:["त्रिकोणीय समतलीय","चतुष्फलकीय","पिरामिडीय","रैखिक"],
    enOptions:["Trigonal planar","Tetrahedral","Pyramidal","Linear"],
    answer:0,
    why:"BF₃ में बोरॉन sp² संकरित है और आकृति त्रिकोणीय समतलीय है।"
  },
  {
    hi:"CH₄ अणु की आकृति क्या है?",
    en:"What is the shape of CH₄ molecule?",
    hiOptions:["रैखिक","वर्ग समतलीय","चतुष्फलकीय","त्रिकोणीय समतलीय"],
    enOptions:["Linear","Square planar","Tetrahedral","Trigonal planar"],
    answer:2,
    why:"CH₄ में कार्बन sp³ संकरित होता है और आकृति चतुष्फलकीय है।"
  },
  {
    hi:"H₂O अणु की आकृति कैसी होती है?",
    en:"What is the shape of the H₂O molecule?",
    hiOptions:["रैखिक","मुड़ी हुई (V-shaped)","त्रिकोणीय समतलीय","चतुष्फलकीय"],
    enOptions:["Linear","Bent (V-shaped)","Trigonal planar","Tetrahedral"],
    answer:1,
    why:"ऑक्सीजन पर दो lone pairs होने से H₂O की आकृति मुड़ी हुई होती है।"
  },
  {
    hi:"ऑक्सीजन की सामान्य ऑक्सीकरण अवस्था क्या है?",
    en:"What is the usual oxidation state of oxygen?",
    hiOptions:["+1","-1","-2","+2"],
    enOptions:["+1","-1","-2","+2"],
    answer:2,
    why:"अधिकांश यौगिकों में ऑक्सीजन की ऑक्सीकरण अवस्था -2 होती है।"
  },
  {
    hi:"KMnO₄ में Mn की ऑक्सीकरण संख्या कितनी है?",
    en:"What is the oxidation number of Mn in KMnO₄?",
    hiOptions:["+2","+4","+6","+7"],
    enOptions:["+2","+4","+6","+7"],
    answer:3,
    why:"(+1) + x + 4(-2) = 0, इसलिए x = +7."
  },
  {
    hi:"[Fe(CN)₆]⁴⁻ में Fe की ऑक्सीकरण संख्या क्या है?",
    en:"What is the oxidation state of Fe in [Fe(CN)₆]⁴⁻?",
    hiOptions:["+1","+2","+3","+4"],
    enOptions:["+1","+2","+3","+4"],
    answer:1,
    why:"x + 6(-1) = -4, इसलिए Fe की ऑक्सीकरण संख्या +2 है।"
  },
  {
    hi:"संक्रमण तत्वों में रंगीन आयन बनने का एक प्रमुख कारण क्या है?",
    en:"What is a major reason for the formation of coloured ions by transition elements?",
    hiOptions:["d-d संक्रमण","केवल s-s संक्रमण","नाभिक का टूटना","इलेक्ट्रॉन की अनुपस्थिति"],
    enOptions:["d-d transitions","Only s-s transitions","Nuclear fission","Absence of electrons"],
    answer:0,
    why:"अपूर्ण d-कक्षक वाले आयनों में d-d संक्रमण दृश्य प्रकाश का अवशोषण कर सकता है।"
  },
  {
    hi:"लैंथेनाइड संकुचन का मुख्य कारण क्या है?",
    en:"What is the main cause of lanthanoid contraction?",
    hiOptions:["4f इलेक्ट्रॉनों का कमजोर परिरक्षण","नाभिक का आकार घटना","प्रोटॉन का नष्ट होना","5d इलेक्ट्रॉनों का बढ़ना"],
    enOptions:["Poor shielding by 4f electrons","Decrease in nuclear size","Loss of protons","Increase in 5d electrons"],
    answer:0,
    why:"4f इलेक्ट्रॉनों की कमजोर shielding के कारण प्रभावी नाभिकीय आवेश बढ़ता है।"
  },
  {
    hi:"हैलोजन परिवार का सामान्य संयोजक इलेक्ट्रॉन विन्यास क्या है?",
    en:"What is the general valence-shell electronic configuration of halogens?",
    hiOptions:["ns²np⁵","ns²np⁶","ns¹","ns²np³"],
    enOptions:["ns²np⁵","ns²np⁶","ns¹","ns²np³"],
    answer:0,
    why:"हैलोजन समूह 17 के तत्वों का बाहरी विन्यास ns²np⁵ होता है।"
  },
  {
    hi:"ओजोन का रासायनिक सूत्र क्या है?",
    en:"What is the chemical formula of ozone?",
    hiOptions:["O₂","O₃","O₄","O"],
    enOptions:["O₂","O₃","O₄","O"],
    answer:1,
    why:"ओजोन ऑक्सीजन का त्रिपरमाणुक रूप है, जिसका सूत्र O₃ है।"
  },
  {
    hi:"निम्न में से कौन-सी गैस ग्रीनहाउस गैस है?",
    en:"Which of the following is a greenhouse gas?",
    hiOptions:["CO₂","O₂","N₂","Ar"],
    enOptions:["CO₂","O₂","N₂","Ar"],
    answer:0,
    why:"कार्बन डाइऑक्साइड पृथ्वी के तापीय विकिरण को अवशोषित करती है और ग्रीनहाउस गैस है।"
  }

]);

console.log(
  "JEE Main Chemistry Questions:",
  getQuestionCount("JEE Main", "Chemistry")
);

addQuestions("JEE Main", "Mathematics", [

  // ALGEBRA (1–10)

  {
    hi:"द्विघात समीकरण x² - 5x + 6 = 0 के मूल क्या हैं?",
    en:"What are the roots of x² - 5x + 6 = 0?",
    hiOptions:["1, 6","2, 3","-2, -3","1, 5"],
    enOptions:["1, 6","2, 3","-2, -3","1, 5"],
    answer:1,
    why:"x² - 5x + 6 = (x-2)(x-3), इसलिए मूल 2 और 3 हैं।"
  },
  {
    hi:"यदि i = √-1 है, तो i⁴ का मान क्या होगा?",
    en:"If i = √-1, what is the value of i⁴?",
    hiOptions:["-1","1","i","-i"],
    enOptions:["-1","1","i","-i"],
    answer:1,
    why:"i² = -1, इसलिए i⁴ = (i²)² = 1."
  },
  {
    hi:"प्रथम n प्राकृतिक संख्याओं का योग क्या है?",
    en:"What is the sum of the first n natural numbers?",
    hiOptions:["n²","n(n+1)/2","n(n-1)/2","2n"],
    enOptions:["n²","n(n+1)/2","n(n-1)/2","2n"],
    answer:1,
    why:"पहली n प्राकृतिक संख्याओं का योग n(n+1)/2 होता है।"
  },
  {
    hi:"एक AP का पहला पद 4 और सार्व अंतर 3 है। दसवाँ पद क्या होगा?",
    en:"An AP has first term 4 and common difference 3. Find its tenth term.",
    hiOptions:["28","30","31","34"],
    enOptions:["28","30","31","34"],
    answer:2,
    why:"a₁₀ = 4 + 9×3 = 31."
  },
  {
    hi:"GP 2, 6, 18, 54,... का पाँचवाँ पद क्या है?",
    en:"Find the fifth term of the GP 2, 6, 18, 54,...",
    hiOptions:["108","162","216","324"],
    enOptions:["108","162","216","324"],
    answer:1,
    why:"a₅ = 2×3⁴ = 162."
  },
  {
    hi:"(1+x)⁵ के प्रसार में x² का गुणांक क्या है?",
    en:"What is the coefficient of x² in the expansion of (1+x)⁵?",
    hiOptions:["5","10","15","20"],
    enOptions:["5","10","15","20"],
    answer:1,
    why:"x² का गुणांक ⁵C₂ = 10 है।"
  },
  {
    hi:"6 अलग-अलग वस्तुओं को कितने तरीकों से व्यवस्थित किया जा सकता है?",
    en:"In how many ways can 6 distinct objects be arranged?",
    hiOptions:["120","360","720","840"],
    enOptions:["120","360","720","840"],
    answer:2,
    why:"व्यवस्थाओं की संख्या 6! = 720 है।"
  },
  {
    hi:"10C2 का मान कितना है?",
    en:"Find the value of 10C2.",
    hiOptions:["20","35","45","90"],
    enOptions:["20","35","45","90"],
    answer:2,
    why:"10C2 = 10×9/2 = 45."
  },
  {
    hi:"यदि A = [[1,2],[3,4]], तो det(A) कितना है?",
    en:"If A = [[1,2],[3,4]], find det(A).",
    hiOptions:["-2","2","10","-10"],
    enOptions:["-2","2","10","-10"],
    answer:0,
    why:"det(A) = 1×4 - 2×3 = -2."
  },
  {
    hi:"एक 3×3 इकाई मैट्रिक्स का determinant कितना होता है?",
    en:"What is the determinant of a 3×3 identity matrix?",
    hiOptions:["0","1","3","9"],
    enOptions:["0","1","3","9"],
    answer:1,
    why:"किसी भी क्रम की identity matrix का determinant 1 होता है।"
  },

  // TRIGONOMETRY (11–15)

  {
    hi:"sin 30° का मान क्या है?",
    en:"What is the value of sin 30°?",
    hiOptions:["0","1/2","√3/2","1"],
    enOptions:["0","1/2","√3/2","1"],
    answer:1,
    why:"sin 30° = 1/2."
  },
  {
    hi:"tan 45° का मान क्या है?",
    en:"What is the value of tan 45°?",
    hiOptions:["0","1","√3","1/√3"],
    enOptions:["0","1","√3","1/√3"],
    answer:1,
    why:"tan 45° = 1."
  },
  {
    hi:"1 + tan²θ किसके बराबर है?",
    en:"What is 1 + tan²θ equal to?",
    hiOptions:["sin²θ","cos²θ","sec²θ","cosec²θ"],
    enOptions:["sin²θ","cos²θ","sec²θ","cosec²θ"],
    answer:2,
    why:"मूल सर्वसमिका 1 + tan²θ = sec²θ है।"
  },
  {
    hi:"sin²θ + cos²θ का मान क्या है?",
    en:"What is the value of sin²θ + cos²θ?",
    hiOptions:["0","1","2","tanθ"],
    enOptions:["0","1","2","tanθ"],
    answer:1,
    why:"sin²θ + cos²θ = 1."
  },
  {
    hi:"cos 60° + sin 30° का मान कितना है?",
    en:"Find cos 60° + sin 30°.",
    hiOptions:["0","1/2","1","√3"],
    enOptions:["0","1/2","1","√3"],
    answer:2,
    why:"1/2 + 1/2 = 1."
  },

  // LIMITS AND DIFFERENTIATION (16–25)

  {
    hi:"lim x→0 (sin x)/x का मान क्या है?",
    en:"Evaluate lim x→0 (sin x)/x.",
    hiOptions:["0","1","-1","∞"],
    enOptions:["0","1","-1","∞"],
    answer:1,
    why:"यह एक मानक सीमा है जिसका मान 1 है।"
  },
  {
    hi:"lim x→0 (1-cos x)/x² का मान क्या है?",
    en:"Evaluate lim x→0 (1-cos x)/x².",
    hiOptions:["0","1/2","1","2"],
    enOptions:["0","1/2","1","2"],
    answer:1,
    why:"मानक सीमा के अनुसार इसका मान 1/2 है।"
  },
  {
    hi:"d/dx (x⁴) का मान क्या है?",
    en:"Find d/dx (x⁴).",
    hiOptions:["x³","4x³","4x²","3x⁴"],
    enOptions:["x³","4x³","4x²","3x⁴"],
    answer:1,
    why:"घात नियम के अनुसार d(xⁿ)/dx = nxⁿ⁻¹."
  },
  {
    hi:"d/dx (cos x) क्या है?",
    en:"Find the derivative of cos x.",
    hiOptions:["sin x","-sin x","cos x","-cos x"],
    enOptions:["sin x","-sin x","cos x","-cos x"],
    answer:1,
    why:"cos x का अवकलज -sin x है।"
  },
  {
    hi:"d/dx (eˣ) क्या है?",
    en:"Find the derivative of eˣ.",
    hiOptions:["eˣ","xeˣ","1/eˣ","0"],
    enOptions:["eˣ","xeˣ","1/eˣ","0"],
    answer:0,
    why:"eˣ का अवकलज eˣ ही होता है।"
  },
  {
    hi:"यदि y = x² + 3x, तो x=2 पर dy/dx कितना होगा?",
    en:"If y = x² + 3x, find dy/dx at x=2.",
    hiOptions:["5","6","7","8"],
    enOptions:["5","6","7","8"],
    answer:2,
    why:"dy/dx = 2x+3, x=2 रखने पर 7."
  },
  {
    hi:"d/dx (ln x) क्या है?",
    en:"Find the derivative of ln x.",
    hiOptions:["x","1/x","eˣ","ln x"],
    enOptions:["x","1/x","eˣ","ln x"],
    answer:1,
    why:"ln x का अवकलज 1/x है।"
  },
  {
    hi:"यदि f(x)=x³-3x, तो f'(1) कितना होगा?",
    en:"If f(x)=x³-3x, find f'(1).",
    hiOptions:["-3","0","3","6"],
    enOptions:["-3","0","3","6"],
    answer:0,
    why:"f'(x)=3x²-3, अतः f'(1)=0? Wait: 3-3=0."
  },
  {
    hi:"∫ x² dx का मान क्या है?",
    en:"Evaluate ∫ x² dx.",
    hiOptions:["x³/3 + C","2x + C","x²/2 + C","3x² + C"],
    enOptions:["x³/3 + C","2x + C","x²/2 + C","3x² + C"],
    answer:0,
    why:"∫x² dx = x³/3 + C."
  },
  {
    hi:"∫ cos x dx का मान क्या है?",
    en:"Evaluate ∫ cos x dx.",
    hiOptions:["-sin x + C","sin x + C","cos x + C","-cos x + C"],
    enOptions:["-sin x + C","sin x + C","cos x + C","-cos x + C"],
    answer:1,
    why:"cos x का समाकलन sin x + C है।"
  },

  // INTEGRATION AND APPLICATIONS (26–30)

  {
    hi:"∫₀¹ x dx का मान कितना है?",
    en:"Evaluate ∫₀¹ x dx.",
    hiOptions:["1/4","1/2","1","2"],
    enOptions:["1/4","1/2","1","2"],
    answer:1,
    why:"[x²/2]₀¹ = 1/2."
  },
  {
    hi:"∫₀π sin x dx का मान कितना है?",
    en:"Evaluate ∫₀π sin x dx.",
    hiOptions:["0","1","2","π"],
    enOptions:["0","1","2","π"],
    answer:2,
    why:"[-cos x]₀π = 2."
  },
  {
    hi:"∫ 1/x dx का मान क्या है?",
    en:"Evaluate ∫ 1/x dx.",
    hiOptions:["x + C","ln|x| + C","1/x² + C","eˣ + C"],
    enOptions:["x + C","ln|x| + C","1/x² + C","eˣ + C"],
    answer:1,
    why:"∫1/x dx = ln|x| + C."
  },
  {
    hi:"फलन f(x)=x² का न्यूनतम मान क्या है?",
    en:"Find the minimum value of f(x)=x².",
    hiOptions:["-1","0","1","2"],
    enOptions:["-1","0","1","2"],
    answer:1,
    why:"वास्तविक x के लिए x² ≥ 0, इसलिए न्यूनतम मान 0 है।"
  },
  {
    hi:"यदि f'(x)>0 किसी अंतराल में है, तो फलन कैसा होगा?",
    en:"If f'(x)>0 in an interval, the function is:",
    hiOptions:["घटता हुआ","बढ़ता हुआ","स्थिर","अपरिभाषित"],
    enOptions:["Decreasing","Increasing","Constant","Undefined"],
    answer:1,
    why:"धनात्मक अवकलज उस अंतराल में फलन के बढ़ने को दर्शाता है।"
  },

  // COORDINATE GEOMETRY (31–40)

  {
    hi:"बिंदुओं (0,0) और (3,4) के बीच दूरी कितनी है?",
    en:"Find the distance between (0,0) and (3,4).",
    hiOptions:["3","4","5","7"],
    enOptions:["3","4","5","7"],
    answer:2,
    why:"दूरी = √(3²+4²) = 5."
  },
  {
    hi:"बिंदुओं (2,4) और (6,8) का मध्यबिंदु क्या है?",
    en:"Find the midpoint of (2,4) and (6,8).",
    hiOptions:["(3,5)","(4,6)","(5,7)","(8,12)"],
    enOptions:["(3,5)","(4,6)","(5,7)","(8,12)"],
    answer:1,
    why:"मध्यबिंदु = ((2+6)/2,(4+8)/2) = (4,6)."
  },
  {
    hi:"रेखा y=2x+3 की ढाल क्या है?",
    en:"Find the slope of the line y=2x+3.",
    hiOptions:["2","3","-2","1/2"],
    enOptions:["2","3","-2","1/2"],
    answer:0,
    why:"y=mx+c में m ढाल होती है।"
  },
  {
    hi:"वृत्त x²+y²=16 की त्रिज्या कितनी है?",
    en:"Find the radius of the circle x²+y²=16.",
    hiOptions:["2","3","4","16"],
    enOptions:["2","3","4","16"],
    answer:2,
    why:"x²+y²=r², इसलिए r=4."
  },
  {
    hi:"दो लंबवत रेखाओं की ढालों का गुणनफल कितना होता है?",
    en:"What is the product of slopes of two perpendicular lines?",
    hiOptions:["0","1","-1","2"],
    enOptions:["0","1","-1","2"],
    answer:2,
    why:"दोनों ढालें परिभाषित होने पर m₁m₂ = -1."
  },
  {
    hi:"परवलय y²=4ax का फोकस क्या है?",
    en:"Find the focus of the parabola y²=4ax.",
    hiOptions:["(a,0)","(0,a)","(-a,0)","(0,-a)"],
    enOptions:["(a,0)","(0,a)","(-a,0)","(0,-a)"],
    answer:0,
    why:"मानक परवलय y²=4ax का फोकस (a,0) है।"
  },
  {
    hi:"दीर्घवृत्त x²/25 + y²/9 = 1 का प्रमुख अक्ष किस दिशा में है?",
    en:"Along which direction is the major axis of x²/25 + y²/9 = 1?",
    hiOptions:["X-अक्ष","Y-अक्ष","रेखा y=x","रेखा y=-x"],
    enOptions:["X-axis","Y-axis","Line y=x","Line y=-x"],
    answer:0,
    why:"25 बड़ा हर है, इसलिए प्रमुख अक्ष X-अक्ष के along है।"
  },
  {
    hi:"अतिपरवलय x²/9 - y²/4 = 1 का अनुप्रस्थ अक्ष किस दिशा में है?",
    en:"Along which axis is the transverse axis of x²/9 - y²/4 = 1?",
    hiOptions:["X-अक्ष","Y-अक्ष","दोनों","कोई नहीं"],
    enOptions:["X-axis","Y-axis","Both","Neither"],
    answer:0,
    why:"इस मानक अतिपरवलय का अनुप्रस्थ अक्ष X-अक्ष के along है।"
  },
  {
    hi:"बिंदु (1,2) से गुजरने वाली और ढाल 3 वाली रेखा का समीकरण क्या है?",
    en:"Find the equation of a line passing through (1,2) with slope 3.",
    hiOptions:["y-2=3(x-1)","y+2=3(x+1)","y=3x+2","y=2x+3"],
    enOptions:["y-2=3(x-1)","y+2=3(x+1)","y=3x+2","y=2x+3"],
    answer:0,
    why:"बिंदु-ढाल रूप y-y₁=m(x-x₁) है।"
  },
  {
    hi:"वृत्त x²+y²+2gx+2fy+c=0 का केंद्र क्या है?",
    en:"Find the centre of the circle x²+y²+2gx+2fy+c=0.",
    hiOptions:["(g,f)","(-g,-f)","(2g,2f)","(-2g,-2f)"],
    enOptions:["(g,f)","(-g,-f)","(2g,2f)","(-2g,-2f)"],
    answer:1,
    why:"मानक समीकरण में केंद्र (-g,-f) होता है।"
  },

  // VECTORS AND 3D GEOMETRY (41–45)

  {
    hi:"दो लंबवत सदिशों का डॉट गुणनफल कितना होता है?",
    en:"What is the dot product of two perpendicular vectors?",
    hiOptions:["1","-1","0","अनंत"],
    enOptions:["1","-1","0","Infinity"],
    answer:2,
    why:"A·B = |A||B|cos90° = 0."
  },
  {
    hi:"दो समानांतर सदिशों का क्रॉस गुणनफल कितना होता है?",
    en:"What is the cross product of two parallel vectors?",
    hiOptions:["1","0","AB","A+B"],
    enOptions:["1","0","AB","A+B"],
    answer:1,
    why:"A×B = AB sin0° = 0."
  },
  {
    hi:"यदि a=2i+3j है, तो |a| कितना होगा?",
    en:"If a=2i+3j, find its magnitude.",
    hiOptions:["5","√13","√5","13"],
    enOptions:["5","√13","√5","13"],
    answer:1,
    why:"|a| = √(2²+3²) = √13."
  },
  {
    hi:"मूल बिंदु से (2,3,6) की दूरी कितनी है?",
    en:"Find the distance of (2,3,6) from the origin.",
    hiOptions:["5","6","7","√41"],
    enOptions:["5","6","7","√41"],
    answer:2,
    why:"दूरी = √(4+9+36) = √49 = 7."
  },
  {
    hi:"त्रिविमीय निर्देशांक में x-अक्ष पर स्थित बिंदु के y और z निर्देशांक क्या होंगे?",
    en:"For a point on the x-axis in 3D, what are its y and z coordinates?",
    hiOptions:["y=0, z=0","x=0, z=0","x=0, y=0","y=z=1"],
    enOptions:["y=0, z=0","x=0, z=0","x=0, y=0","y=z=1"],
    answer:0,
    why:"x-अक्ष पर प्रत्येक बिंदु (x,0,0) के रूप में होता है।"
  },

  // PROBABILITY AND STATISTICS (46–50)

  {
    hi:"एक निष्पक्ष पासे को फेंकने पर सम संख्या आने की प्रायिकता क्या है?",
    en:"What is the probability of getting an even number on a fair die?",
    hiOptions:["1/6","1/3","1/2","2/3"],
    enOptions:["1/6","1/3","1/2","2/3"],
    answer:2,
    why:"सम परिणाम 2,4,6 हैं। प्रायिकता = 3/6 = 1/2."
  },
  {
    hi:"दो निष्पक्ष सिक्के उछालने पर दोनों में चित आने की प्रायिकता क्या है?",
    en:"What is the probability of getting heads on both fair coins?",
    hiOptions:["1/2","1/3","1/4","3/4"],
    enOptions:["1/2","1/3","1/4","3/4"],
    answer:2,
    why:"कुल परिणाम HH, HT, TH, TT हैं। केवल HH अनुकूल है।"
  },
  {
    hi:"1, 2, 3, 4, 5 का अंकगणितीय माध्य कितना है?",
    en:"Find the arithmetic mean of 1, 2, 3, 4, 5.",
    hiOptions:["2","3","4","5"],
    enOptions:["2","3","4","5"],
    answer:1,
    why:"माध्य = (1+2+3+4+5)/5 = 3."
  },
  {
    hi:"डेटा 2, 4, 6, 8, 10 का माध्यिका (Median) क्या है?",
    en:"Find the median of 2, 4, 6, 8, 10.",
    hiOptions:["4","5","6","8"],
    enOptions:["4","5","6","8"],
    answer:2,
    why:"क्रमबद्ध डेटा का बीच वाला मान 6 है।"
  },
  {
    hi:"यदि A और B स्वतंत्र घटनाएँ हैं, तो P(A∩B) क्या होगा?",
    en:"If A and B are independent events, what is P(A∩B)?",
    hiOptions:["P(A)+P(B)","P(A)P(B)","P(A)-P(B)","P(A)/P(B)"],
    enOptions:["P(A)+P(B)","P(A)P(B)","P(A)-P(B)","P(A)/P(B)"],
    answer:1,
    why:"स्वतंत्र घटनाओं के लिए P(A∩B)=P(A)×P(B)."
  }

]);

console.log(
  "JEE Main Mathematics Questions:",
  getQuestionCount("JEE Main", "Mathematics")
);

addQuestions("Police", "General Knowledge", [
  {hi:"भारत की राजधानी क्या है?",en:"What is the capital of India?",hiOptions:["मुंबई","नई दिल्ली","कोलकाता","चेन्नई"],enOptions:["Mumbai","New Delhi","Kolkata","Chennai"],answer:1,why:"नई दिल्ली भारत की राजधानी है।"},
  {hi:"भारत का राष्ट्रीय पशु कौन है?",en:"What is the national animal of India?",hiOptions:["शेर","हाथी","बाघ","तेंदुआ"],enOptions:["Lion","Elephant","Tiger","Leopard"],answer:2,why:"बाघ भारत का राष्ट्रीय पशु है।"},
  {hi:"भारत का राष्ट्रीय पक्षी कौन है?",en:"What is the national bird of India?",hiOptions:["तोता","मोर","कबूतर","हंस"],enOptions:["Parrot","Peacock","Pigeon","Swan"],answer:1,why:"मोर भारत का राष्ट्रीय पक्षी है।"},
  {hi:"भारतीय संविधान कब लागू हुआ?",en:"When did the Indian Constitution come into force?",hiOptions:["15 अगस्त 1947","26 जनवरी 1950","26 नवंबर 1949","2 अक्टूबर 1950"],enOptions:["15 August 1947","26 January 1950","26 November 1949","2 October 1950"],answer:1,why:"संविधान 26 जनवरी 1950 को लागू हुआ।"},
  {hi:"भारत के प्रथम राष्ट्रपति कौन थे?",en:"Who was the first President of India?",hiOptions:["डॉ. राजेंद्र प्रसाद","डॉ. राधाकृष्णन","जवाहरलाल नेहरू","सरदार पटेल"],enOptions:["Dr. Rajendra Prasad","Dr. Radhakrishnan","Jawaharlal Nehru","Sardar Patel"],answer:0,why:"डॉ. राजेंद्र प्रसाद भारत के प्रथम राष्ट्रपति थे।"},
  {hi:"भारत के प्रथम प्रधानमंत्री कौन थे?",en:"Who was the first Prime Minister of India?",hiOptions:["लाल बहादुर शास्त्री","जवाहरलाल नेहरू","सरदार पटेल","राजेंद्र प्रसाद"],enOptions:["Lal Bahadur Shastri","Jawaharlal Nehru","Sardar Patel","Rajendra Prasad"],answer:1,why:"जवाहरलाल नेहरू स्वतंत्र भारत के पहले प्रधानमंत्री थे।"},
  {hi:"भारत का राष्ट्रीय गान किसने लिखा?",en:"Who wrote India's national anthem?",hiOptions:["बंकिमचंद्र चट्टोपाध्याय","रवींद्रनाथ टैगोर","प्रेमचंद","महात्मा गांधी"],enOptions:["Bankim Chandra Chatterjee","Rabindranath Tagore","Premchand","Mahatma Gandhi"],answer:1,why:"जन गण मन की रचना रवींद्रनाथ टैगोर ने की।"},
  {hi:"भारत का राष्ट्रीय गीत कौन-सा है?",en:"What is the national song of India?",hiOptions:["जन गण मन","वंदे मातरम्","सारे जहाँ से अच्छा","ऐ मेरे वतन"],enOptions:["Jana Gana Mana","Vande Mataram","Sare Jahan Se Achha","Ae Mere Watan"],answer:1,why:"वंदे मातरम् भारत का राष्ट्रीय गीत है।"},
  {hi:"भारत में मुद्रा जारी करने का मुख्य अधिकार किसके पास है?",en:"Which institution primarily has the authority to issue currency notes in India?",hiOptions:["SBI","RBI","वित्त मंत्रालय","SEBI"],enOptions:["SBI","RBI","Finance Ministry","SEBI"],answer:1,why:"भारतीय रिजर्व बैंक अधिकांश बैंक नोट जारी करता है।"},
  {hi:"भारतीय रिजर्व बैंक की स्थापना कब हुई?",en:"When was the Reserve Bank of India established?",hiOptions:["1935","1947","1950","1920"],enOptions:["1935","1947","1950","1920"],answer:0,why:"RBI की स्थापना 1 अप्रैल 1935 को हुई।"},
  {hi:"भारत का सर्वोच्च न्यायालय कहाँ स्थित है?",en:"Where is the Supreme Court of India located?",hiOptions:["मुंबई","नई दिल्ली","प्रयागराज","लखनऊ"],enOptions:["Mumbai","New Delhi","Prayagraj","Lucknow"],answer:1,why:"सर्वोच्च न्यायालय नई दिल्ली में स्थित है।"},
  {hi:"भारत में कुल कितने राज्य हैं?",en:"How many states are there in India?",hiOptions:["27","28","29","30"],enOptions:["27","28","29","30"],answer:1,why:"भारत में 28 राज्य हैं।"},
  {hi:"भारत का राष्ट्रीय जलीय जीव कौन है?",en:"What is India's national aquatic animal?",hiOptions:["नीली व्हेल","गंगा डॉल्फिन","मगरमच्छ","कछुआ"],enOptions:["Blue whale","Ganges river dolphin","Crocodile","Turtle"],answer:1,why:"गंगा नदी डॉल्फिन भारत का राष्ट्रीय जलीय जीव है।"},
  {hi:"भारत का राष्ट्रीय वृक्ष कौन-सा है?",en:"What is the national tree of India?",hiOptions:["नीम","पीपल","बरगद","आम"],enOptions:["Neem","Peepal","Banyan","Mango"],answer:2,why:"बरगद भारत का राष्ट्रीय वृक्ष है।"},
  {hi:"लोकसभा का सामान्य कार्यकाल कितने वर्ष का होता है?",en:"What is the normal term of the Lok Sabha?",hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","7 वर्ष"],enOptions:["4 years","5 years","6 years","7 years"],answer:1,why:"लोकसभा का सामान्य कार्यकाल 5 वर्ष होता है।"},
  {hi:"भारत का चुनाव आयोग किस प्रकार की संस्था है?",en:"What type of body is the Election Commission of India?",hiOptions:["संवैधानिक","निजी","व्यापारिक","न्यायिक"],enOptions:["Constitutional","Private","Commercial","Judicial"],answer:0,why:"चुनाव आयोग एक संवैधानिक संस्था है।"},
  {hi:"भारत का राष्ट्रीय कैलेंडर किस संवत पर आधारित है?",en:"India's national calendar is based on which era?",hiOptions:["विक्रम संवत","शक संवत","हिजरी संवत","गुप्त संवत"],enOptions:["Vikram Samvat","Saka Era","Hijri Era","Gupta Era"],answer:1,why:"राष्ट्रीय कैलेंडर शक संवत पर आधारित है।"},
  {hi:"भारत में हरित क्रांति का संबंध किससे है?",en:"The Green Revolution in India is associated with:",hiOptions:["दूध उत्पादन","खाद्यान्न उत्पादन","मछली उत्पादन","तेल उत्पादन"],enOptions:["Milk production","Food grain production","Fish production","Oil production"],answer:1,why:"हरित क्रांति का संबंध खाद्यान्न उत्पादन बढ़ाने से है।"},
  {hi:"भारत का सबसे बड़ा राज्य क्षेत्रफल के आधार पर कौन-सा है?",en:"Which is India's largest state by area?",hiOptions:["उत्तर प्रदेश","मध्य प्रदेश","राजस्थान","महाराष्ट्र"],enOptions:["Uttar Pradesh","Madhya Pradesh","Rajasthan","Maharashtra"],answer:2,why:"राजस्थान क्षेत्रफल के आधार पर सबसे बड़ा राज्य है।"},
  {hi:"भारत का राष्ट्रीय प्रतीक किससे लिया गया है?",en:"India's national emblem is adapted from:",hiOptions:["सांची स्तूप","सारनाथ का अशोक सिंह स्तंभ","कुतुब मीनार","इंडिया गेट"],enOptions:["Sanchi Stupa","Ashoka Lion Capital at Sarnath","Qutub Minar","India Gate"],answer:1,why:"राष्ट्रीय प्रतीक सारनाथ के अशोक सिंह स्तंभ से लिया गया है।"}
]);

addQuestions("Police", "History", [
  {hi:"सिंधु घाटी सभ्यता का प्रमुख बंदरगाह कौन-सा था?",en:"Which was a major port of the Indus Valley Civilization?",hiOptions:["हड़प्पा","लोथल","कालीबंगा","मोहनजोदड़ो"],enOptions:["Harappa","Lothal","Kalibangan","Mohenjo-daro"],answer:1,why:"लोथल अपने प्राचीन गोदी क्षेत्र के लिए प्रसिद्ध है।"},
  {hi:"हड़प्पा सभ्यता किस युग की सभ्यता थी?",en:"The Harappan Civilization belonged to which age?",hiOptions:["लौह युग","कांस्य युग","पाषाण युग","आधुनिक युग"],enOptions:["Iron Age","Bronze Age","Stone Age","Modern Age"],answer:1,why:"हड़प्पा सभ्यता कांस्य युग की सभ्यता थी।"},
  {hi:"गौतम बुद्ध का जन्म कहाँ हुआ था?",en:"Where was Gautama Buddha born?",hiOptions:["सारनाथ","कुशीनगर","लुंबिनी","बोधगया"],enOptions:["Sarnath","Kushinagar","Lumbini","Bodh Gaya"],answer:2,why:"गौतम बुद्ध का जन्म लुंबिनी में हुआ था।"},
  {hi:"महावीर स्वामी जैन धर्म के कौन-से तीर्थंकर थे?",en:"Which Tirthankara was Mahavira?",hiOptions:["पहले","तेरहवें","चौबीसवें","बीसवें"],enOptions:["First","Thirteenth","Twenty-fourth","Twentieth"],answer:2,why:"महावीर स्वामी 24वें तीर्थंकर थे।"},
  {hi:"मौर्य साम्राज्य का संस्थापक कौन था?",en:"Who founded the Maurya Empire?",hiOptions:["अशोक","चंद्रगुप्त मौर्य","बिंदुसार","समुद्रगुप्त"],enOptions:["Ashoka","Chandragupta Maurya","Bindusara","Samudragupta"],answer:1,why:"चंद्रगुप्त मौर्य ने मौर्य साम्राज्य की स्थापना की।"},
  {hi:"कलिंग युद्ध किस शासक ने लड़ा था?",en:"Which ruler fought the Kalinga War?",hiOptions:["चंद्रगुप्त","अशोक","हर्षवर्धन","कनिष्क"],enOptions:["Chandragupta","Ashoka","Harshavardhana","Kanishka"],answer:1,why:"कलिंग युद्ध सम्राट अशोक ने लड़ा था।"},
  {hi:"गुप्त काल को किस नाम से जाना जाता है?",en:"The Gupta period is often known as:",hiOptions:["अंधकार युग","स्वर्ण युग","लौह युग","आधुनिक युग"],enOptions:["Dark Age","Golden Age","Iron Age","Modern Age"],answer:1,why:"कला, साहित्य और विज्ञान की उन्नति के कारण इसे स्वर्ण युग कहा जाता है।"},
  {hi:"कुतुब मीनार का निर्माण किसने शुरू करवाया?",en:"Who started the construction of Qutub Minar?",hiOptions:["इल्तुतमिश","कुतुबुद्दीन ऐबक","अकबर","अलाउद्दीन खिलजी"],enOptions:["Iltutmish","Qutb-ud-din Aibak","Akbar","Alauddin Khalji"],answer:1,why:"कुतुबुद्दीन ऐबक ने इसका निर्माण शुरू करवाया था।"},
  {hi:"मुगल साम्राज्य का संस्थापक कौन था?",en:"Who founded the Mughal Empire in India?",hiOptions:["अकबर","बाबर","हुमायूँ","जहाँगीर"],enOptions:["Akbar","Babur","Humayun","Jahangir"],answer:1,why:"बाबर ने 1526 में मुगल साम्राज्य की स्थापना की।"},
  {hi:"पानीपत का प्रथम युद्ध कब हुआ?",en:"When was the First Battle of Panipat fought?",hiOptions:["1526","1556","1761","1576"],enOptions:["1526","1556","1761","1576"],answer:0,why:"प्रथम पानीपत युद्ध 1526 में बाबर और इब्राहिम लोदी के बीच हुआ।"},
  {hi:"अकबर का संरक्षक कौन था?",en:"Who was Akbar's regent?",hiOptions:["बैरम खाँ","तानसेन","बीरबल","मान सिंह"],enOptions:["Bairam Khan","Tansen","Birbal","Man Singh"],answer:0,why:"बैरम खाँ ने अकबर के प्रारंभिक शासन में संरक्षक की भूमिका निभाई।"},
  {hi:"1857 की क्रांति की शुरुआत कहाँ से हुई?",en:"Where did the Revolt of 1857 begin?",hiOptions:["दिल्ली","मेरठ","कानपुर","लखनऊ"],enOptions:["Delhi","Meerut","Kanpur","Lucknow"],answer:1,why:"10 मई 1857 को मेरठ से विद्रोह शुरू हुआ।"},
  {hi:"भारतीय राष्ट्रीय कांग्रेस की स्थापना कब हुई?",en:"When was the Indian National Congress founded?",hiOptions:["1885","1905","1919","1942"],enOptions:["1885","1905","1919","1942"],answer:0,why:"भारतीय राष्ट्रीय कांग्रेस की स्थापना 1885 में हुई।"},
  {hi:"असहयोग आंदोलन किस वर्ष शुरू हुआ?",en:"In which year did the Non-Cooperation Movement begin?",hiOptions:["1915","1920","1930","1942"],enOptions:["1915","1920","1930","1942"],answer:1,why:"महात्मा गांधी ने 1920 में असहयोग आंदोलन शुरू किया।"},
  {hi:"भारत छोड़ो आंदोलन कब शुरू हुआ?",en:"When was the Quit India Movement launched?",hiOptions:["1920","1930","1942","1947"],enOptions:["1920","1930","1942","1947"],answer:2,why:"भारत छोड़ो आंदोलन अगस्त 1942 में शुरू हुआ।"}
]);

addQuestions("Police", "Geography", [
  {hi:"भारत की सबसे लंबी नदी कौन-सी है?",en:"Which is the longest river in India?",hiOptions:["यमुना","गंगा","गोदावरी","नर्मदा"],enOptions:["Yamuna","Ganga","Godavari","Narmada"],answer:1,why:"भारत में बहने वाली सबसे लंबी नदी गंगा है।"},
  {hi:"भारत का सबसे ऊँचा पर्वत शिखर कौन-सा है?",en:"Which is the highest mountain peak located in India?",hiOptions:["नंदा देवी","कंचनजंघा","अनामुड़ी","गुरु शिखर"],enOptions:["Nanda Devi","Kangchenjunga","Anamudi","Guru Shikhar"],answer:1,why:"कंचनजंघा भारत की सबसे ऊँची पर्वत चोटी है।"},
  {hi:"थार मरुस्थल मुख्य रूप से किस राज्य में है?",en:"The Thar Desert is mainly located in which state?",hiOptions:["गुजरात","राजस्थान","पंजाब","हरियाणा"],enOptions:["Gujarat","Rajasthan","Punjab","Haryana"],answer:1,why:"थार मरुस्थल का बड़ा हिस्सा राजस्थान में है।"},
  {hi:"भारत में सबसे लंबी समुद्री तटरेखा वाला राज्य कौन-सा है?",en:"Which Indian state has the longest coastline?",hiOptions:["तमिलनाडु","गुजरात","केरल","ओडिशा"],enOptions:["Tamil Nadu","Gujarat","Kerala","Odisha"],answer:1,why:"गुजरात की समुद्री तटरेखा राज्यों में सबसे लंबी है।"},
  {hi:"भारत का सबसे बड़ा पठार कौन-सा है?",en:"Which is the largest plateau in India?",hiOptions:["मालवा पठार","दक्कन का पठार","छोटानागपुर पठार","मेघालय पठार"],enOptions:["Malwa Plateau","Deccan Plateau","Chota Nagpur Plateau","Meghalaya Plateau"],answer:1,why:"दक्कन का पठार भारत का सबसे बड़ा पठारी क्षेत्र है।"},
  {hi:"काली मिट्टी किस फसल के लिए विशेष रूप से उपयुक्त है?",en:"Black soil is especially suitable for which crop?",hiOptions:["चाय","कपास","जूट","नारियल"],enOptions:["Tea","Cotton","Jute","Coconut"],answer:1,why:"काली मिट्टी कपास की खेती के लिए उपयुक्त है।"},
  {hi:"भारत में मानसून सामान्यतः किस दिशा से आता है?",en:"From which direction does the main monsoon generally arrive in India?",hiOptions:["उत्तर-पूर्व","दक्षिण-पश्चिम","उत्तर-पश्चिम","दक्षिण-पूर्व"],enOptions:["North-East","South-West","North-West","South-East"],answer:1,why:"भारत में मुख्य वर्षा दक्षिण-पश्चिम मानसून से होती है।"},
  {hi:"सुंदरबन डेल्टा किन नदियों से बना है?",en:"The Sundarbans delta is formed by which river systems?",hiOptions:["गंगा-ब्रह्मपुत्र","नर्मदा-ताप्ती","गोदावरी-कृष्णा","सिंधु-झेलम"],enOptions:["Ganga-Brahmaputra","Narmada-Tapi","Godavari-Krishna","Indus-Jhelum"],answer:0,why:"गंगा और ब्रह्मपुत्र नदी तंत्र सुंदरबन डेल्टा बनाते हैं।"},
  {hi:"चिल्का झील किस राज्य में है?",en:"In which state is Chilika Lake located?",hiOptions:["पश्चिम बंगाल","ओडिशा","आंध्र प्रदेश","केरल"],enOptions:["West Bengal","Odisha","Andhra Pradesh","Kerala"],answer:1,why:"चिल्का झील ओडिशा में स्थित है।"},
  {hi:"लोकटक झील किस राज्य में स्थित है?",en:"Loktak Lake is located in which state?",hiOptions:["मणिपुर","असम","मेघालय","त्रिपुरा"],enOptions:["Manipur","Assam","Meghalaya","Tripura"],answer:0,why:"लोकटक झील मणिपुर में स्थित है।"},
  {hi:"नर्मदा नदी किस दिशा में बहती है?",en:"In which direction does the Narmada River flow?",hiOptions:["पूर्व","पश्चिम","उत्तर","दक्षिण"],enOptions:["East","West","North","South"],answer:1,why:"नर्मदा नदी पश्चिम की ओर बहकर अरब सागर में गिरती है।"},
  {hi:"भारत का सबसे दक्षिणी मुख्यभूमि बिंदु कौन-सा है?",en:"What is the southernmost point of mainland India?",hiOptions:["इंदिरा पॉइंट","कन्याकुमारी","रामेश्वरम","कोच्चि"],enOptions:["Indira Point","Kanyakumari","Rameswaram","Kochi"],answer:1,why:"कन्याकुमारी भारत की मुख्यभूमि का दक्षिणी सिरा है।"},
  {hi:"काजीरंगा राष्ट्रीय उद्यान किस राज्य में है?",en:"Kaziranga National Park is in which state?",hiOptions:["असम","अरुणाचल प्रदेश","सिक्किम","बिहार"],enOptions:["Assam","Arunachal Pradesh","Sikkim","Bihar"],answer:0,why:"काजीरंगा राष्ट्रीय उद्यान असम में है।"},
  {hi:"भारत में सबसे अधिक वर्षा के लिए प्रसिद्ध स्थान कौन-सा है?",en:"Which place in India is famous for receiving very high rainfall?",hiOptions:["जयपुर","मासिनराम","दिल्ली","भोपाल"],enOptions:["Jaipur","Mawsynram","Delhi","Bhopal"],answer:1,why:"मेघालय का मासिनराम अत्यधिक वर्षा के लिए प्रसिद्ध है।"},
  {hi:"भारत का मानक समय किस देशांतर पर आधारित है?",en:"Indian Standard Time is based on which longitude?",hiOptions:["82°30′ पूर्व","75° पूर्व","90° पूर्व","68° पूर्व"],enOptions:["82°30′ East","75° East","90° East","68° East"],answer:0,why:"भारतीय मानक समय 82°30′ पूर्व देशांतर पर आधारित है।"}
]);

addQuestions("Police", "Mathematics", [
  {hi:"200 का 25% कितना है?",en:"What is 25% of 200?",hiOptions:["25","40","50","75"],enOptions:["25","40","50","75"],answer:2,why:"200 × 25/100 = 50."},
  {hi:"एक वस्तु 500 रुपये में खरीदी और 600 रुपये में बेची। लाभ प्रतिशत कितना है?",en:"An item is bought for ₹500 and sold for ₹600. Find the profit percentage.",hiOptions:["10%","15%","20%","25%"],enOptions:["10%","15%","20%","25%"],answer:2,why:"लाभ 100 रुपये है। लाभ प्रतिशत = 100/500 × 100 = 20%."},
  {hi:"12 और 18 का HCF कितना है?",en:"Find the HCF of 12 and 18.",hiOptions:["3","6","9","12"],enOptions:["3","6","9","12"],answer:1,why:"12 और 18 का महत्तम समापवर्तक 6 है।"},
  {hi:"6 और 8 का LCM कितना है?",en:"Find the LCM of 6 and 8.",hiOptions:["12","18","24","48"],enOptions:["12","18","24","48"],answer:2,why:"6 और 8 का लघुत्तम समापवर्त्य 24 है।"},
  {hi:"एक संख्या का 20% = 40 है। संख्या क्या है?",en:"20% of a number is 40. Find the number.",hiOptions:["100","150","200","250"],enOptions:["100","150","200","250"],answer:2,why:"संख्या = 40 × 100/20 = 200."},
  {hi:"एक वस्तु का क्रय मूल्य 800 रुपये और विक्रय मूल्य 720 रुपये है। हानि प्रतिशत कितना है?",en:"An item costs ₹800 and is sold for ₹720. Find the loss percentage.",hiOptions:["5%","10%","12%","15%"],enOptions:["5%","10%","12%","15%"],answer:1,why:"हानि 80 रुपये है। 80/800 × 100 = 10%."},
  {hi:"5 संख्याओं का औसत 20 है। उनका कुल योग कितना है?",en:"The average of 5 numbers is 20. Find their sum.",hiOptions:["50","80","100","120"],enOptions:["50","80","100","120"],answer:2,why:"योग = औसत × संख्या = 20×5 = 100."},
  {hi:"60 km/h की गति से 2 घंटे में कितनी दूरी तय होगी?",en:"How far is travelled in 2 hours at 60 km/h?",hiOptions:["60 km","100 km","120 km","150 km"],enOptions:["60 km","100 km","120 km","150 km"],answer:2,why:"दूरी = गति × समय = 60×2 = 120 km."},
  {hi:"एक व्यक्ति 10 दिन में काम करता है। उसका एक दिन का काम कितना है?",en:"A person completes a job in 10 days. What fraction of work is done in one day?",hiOptions:["1/5","1/10","1/15","1/20"],enOptions:["1/5","1/10","1/15","1/20"],answer:1,why:"एक दिन का काम = 1/10."},
  {hi:"यदि 5 पेन की कीमत 50 रुपये है, तो 8 पेन की कीमत कितनी होगी?",en:"If 5 pens cost ₹50, what is the cost of 8 pens?",hiOptions:["60","70","80","90"],enOptions:["60","70","80","90"],answer:2,why:"एक पेन 10 रुपये का है, इसलिए 8 पेन 80 रुपये के होंगे।"},
  {hi:"3:5 के अनुपात में कुल 40 बाँटे जाएँ, तो पहला भाग कितना होगा?",en:"40 is divided in the ratio 3:5. Find the first share.",hiOptions:["10","15","20","25"],enOptions:["10","15","20","25"],answer:1,why:"पहला भाग = 40×3/8 = 15."},
  {hi:"√144 का मान कितना है?",en:"Find the value of √144.",hiOptions:["10","11","12","14"],enOptions:["10","11","12","14"],answer:2,why:"12×12 = 144."},
  {hi:"एक वर्ग की भुजा 5 cm है। उसका क्षेत्रफल कितना होगा?",en:"A square has side 5 cm. Find its area.",hiOptions:["10 cm²","20 cm²","25 cm²","30 cm²"],enOptions:["10 cm²","20 cm²","25 cm²","30 cm²"],answer:2,why:"क्षेत्रफल = भुजा² = 25 cm²."},
  {hi:"एक आयत की लंबाई 10 cm और चौड़ाई 5 cm है। परिमाप कितना होगा?",en:"A rectangle has length 10 cm and width 5 cm. Find its perimeter.",hiOptions:["15 cm","20 cm","30 cm","50 cm"],enOptions:["15 cm","20 cm","30 cm","50 cm"],answer:2,why:"परिमाप = 2(10+5) = 30 cm."},
  {hi:"₹1000 पर 10% वार्षिक दर से 2 वर्ष का साधारण ब्याज कितना होगा?",en:"Find simple interest on ₹1000 at 10% per annum for 2 years.",hiOptions:["₹100","₹150","₹200","₹250"],enOptions:["₹100","₹150","₹200","₹250"],answer:2,why:"SI = PRT/100 = 1000×10×2/100 = ₹200."}
]);

addQuestions("Police", "Reasoning", [
  {hi:"श्रृंखला पूरी करें: 2, 4, 6, 8, ?",en:"Complete the series: 2, 4, 6, 8, ?",hiOptions:["9","10","12","14"],enOptions:["9","10","12","14"],answer:1,why:"हर बार 2 जोड़ा जा रहा है। अगली संख्या 10 है।"},
  {hi:"श्रृंखला पूरी करें: 3, 6, 12, 24, ?",en:"Complete the series: 3, 6, 12, 24, ?",hiOptions:["36","42","48","52"],enOptions:["36","42","48","52"],answer:2,why:"हर पद को 2 से गुणा किया गया है।"},
  {hi:"यदि CAT को DBU लिखा जाता है, तो DOG को कैसे लिखेंगे?",en:"If CAT is coded as DBU, how is DOG coded?",hiOptions:["EPH","EOG","FPH","DPH"],enOptions:["EPH","EOG","FPH","DPH"],answer:0,why:"हर अक्षर के बाद वाला अक्षर लिया गया है।"},
  {hi:"विषम चुनें: सेब, आम, केला, आलू",en:"Find the odd one out: Apple, Mango, Banana, Potato.",hiOptions:["सेब","आम","केला","आलू"],enOptions:["Apple","Mango","Banana","Potato"],answer:3,why:"आलू सब्जी है, बाकी फल हैं।"},
  {hi:"राम उत्तर की ओर चलता है और दाएँ मुड़ता है। अब वह किस दिशा में है?",en:"Ram walks north and turns right. Which direction is he facing?",hiOptions:["पश्चिम","पूर्व","दक्षिण","उत्तर"],enOptions:["West","East","South","North"],answer:1,why:"उत्तर की दाईं दिशा पूर्व होती है।"},
  {hi:"यदि आज सोमवार है, तो 10 दिन बाद कौन-सा दिन होगा?",en:"If today is Monday, what day will it be after 10 days?",hiOptions:["बुधवार","गुरुवार","शुक्रवार","शनिवार"],enOptions:["Wednesday","Thursday","Friday","Saturday"],answer:1,why:"10 दिन बाद 3 दिन आगे का दिन होगा, यानी गुरुवार।"},
  {hi:"A, B का भाई है और B, C की बहन है। A का C से क्या संबंध है?",en:"A is B's brother and B is C's sister. How is A related to C?",hiOptions:["भाई","बहन","पिता","माता"],enOptions:["Brother","Sister","Father","Mother"],answer:0,why:"A पुरुष है और C का भाई है।"},
  {hi:"अंग्रेजी वर्णमाला में M का स्थान क्या है?",en:"What is the position of M in the English alphabet?",hiOptions:["11","12","13","14"],enOptions:["11","12","13","14"],answer:2,why:"M अंग्रेजी वर्णमाला का 13वाँ अक्षर है।"},
  {hi:"श्रृंखला पूरी करें: 1, 4, 9, 16, ?",en:"Complete the series: 1, 4, 9, 16, ?",hiOptions:["20","24","25","36"],enOptions:["20","24","25","36"],answer:2,why:"ये 1², 2², 3², 4² हैं। अगला 5² = 25."},
  {hi:"यदि SOUTH को HTUOS लिखा जाए, तो NORTH कैसे लिखा जाएगा?",en:"If SOUTH is written as HTUOS, how will NORTH be written?",hiOptions:["HTRON","NHTRO","HTNOR","HRTON"],enOptions:["HTRON","NHTRO","HTNOR","HRTON"],answer:0,why:"शब्द को उल्टे क्रम में लिखा गया है।"},
  {hi:"विषम संख्या चुनें: 2, 4, 8, 16, 18",en:"Find the odd number: 2, 4, 8, 16, 18.",hiOptions:["2","8","16","18"],enOptions:["2","8","16","18"],answer:3,why:"पहली चार संख्याएँ 2 की घातें हैं।"},
  {hi:"एक पंक्ति में रवि बाएँ से 7वें और दाएँ से 9वें स्थान पर है। कुल कितने व्यक्ति हैं?",en:"Ravi is 7th from the left and 9th from the right. How many people are there?",hiOptions:["14","15","16","17"],enOptions:["14","15","16","17"],answer:1,why:"कुल = 7+9-1 = 15."},
  {hi:"किताब : पढ़ना :: भोजन : ?",en:"Book : Reading :: Food : ?",hiOptions:["लिखना","खाना","चलना","सोना"],enOptions:["Writing","Eating","Walking","Sleeping"],answer:1,why:"किताब पढ़ी जाती है और भोजन खाया जाता है।"},
  {hi:"यदि 5 = 25 और 6 = 36, तो 9 = ?",en:"If 5 = 25 and 6 = 36, then 9 = ?",hiOptions:["18","72","81","90"],enOptions:["18","72","81","90"],answer:2,why:"संख्या का वर्ग लिया गया है। 9² = 81."},
  {hi:"एक घड़ी में 3 बजे घंटे और मिनट की सुई के बीच कोण कितना होता है?",en:"What is the angle between the hour and minute hands at 3 o'clock?",hiOptions:["45°","60°","90°","180°"],enOptions:["45°","60°","90°","180°"],answer:2,why:"3 बजे दोनों सुइयों के बीच समकोण होता है।"},
  {hi:"श्रृंखला पूरी करें: A, C, E, G, ?",en:"Complete the series: A, C, E, G, ?",hiOptions:["H","I","J","K"],enOptions:["H","I","J","K"],answer:1,why:"एक अक्षर छोड़कर अगला अक्षर लिया गया है।"},
  {hi:"यदि सभी गुलाब फूल हैं और कुछ फूल लाल हैं, तो कौन-सा निष्कर्ष निश्चित है?",en:"All roses are flowers and some flowers are red. Which conclusion is definitely true?",hiOptions:["सभी गुलाब लाल हैं","सभी फूल गुलाब हैं","सभी गुलाब फूल हैं","कोई गुलाब फूल नहीं है"],enOptions:["All roses are red","All flowers are roses","All roses are flowers","No rose is a flower"],answer:2,why:"यह कथन में सीधे दिया गया है कि सभी गुलाब फूल हैं।"},
  {hi:"विषम चुनें: सोमवार, मंगलवार, जनवरी, बुधवार",en:"Find the odd one out: Monday, Tuesday, January, Wednesday.",hiOptions:["सोमवार","मंगलवार","जनवरी","बुधवार"],enOptions:["Monday","Tuesday","January","Wednesday"],answer:2,why:"जनवरी महीना है, बाकी सप्ताह के दिन हैं।"},
  {hi:"यदि 12 को 144 लिखा जाता है, तो 15 को क्या लिखेंगे?",en:"If 12 is coded as 144, how will 15 be coded?",hiOptions:["125","200","225","250"],enOptions:["125","200","225","250"],answer:2,why:"संख्या का वर्ग लिया गया है। 15² = 225."},
  {hi:"एक व्यक्ति पूर्व की ओर 5 km जाता है और फिर पश्चिम की ओर 5 km लौटता है। प्रारंभिक स्थान से उसकी दूरी कितनी है?",en:"A person travels 5 km east and then 5 km west. How far is he from the starting point?",hiOptions:["0 km","5 km","10 km","15 km"],enOptions:["0 km","5 km","10 km","15 km"],answer:0,why:"वह अपने प्रारंभिक स्थान पर लौट आया है।"}
]);

addQuestions("Police", "General Science", [
  {hi:"मानव शरीर की सबसे बड़ी ग्रंथि कौन-सी है?",en:"Which is the largest gland in the human body?",hiOptions:["अग्न्याशय","यकृत","थायरॉइड","पिट्यूटरी"],enOptions:["Pancreas","Liver","Thyroid","Pituitary"],answer:1,why:"यकृत मानव शरीर की सबसे बड़ी ग्रंथि है।"},
  {hi:"रक्त का लाल रंग किसके कारण होता है?",en:"What gives blood its red colour?",hiOptions:["प्लाज्मा","हीमोग्लोबिन","प्लेटलेट्स","इंसुलिन"],enOptions:["Plasma","Haemoglobin","Platelets","Insulin"],answer:1,why:"हीमोग्लोबिन में लौह युक्त हीम समूह रक्त को लाल रंग देता है।"},
  {hi:"मानव हृदय में कितने कक्ष होते हैं?",en:"How many chambers are there in the human heart?",hiOptions:["2","3","4","5"],enOptions:["2","3","4","5"],answer:2,why:"मानव हृदय में चार कक्ष होते हैं।"},
  {hi:"विटामिन C की कमी से कौन-सा रोग होता है?",en:"Deficiency of vitamin C causes which disease?",hiOptions:["रिकेट्स","स्कर्वी","बेरी-बेरी","रतौंधी"],enOptions:["Rickets","Scurvy","Beriberi","Night blindness"],answer:1,why:"विटामिन C की कमी से स्कर्वी होता है।"},
  {hi:"विटामिन D की कमी से बच्चों में कौन-सा रोग होता है?",en:"Vitamin D deficiency causes which disease in children?",hiOptions:["स्कर्वी","रिकेट्स","एनीमिया","घेंघा"],enOptions:["Scurvy","Rickets","Anaemia","Goitre"],answer:1,why:"विटामिन D की कमी से बच्चों में रिकेट्स होता है।"},
  {hi:"मानव शरीर में सामान्यतः कितनी हड्डियाँ होती हैं?",en:"How many bones are there in an adult human body?",hiOptions:["206","208","210","212"],enOptions:["206","208","210","212"],answer:0,why:"वयस्क मानव शरीर में सामान्यतः 206 हड्डियाँ होती हैं।"},
  {hi:"प्रकाश संश्लेषण में पौधे कौन-सी गैस लेते हैं?",en:"Which gas do plants take in during photosynthesis?",hiOptions:["ऑक्सीजन","नाइट्रोजन","कार्बन डाइऑक्साइड","हाइड्रोजन"],enOptions:["Oxygen","Nitrogen","Carbon dioxide","Hydrogen"],answer:2,why:"प्रकाश संश्लेषण में पौधे कार्बन डाइऑक्साइड लेते हैं।"},
  {hi:"पानी का रासायनिक सूत्र क्या है?",en:"What is the chemical formula of water?",hiOptions:["CO₂","H₂O","O₂","H₂O₂"],enOptions:["CO₂","H₂O","O₂","H₂O₂"],answer:1,why:"पानी के एक अणु में दो हाइड्रोजन और एक ऑक्सीजन परमाणु होते हैं।"},
  {hi:"शुद्ध जल का pH लगभग कितना होता है?",en:"What is the approximate pH of pure water?",hiOptions:["2","5","7","10"],enOptions:["2","5","7","10"],answer:2,why:"25°C पर शुद्ध जल का pH लगभग 7 होता है।"},
  {hi:"बल की SI इकाई क्या है?",en:"What is the SI unit of force?",hiOptions:["जूल","न्यूटन","वाट","पास्कल"],enOptions:["Joule","Newton","Watt","Pascal"],answer:1,why:"बल की SI इकाई न्यूटन है।"},
  {hi:"विद्युत धारा की SI इकाई क्या है?",en:"What is the SI unit of electric current?",hiOptions:["वोल्ट","ओम","एम्पियर","कूलॉम"],enOptions:["Volt","Ohm","Ampere","Coulomb"],answer:2,why:"विद्युत धारा की SI इकाई एम्पियर है।"},
  {hi:"ध्वनि किस माध्यम में यात्रा नहीं कर सकती?",en:"In which medium can sound not travel?",hiOptions:["ठोस","द्रव","गैस","निर्वात"],enOptions:["Solid","Liquid","Gas","Vacuum"],answer:3,why:"ध्वनि को संचरण के लिए माध्यम चाहिए, इसलिए निर्वात में नहीं चलती।"},
  {hi:"सामान्य वायुदाब पर पानी का क्वथनांक कितना है?",en:"What is the boiling point of water at normal atmospheric pressure?",hiOptions:["0°C","50°C","100°C","150°C"],enOptions:["0°C","50°C","100°C","150°C"],answer:2,why:"सामान्य वायुदाब पर पानी 100°C पर उबलता है।"},
  {hi:"मानव शरीर में रक्त को छानने का मुख्य कार्य कौन करता है?",en:"Which organs mainly filter blood in the human body?",hiOptions:["फेफड़े","गुर्दे","हृदय","आमाशय"],enOptions:["Lungs","Kidneys","Heart","Stomach"],answer:1,why:"गुर्दे रक्त से अपशिष्ट पदार्थ छानकर मूत्र बनाते हैं।"},
  {hi:"इंसुलिन हार्मोन किस अंग से निकलता है?",en:"Insulin is secreted by which organ?",hiOptions:["यकृत","अग्न्याशय","हृदय","फेफड़े"],enOptions:["Liver","Pancreas","Heart","Lungs"],answer:1,why:"अग्न्याशय की बीटा कोशिकाएँ इंसुलिन बनाती हैं।"}
]);

console.log("Police GK:", getQuestionCount("Police", "General Knowledge"));
console.log("Police History:", getQuestionCount("Police", "History"));
console.log("Police Geography:", getQuestionCount("Police", "Geography"));
console.log("Police Mathematics:", getQuestionCount("Police", "Mathematics"));
console.log("Police Reasoning:", getQuestionCount("Police", "Reasoning"));
console.log("Police General Science:", getQuestionCount("Police", "General Science"));

console.log(
  "TOTAL POLICE QUESTIONS:",
  QUESTION_BANK.filter(q => q.exam === "Police").length
);

addQuestions("Banking", "Reasoning", [
{hi:"श्रृंखला पूरी करें: 2, 5, 8, 11, ?",en:"Complete the series: 2, 5, 8, 11, ?",hiOptions:["12","13","14","15"],enOptions:["12","13","14","15"],answer:2,why:"हर बार 3 जोड़ा जा रहा है।"},
{hi:"श्रृंखला पूरी करें: 3, 6, 12, 24, ?",en:"Complete the series: 3, 6, 12, 24, ?",hiOptions:["36","42","48","50"],enOptions:["36","42","48","50"],answer:2,why:"हर संख्या को 2 से गुणा किया गया है।"},
{hi:"यदि CAT को DBU लिखा जाता है, तो DOG कैसे लिखा जाएगा?",en:"If CAT is coded as DBU, how is DOG coded?",hiOptions:["EPH","FPI","EOG","DPH"],enOptions:["EPH","FPI","EOG","DPH"],answer:0,why:"हर अक्षर के बाद वाला अक्षर लिया गया है।"},
{hi:"विषम चुनें: सोमवार, मंगलवार, जनवरी, बुधवार",en:"Find the odd one: Monday, Tuesday, January, Wednesday.",hiOptions:["सोमवार","मंगलवार","जनवरी","बुधवार"],enOptions:["Monday","Tuesday","January","Wednesday"],answer:2,why:"जनवरी महीना है, बाकी सप्ताह के दिन हैं।"},
{hi:"A, B का भाई है और B, C की बहन है। A का C से संबंध?",en:"A is B's brother and B is C's sister. How is A related to C?",hiOptions:["भाई","बहन","पिता","माता"],enOptions:["Brother","Sister","Father","Mother"],answer:0,why:"A, C का भाई है।"},
{hi:"अंग्रेजी वर्णमाला में Z का स्थान क्या है?",en:"What is the position of Z in the English alphabet?",hiOptions:["24","25","26","27"],enOptions:["24","25","26","27"],answer:2,why:"Z अंग्रेजी वर्णमाला का 26वाँ अक्षर है।"},
{hi:"यदि आज सोमवार है, तो 15 दिन बाद कौन-सा दिन होगा?",en:"If today is Monday, what day will it be after 15 days?",hiOptions:["सोमवार","मंगलवार","बुधवार","गुरुवार"],enOptions:["Monday","Tuesday","Wednesday","Thursday"],answer:1,why:"15 को 7 से भाग देने पर शेष 1 है।"},
{hi:"श्रृंखला: 1, 4, 9, 16, ?",en:"Complete the series: 1, 4, 9, 16, ?",hiOptions:["20","25","30","36"],enOptions:["20","25","30","36"],answer:1,why:"ये क्रमशः 1², 2², 3², 4² और 5² हैं।"},
{hi:"यदि SOUTH को HTUOS लिखा जाए, तो NORTH कैसे लिखा जाएगा?",en:"If SOUTH is written as HTUOS, how is NORTH written?",hiOptions:["HTRON","HRTON","NHTRO","HTNOR"],enOptions:["HTRON","HRTON","NHTRO","HTNOR"],answer:0,why:"शब्द को उल्टा लिखा गया है।"},
{hi:"किताब : पढ़ना :: भोजन : ?",en:"Book : Reading :: Food : ?",hiOptions:["सोना","खाना","लिखना","चलना"],enOptions:["Sleeping","Eating","Writing","Walking"],answer:1,why:"किताब पढ़ी जाती है और भोजन खाया जाता है।"},
{hi:"5, 10, 20, 40, ?",en:"Complete the series: 5, 10, 20, 40, ?",hiOptions:["50","60","80","100"],enOptions:["50","60","80","100"],answer:2,why:"हर बार संख्या दोगुनी हो रही है।"},
{hi:"एक पंक्ति में रवि बाएँ से 8वें और दाएँ से 12वें स्थान पर है। कुल कितने व्यक्ति हैं?",en:"Ravi is 8th from the left and 12th from the right. How many people are there?",hiOptions:["18","19","20","21"],enOptions:["18","19","20","21"],answer:1,why:"8 + 12 - 1 = 19."},
{hi:"यदि 4 = 16 और 7 = 49, तो 9 = ?",en:"If 4 = 16 and 7 = 49, then 9 = ?",hiOptions:["18","72","81","90"],enOptions:["18","72","81","90"],answer:2,why:"संख्या का वर्ग लिया गया है।"},
{hi:"घड़ी में 6 बजे दोनों सुइयों के बीच कोण कितना होता है?",en:"What is the angle between clock hands at 6 o'clock?",hiOptions:["90°","120°","180°","360°"],enOptions:["90°","120°","180°","360°"],answer:2,why:"6 बजे दोनों सुइयाँ एक सीधी रेखा बनाती हैं।"},
{hi:"विषम चुनें: 2, 3, 5, 9, 11",en:"Find the odd one: 2, 3, 5, 9, 11.",hiOptions:["2","5","9","11"],enOptions:["2","5","9","11"],answer:2,why:"9 अभाज्य संख्या नहीं है।"},
{hi:"यदि सभी पेन स्टेशनरी हैं और सभी स्टेशनरी उपयोगी हैं, तो सही निष्कर्ष क्या है?",en:"All pens are stationery and all stationery are useful. What follows?",hiOptions:["सभी पेन उपयोगी हैं","सभी उपयोगी पेन हैं","कोई पेन उपयोगी नहीं","कोई निष्कर्ष नहीं"],enOptions:["All pens are useful","All useful things are pens","No pen is useful","No conclusion"],answer:0,why:"पेन स्टेशनरी हैं और स्टेशनरी उपयोगी है।"},
{hi:"श्रृंखला: B, D, F, H, ?",en:"Complete the series: B, D, F, H, ?",hiOptions:["I","J","K","L"],enOptions:["I","J","K","L"],answer:1,why:"एक अक्षर छोड़कर अगला अक्षर लिया गया है।"},
{hi:"राम उत्तर की ओर चलता है और बाएँ मुड़ता है। अब वह किस दिशा में है?",en:"Ram walks north and turns left. Which direction is he facing?",hiOptions:["पूर्व","पश्चिम","दक्षिण","उत्तर"],enOptions:["East","West","South","North"],answer:1,why:"उत्तर की बाईं दिशा पश्चिम है।"},
{hi:"यदि 12 का संबंध 144 से है, तो 15 का संबंध किससे होगा?",en:"If 12 is related to 144, then 15 is related to:",hiOptions:["125","200","225","250"],enOptions:["125","200","225","250"],answer:2,why:"12² = 144 और 15² = 225."},
{hi:"विषम चुनें: त्रिभुज, वर्ग, वृत्त, मेज",en:"Find the odd one: Triangle, Square, Circle, Table.",hiOptions:["त्रिभुज","वर्ग","वृत्त","मेज"],enOptions:["Triangle","Square","Circle","Table"],answer:3,why:"मेज एक वस्तु है, बाकी ज्यामितीय आकृतियाँ हैं।"}
]);

addQuestions("Banking", "Quantitative Aptitude", [
{hi:"400 का 25% कितना है?",en:"What is 25% of 400?",hiOptions:["50","75","100","125"],enOptions:["50","75","100","125"],answer:2,why:"400 × 25/100 = 100."},
{hi:"800 का 15% कितना है?",en:"What is 15% of 800?",hiOptions:["100","110","120","140"],enOptions:["100","110","120","140"],answer:2,why:"800 × 15/100 = 120."},
{hi:"12 और 18 का HCF कितना है?",en:"Find the HCF of 12 and 18.",hiOptions:["3","6","9","12"],enOptions:["3","6","9","12"],answer:1,why:"HCF = 6."},
{hi:"8 और 12 का LCM कितना है?",en:"Find the LCM of 8 and 12.",hiOptions:["16","20","24","36"],enOptions:["16","20","24","36"],answer:2,why:"LCM = 24."},
{hi:"5 संख्याओं का औसत 20 है। योग कितना है?",en:"The average of 5 numbers is 20. Find their sum.",hiOptions:["80","90","100","120"],enOptions:["80","90","100","120"],answer:2,why:"योग = 20 × 5 = 100."},
{hi:"₹1000 पर 10% वार्षिक दर से 2 वर्ष का साधारण ब्याज कितना होगा?",en:"Find simple interest on ₹1000 at 10% for 2 years.",hiOptions:["100","150","200","250"],enOptions:["100","150","200","250"],answer:2,why:"SI = PRT/100 = 200."},
{hi:"एक वस्तु ₹500 में खरीदी और ₹600 में बेची। लाभ प्रतिशत कितना है?",en:"An item is bought for ₹500 and sold for ₹600. Find profit percentage.",hiOptions:["10%","15%","20%","25%"],enOptions:["10%","15%","20%","25%"],answer:2,why:"लाभ 100 रुपये है। 100/500 × 100 = 20%."},
{hi:"60 km/h की गति से 3 घंटे में कितनी दूरी होगी?",en:"Find distance travelled at 60 km/h in 3 hours.",hiOptions:["120 km","150 km","180 km","200 km"],enOptions:["120 km","150 km","180 km","200 km"],answer:2,why:"दूरी = गति × समय = 180 km."},
{hi:"एक काम 10 दिन में होता है। एक दिन का काम कितना है?",en:"A job is completed in 10 days. What is one day's work?",hiOptions:["1/5","1/10","1/15","1/20"],enOptions:["1/5","1/10","1/15","1/20"],answer:1,why:"एक दिन का काम 1/10 है।"},
{hi:"3:5 के अनुपात में 40 बाँटने पर पहला भाग कितना होगा?",en:"Divide 40 in the ratio 3:5. Find the first part.",hiOptions:["10","15","20","25"],enOptions:["10","15","20","25"],answer:1,why:"40 × 3/8 = 15."},
{hi:"यदि x + 5 = 12, तो x कितना है?",en:"If x + 5 = 12, find x.",hiOptions:["5","6","7","8"],enOptions:["5","6","7","8"],answer:2,why:"x = 12 - 5 = 7."},
{hi:"√225 का मान क्या है?",en:"Find √225.",hiOptions:["12","13","14","15"],enOptions:["12","13","14","15"],answer:3,why:"15 × 15 = 225."},
{hi:"एक वर्ग की भुजा 8 cm है। क्षेत्रफल कितना है?",en:"A square has side 8 cm. Find its area.",hiOptions:["32","48","64","72"],enOptions:["32","48","64","72"],answer:2,why:"क्षेत्रफल = 8 × 8 = 64 cm²."},
{hi:"एक आयत की लंबाई 12 cm और चौड़ाई 5 cm है। परिमाप कितना है?",en:"A rectangle has length 12 cm and width 5 cm. Find its perimeter.",hiOptions:["17","24","34","60"],enOptions:["17","24","34","60"],answer:2,why:"2 × (12 + 5) = 34 cm."},
{hi:"₹2000 पर 5% वार्षिक दर से 3 वर्ष का साधारण ब्याज कितना होगा?",en:"Find simple interest on ₹2000 at 5% for 3 years.",hiOptions:["200","250","300","350"],enOptions:["200","250","300","350"],answer:2,why:"SI = 2000 × 5 × 3 / 100 = ₹300."},
{hi:"एक संख्या 20% बढ़कर 120 हो जाती है। मूल संख्या क्या थी?",en:"A number increases by 20% to become 120. Find the original number.",hiOptions:["90","100","110","115"],enOptions:["90","100","110","115"],answer:1,why:"मूल संख्या = 120/1.2 = 100."},
{hi:"दो संख्याओं का अनुपात 2:3 है और योग 50 है। बड़ी संख्या क्या है?",en:"Two numbers are in the ratio 2:3 and their sum is 50. Find the larger number.",hiOptions:["20","25","30","35"],enOptions:["20","25","30","35"],answer:2,why:"50 × 3/5 = 30."},
{hi:"एक ट्रेन 60 km/h की गति से 30 मिनट चलती है। दूरी कितनी होगी?",en:"A train travels at 60 km/h for 30 minutes. Find the distance.",hiOptions:["15 km","20 km","30 km","60 km"],enOptions:["15 km","20 km","30 km","60 km"],answer:2,why:"30 मिनट = 0.5 घंटा। दूरी = 60 × 0.5 = 30 km."},
{hi:"यदि 10 मजदूर काम 6 दिन में करते हैं, तो समान गति से 5 मजदूर कितने दिन लेंगे?",en:"10 workers finish a job in 6 days. How many days will 5 workers take?",hiOptions:["3","6","9","12"],enOptions:["3","6","9","12"],answer:3,why:"मजदूर आधे होने पर समय दोगुना होगा: 12 दिन।"},
{hi:"किसी संख्या का 3/4 भाग 60 है। संख्या क्या है?",en:"Three-fourths of a number is 60. Find the number.",hiOptions:["70","75","80","90"],enOptions:["70","75","80","90"],answer:2,why:"संख्या = 60 × 4/3 = 80."}
]);

addQuestions("Banking", "English", [
{hi:"Choose the synonym of 'Happy'.",en:"Choose the synonym of 'Happy'.",hiOptions:["Sad","Joyful","Angry","Weak"],enOptions:["Sad","Joyful","Angry","Weak"],answer:1,why:"Joyful का अर्थ प्रसन्न होता है।"},
{hi:"Choose the antonym of 'Ancient'.",en:"Choose the antonym of 'Ancient'.",hiOptions:["Old","Modern","Historic","Past"],enOptions:["Old","Modern","Historic","Past"],answer:1,why:"Ancient का विलोम Modern है।"},
{hi:"Fill in the blank: She ___ to school every day.",en:"Fill in the blank: She ___ to school every day.",hiOptions:["go","goes","going","gone"],enOptions:["go","goes","going","gone"],answer:1,why:"She के साथ simple present में goes आता है।"},
{hi:"Choose the correct spelling.",en:"Choose the correct spelling.",hiOptions:["Recieve","Receive","Receeve","Receve"],enOptions:["Recieve","Receive","Receeve","Receve"],answer:1,why:"सही spelling Receive है।"},
{hi:"Choose the plural of 'Child'.",en:"Choose the plural of 'Child'.",hiOptions:["Childs","Childes","Children","Childrens"],enOptions:["Childs","Childes","Children","Childrens"],answer:2,why:"Child का plural Children है।"},
{hi:"Fill in the blank: He is ___ honest man.",en:"Fill in the blank: He is ___ honest man.",hiOptions:["a","an","the","no article"],enOptions:["a","an","the","no article"],answer:1,why:"Honest में h silent है, इसलिए an आता है।"},
{hi:"Choose the antonym of 'Expand'.",en:"Choose the antonym of 'Expand'.",hiOptions:["Increase","Extend","Contract","Enlarge"],enOptions:["Increase","Extend","Contract","Enlarge"],answer:2,why:"Expand का विलोम Contract है।"},
{hi:"Choose the synonym of 'Rapid'.",en:"Choose the synonym of 'Rapid'.",hiOptions:["Slow","Fast","Weak","Late"],enOptions:["Slow","Fast","Weak","Late"],answer:1,why:"Rapid का अर्थ तेज होता है।"},
{hi:"Fill in the blank: They ___ playing cricket.",en:"Fill in the blank: They ___ playing cricket.",hiOptions:["is","am","are","was"],enOptions:["is","am","are","was"],answer:2,why:"They के साथ are का प्रयोग होता है।"},
{hi:"Choose the correct past tense of 'Go'.",en:"Choose the correct past tense of 'Go'.",hiOptions:["Goed","Gone","Went","Going"],enOptions:["Goed","Gone","Went","Going"],answer:2,why:"Go का past tense Went है।"},
{hi:"Choose the correct preposition: He is good ___ mathematics.",en:"Choose the correct preposition: He is good ___ mathematics.",hiOptions:["in","at","on","for"],enOptions:["in","at","on","for"],answer:1,why:"Good at का प्रयोग किया जाता है।"},
{hi:"Choose the antonym of 'Victory'.",en:"Choose the antonym of 'Victory'.",hiOptions:["Success","Win","Defeat","Achievement"],enOptions:["Success","Win","Defeat","Achievement"],answer:2,why:"Victory का विलोम Defeat है।"},
{hi:"Choose the synonym of 'Begin'.",en:"Choose the synonym of 'Begin'.",hiOptions:["End","Start","Stop","Close"],enOptions:["End","Start","Stop","Close"],answer:1,why:"Begin का अर्थ Start है।"},
{hi:"Fill in the blank: I have lived here ___ 2020.",en:"Fill in the blank: I have lived here ___ 2020.",hiOptions:["for","since","from","by"],enOptions:["for","since","from","by"],answer:1,why:"किसी निश्चित समय के लिए Since प्रयोग होता है।"},
{hi:"Identify the noun in: 'The boy runs fast.'",en:"Identify the noun in: 'The boy runs fast.'",hiOptions:["The","Boy","Runs","Fast"],enOptions:["The","Boy","Runs","Fast"],answer:1,why:"Boy एक व्यक्ति का नाम/संज्ञा है।"},
{hi:"Choose the correct passive voice: Ram writes a letter.",en:"Choose the correct passive voice: Ram writes a letter.",hiOptions:["A letter is written by Ram.","A letter was written by Ram.","Ram is written a letter.","A letter has written Ram."],enOptions:["A letter is written by Ram.","A letter was written by Ram.","Ram is written a letter.","A letter has written Ram."],answer:0,why:"Simple present passive: is/am/are + V3."},
{hi:"Choose the correct sentence.",en:"Choose the correct sentence.",hiOptions:["He do not know.","He does not knows.","He does not know.","He don't knows."],enOptions:["He do not know.","He does not knows.","He does not know.","He don't knows."],answer:2,why:"Does के बाद verb की first form आती है।"},
{hi:"Choose the antonym of 'Generous'.",en:"Choose the antonym of 'Generous'.",hiOptions:["Kind","Helpful","Stingy","Noble"],enOptions:["Kind","Helpful","Stingy","Noble"],answer:2,why:"Generous का विलोम Stingy है।"},
{hi:"Choose the synonym of 'Accurate'.",en:"Choose the synonym of 'Accurate'.",hiOptions:["Wrong","Correct","False","Unclear"],enOptions:["Wrong","Correct","False","Unclear"],answer:1,why:"Accurate का अर्थ सही या सटीक है।"},
{hi:"Fill in the blank: Neither Ram nor Shyam ___ present.",en:"Fill in the blank: Neither Ram nor Shyam ___ present.",hiOptions:["are","were","is","have"],enOptions:["are","were","is","have"],answer:2,why:"Neither...nor में निकटतम subject Shyam singular है, इसलिए is आएगा।"}
]);

addQuestions("Banking", "Banking Awareness", [
{hi:"RBI की स्थापना किस वर्ष हुई?",en:"In which year was RBI established?",hiOptions:["1930","1935","1947","1950"],enOptions:["1930","1935","1947","1950"],answer:1,why:"RBI की स्थापना 1 अप्रैल 1935 को हुई।"},
{hi:"RBI का मुख्यालय कहाँ है?",en:"Where is the headquarters of RBI?",hiOptions:["नई दिल्ली","मुंबई","कोलकाता","चेन्नई"],enOptions:["New Delhi","Mumbai","Kolkata","Chennai"],answer:1,why:"RBI का मुख्यालय मुंबई में है।"},
{hi:"भारत में अधिकांश बैंक नोट कौन जारी करता है?",en:"Who issues most banknotes in India?",hiOptions:["SBI","RBI","SEBI","NABARD"],enOptions:["SBI","RBI","SEBI","NABARD"],answer:1,why:"एक रुपये के नोट को छोड़कर अधिकांश बैंक नोट RBI जारी करता है।"},
{hi:"भारत में एक रुपये का नोट कौन जारी करता है?",en:"Who issues the one-rupee note in India?",hiOptions:["RBI","वित्त मंत्रालय","SBI","SEBI"],enOptions:["RBI","Ministry of Finance","SBI","SEBI"],answer:1,why:"एक रुपये का नोट भारत सरकार के वित्त मंत्रालय द्वारा जारी किया जाता है।"},
{hi:"SBI की स्थापना किस वर्ष हुई?",en:"In which year was SBI established in its present form?",hiOptions:["1935","1947","1955","1969"],enOptions:["1935","1947","1955","1969"],answer:2,why:"State Bank of India का गठन 1955 में हुआ।"},
{hi:"भारत में बैंकों का राष्ट्रीयकरण पहली बार बड़े स्तर पर कब हुआ?",en:"When did the first major nationalisation of banks take place in India?",hiOptions:["1955","1969","1980","1991"],enOptions:["1955","1969","1980","1991"],answer:1,why:"14 प्रमुख बैंकों का राष्ट्रीयकरण 1969 में हुआ।"},
{hi:"NEFT का पूरा नाम क्या है?",en:"What is the full form of NEFT?",hiOptions:["National Electronic Funds Transfer","National Easy Finance Transfer","New Electronic Fund Technology","National Exchange Fund Transfer"],enOptions:["National Electronic Funds Transfer","National Easy Finance Transfer","New Electronic Fund Technology","National Exchange Fund Transfer"],answer:0,why:"NEFT का पूरा नाम National Electronic Funds Transfer है।"},
{hi:"RTGS का पूरा नाम क्या है?",en:"What is the full form of RTGS?",hiOptions:["Real Time Gross Settlement","Rapid Transfer General System","Real Transfer Government Service","Reserve Time Gross System"],enOptions:["Real Time Gross Settlement","Rapid Transfer General System","Real Transfer Government Service","Reserve Time Gross System"],answer:0,why:"RTGS का पूरा नाम Real Time Gross Settlement है।"},
{hi:"UPI का पूरा नाम क्या है?",en:"What is the full form of UPI?",hiOptions:["Unified Payments Interface","Universal Payment India","United Payment Internet","Unique Payment Interface"],enOptions:["Unified Payments Interface","Universal Payment India","United Payment Internet","Unique Payment Interface"],answer:0,why:"UPI का पूरा नाम Unified Payments Interface है।"},
{hi:"भारत में UPI किस संस्था ने विकसित किया?",en:"Which organisation developed UPI in India?",hiOptions:["RBI","NPCI","SBI","SEBI"],enOptions:["RBI","NPCI","SBI","SEBI"],answer:1,why:"UPI को NPCI ने विकसित किया।"},
{hi:"ATM का पूरा नाम क्या है?",en:"What is the full form of ATM?",hiOptions:["Automated Teller Machine","Automatic Transfer Money","Any Time Money","Advanced Teller Method"],enOptions:["Automated Teller Machine","Automatic Transfer Money","Any Time Money","Advanced Teller Method"],answer:0,why:"ATM का पूरा नाम Automated Teller Machine है।"},
{hi:"KYC का पूरा नाम क्या है?",en:"What is the full form of KYC?",hiOptions:["Know Your Customer","Keep Your Cash","Know Your Credit","Keep Your Customer"],enOptions:["Know Your Customer","Keep Your Cash","Know Your Credit","Keep Your Customer"],answer:0,why:"KYC का अर्थ Know Your Customer है।"},
{hi:"बैंकों में CRR का पूरा नाम क्या है?",en:"What is the full form of CRR in banking?",hiOptions:["Cash Reserve Ratio","Credit Reserve Rate","Cash Return Ratio","Customer Reserve Ratio"],enOptions:["Cash Reserve Ratio","Credit Reserve Rate","Cash Return Ratio","Customer Reserve Ratio"],answer:0,why:"CRR का पूरा नाम Cash Reserve Ratio है।"},
{hi:"बैंकिंग में SLR का पूरा नाम क्या है?",en:"What is the full form of SLR in banking?",hiOptions:["Statutory Liquidity Ratio","Special Lending Rate","State Liquidity Reserve","Standard Loan Ratio"],enOptions:["Statutory Liquidity Ratio","Special Lending Rate","State Liquidity Reserve","Standard Loan Ratio"],answer:0,why:"SLR का पूरा नाम Statutory Liquidity Ratio है।"},
{hi:"NABARD मुख्य रूप से किस क्षेत्र से संबंधित है?",en:"NABARD is primarily associated with which sector?",hiOptions:["शेयर बाजार","कृषि और ग्रामीण विकास","बीमा","विदेश व्यापार"],enOptions:["Stock market","Agriculture and rural development","Insurance","Foreign trade"],answer:1,why:"NABARD कृषि और ग्रामीण विकास के लिए प्रमुख वित्तीय संस्था है।"},
{hi:"भारत में बैंक जमा पर बीमा की अधिकतम सीमा सामान्यतः कितनी है?",en:"What is the maximum deposit insurance cover in India per depositor per bank?",hiOptions:["₹1 लाख","₹2 लाख","₹5 लाख","₹10 लाख"],enOptions:["₹1 lakh","₹2 lakh","₹5 lakh","₹10 lakh"],answer:2,why:"DICGC बीमा सीमा प्रति जमाकर्ता प्रति बैंक ₹5 लाख है।"},
{hi:"बैंक में बचत खाता किसके लिए उपयोगी है?",en:"A savings account is primarily used for:",hiOptions:["बचत और दैनिक लेन-देन","केवल शेयर खरीदने","केवल कर भुगतान","केवल विदेशी व्यापार"],enOptions:["Savings and everyday transactions","Only buying shares","Only paying taxes","Only foreign trade"],answer:0,why:"बचत खाता पैसे सुरक्षित रखने और लेन-देन के लिए उपयोगी है।"},
{hi:"भारत में मौद्रिक नीति कौन निर्धारित करता है?",en:"Who determines monetary policy in India?",hiOptions:["SEBI","RBI की मौद्रिक नीति समिति","SBI","वित्त आयोग"],enOptions:["SEBI","RBI's Monetary Policy Committee","SBI","Finance Commission"],answer:1,why:"RBI की मौद्रिक नीति समिति नीतिगत ब्याज दर तय करती है।"},
{hi:"बैंक द्वारा दिए गए ऋण पर लिया जाने वाला अतिरिक्त पैसा क्या कहलाता है?",en:"What is the additional amount charged on a loan called?",hiOptions:["लाभांश","ब्याज","पूँजी","कर"],enOptions:["Dividend","Interest","Capital","Tax"],answer:1,why:"ऋण पर लिया जाने वाला अतिरिक्त पैसा ब्याज कहलाता है।"},
{hi:"भारत में वित्तीय समावेशन का उद्देश्य क्या है?",en:"What is the objective of financial inclusion in India?",hiOptions:["सभी को वित्तीय सेवाओं तक पहुँच देना","केवल बड़े उद्योगों को ऋण देना","केवल नकद लेन-देन बढ़ाना","बैंक बंद करना"],enOptions:["Provide access to financial services to all","Lend only to large industries","Increase only cash transactions","Close banks"],answer:0,why:"वित्तीय समावेशन का लक्ष्य सभी वर्गों तक उपयोगी वित्तीय सेवाएँ पहुँचाना है।"}
]);

addQuestions("Banking", "Computer Knowledge", [
{hi:"कंप्यूटर का मस्तिष्क किसे कहा जाता है?",en:"Which part is called the brain of a computer?",hiOptions:["RAM","CPU","Monitor","Keyboard"],enOptions:["RAM","CPU","Monitor","Keyboard"],answer:1,why:"CPU निर्देशों को प्रोसेस करता है।"},
{hi:"CPU का पूरा नाम क्या है?",en:"What is the full form of CPU?",hiOptions:["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing User"],enOptions:["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing User"],answer:0,why:"CPU का पूरा नाम Central Processing Unit है।"},
{hi:"RAM किस प्रकार की मेमोरी है?",en:"What type of memory is RAM?",hiOptions:["स्थायी","अस्थायी","केवल पढ़ने योग्य","ऑप्टिकल"],enOptions:["Permanent","Volatile","Read-only","Optical"],answer:1,why:"RAM में बिजली बंद होने पर डेटा सामान्यतः मिट जाता है।"},
{hi:"ROM का पूरा नाम क्या है?",en:"What is the full form of ROM?",hiOptions:["Read Only Memory","Random Only Memory","Read Open Memory","Run Only Machine"],enOptions:["Read Only Memory","Random Only Memory","Read Open Memory","Run Only Machine"],answer:0,why:"ROM का पूरा नाम Read Only Memory है।"},
{hi:"कंप्यूटर में डेटा की सबसे छोटी इकाई क्या है?",en:"What is the smallest unit of data in a computer?",hiOptions:["Byte","Bit","KB","MB"],enOptions:["Byte","Bit","KB","MB"],answer:1,why:"Bit सबसे छोटी डेटा इकाई है।"},
{hi:"1 Byte में कितने Bits होते हैं?",en:"How many bits are there in one byte?",hiOptions:["4","8","16","32"],enOptions:["4","8","16","32"],answer:1,why:"1 Byte = 8 Bits."},
{hi:"WWW का पूरा नाम क्या है?",en:"What is the full form of WWW?",hiOptions:["World Wide Web","World Web Window","Wide World Website","Web World Wide"],enOptions:["World Wide Web","World Web Window","Wide World Website","Web World Wide"],answer:0,why:"WWW का अर्थ World Wide Web है।"},
{hi:"ई-मेल का पूरा नाम क्या है?",en:"What is the full form of E-mail?",hiOptions:["Electronic Mail","Easy Mail","Express Mail","External Mail"],enOptions:["Electronic Mail","Easy Mail","Express Mail","External Mail"],answer:0,why:"E-mail का पूरा नाम Electronic Mail है।"},
{hi:"कंप्यूटर में Copy करने की शॉर्टकट कुंजी क्या है?",en:"What is the keyboard shortcut for Copy?",hiOptions:["Ctrl + X","Ctrl + C","Ctrl + V","Ctrl + Z"],enOptions:["Ctrl + X","Ctrl + C","Ctrl + V","Ctrl + Z"],answer:1,why:"Ctrl + C से कॉपी किया जाता है।"},
{hi:"कंप्यूटर में Paste की शॉर्टकट कुंजी क्या है?",en:"What is the keyboard shortcut for Paste?",hiOptions:["Ctrl + A","Ctrl + P","Ctrl + V","Ctrl + S"],enOptions:["Ctrl + A","Ctrl + P","Ctrl + V","Ctrl + S"],answer:2,why:"Ctrl + V से पेस्ट किया जाता है।"},
{hi:"कंप्यूटर में Save की शॉर्टकट कुंजी क्या है?",en:"What is the keyboard shortcut for Save?",hiOptions:["Ctrl + S","Ctrl + D","Ctrl + E","Ctrl + F"],enOptions:["Ctrl + S","Ctrl + D","Ctrl + E","Ctrl + F"],answer:0,why:"Ctrl + S से फाइल सेव होती है।"},
{hi:"इनमें से कौन-सा Operating System है?",en:"Which of the following is an operating system?",hiOptions:["MS Word","Windows","Google Chrome","Excel"],enOptions:["MS Word","Windows","Google Chrome","Excel"],answer:1,why:"Windows एक ऑपरेटिंग सिस्टम है।"},
{hi:"इनमें से कौन-सा वेब ब्राउज़र है?",en:"Which of the following is a web browser?",hiOptions:["Google Chrome","MS Excel","Windows","Paint"],enOptions:["Google Chrome","MS Excel","Windows","Paint"],answer:0,why:"Google Chrome एक वेब ब्राउज़र है।"},
{hi:"कंप्यूटर वायरस क्या है?",en:"What is a computer virus?",hiOptions:["हार्डवेयर","हानिकारक प्रोग्राम","इनपुट डिवाइस","ऑपरेटिंग सिस्टम"],enOptions:["Hardware","Malicious program","Input device","Operating system"],answer:1,why:"कंप्यूटर वायरस नुकसान पहुँचाने वाला प्रोग्राम है।"},
{hi:"फिशिंग का उद्देश्य सामान्यतः क्या होता है?",en:"What is the usual purpose of phishing?",hiOptions:["गति बढ़ाना","गोपनीय जानकारी चुराना","प्रिंट करना","फाइल सेव करना"],enOptions:["Increase speed","Steal sensitive information","Print","Save files"],answer:1,why:"फिशिंग में धोखे से पासवर्ड या बैंकिंग जानकारी हासिल की जाती है।"},
{hi:"इनमें से कौन-सा Input Device है?",en:"Which of these is an input device?",hiOptions:["Monitor","Printer","Keyboard","Speaker"],enOptions:["Monitor","Printer","Keyboard","Speaker"],answer:2,why:"Keyboard से कंप्यूटर में डेटा दिया जाता है।"},
{hi:"इनमें से कौन-सा Output Device है?",en:"Which of these is an output device?",hiOptions:["Mouse","Keyboard","Scanner","Monitor"],enOptions:["Mouse","Keyboard","Scanner","Monitor"],answer:3,why:"Monitor परिणाम दिखाता है।"},
{hi:"MS Excel का उपयोग मुख्यतः किसलिए किया जाता है?",en:"MS Excel is mainly used for:",hiOptions:["स्प्रेडशीट और गणना","वीडियो एडिटिंग","वेब ब्राउजिंग","ऑपरेटिंग सिस्टम"],enOptions:["Spreadsheets and calculations","Video editing","Web browsing","Operating system"],answer:0,why:"Excel में डेटा, तालिकाएँ और गणनाएँ की जाती हैं।"},
{hi:"PDF का पूरा नाम क्या है?",en:"What is the full form of PDF?",hiOptions:["Portable Document Format","Personal Data File","Printed Document Form","Public Digital File"],enOptions:["Portable Document Format","Personal Data File","Printed Document Form","Public Digital File"],answer:0,why:"PDF का पूरा नाम Portable Document Format है।"},
{hi:"इंटरनेट पर सुरक्षित पासवर्ड कैसा होना चाहिए?",en:"What should a secure password be like?",hiOptions:["केवल नाम","123456","लंबा और अक्षर-अंक-चिह्नों का मिश्रण","जन्मतिथि"],enOptions:["Only a name","123456","Long and a mix of letters, numbers and symbols","Date of birth"],answer:2,why:"लंबा और अनोखा पासवर्ड अकाउंट की सुरक्षा बेहतर करता है।"}
]);

console.log("Banking Reasoning:", getQuestionCount("Banking", "Reasoning"));
console.log("Banking Maths:", getQuestionCount("Banking", "Quantitative Aptitude"));
console.log("Banking English:", getQuestionCount("Banking", "English"));
console.log("Banking Awareness:", getQuestionCount("Banking", "Banking Awareness"));
console.log("Banking Computer:", getQuestionCount("Banking", "Computer Knowledge"));
console.log("TOTAL BANKING QUESTIONS:", QUESTION_BANK.filter(q => q.exam === "Banking").length);

addQuestions("UPSC", "History", [
{hi:"सिंधु घाटी सभ्यता का प्रसिद्ध बंदरगाह कौन-सा था?",en:"Which was a famous port of the Indus Valley Civilization?",hiOptions:["हड़प्पा","लोथल","कालीबंगा","रोपड़"],enOptions:["Harappa","Lothal","Kalibangan","Ropar"],answer:1,why:"लोथल गुजरात में स्थित एक प्रमुख हड़प्पाई बंदरगाह था।"},
{hi:"सबसे प्राचीन वेद कौन-सा है?",en:"Which is the oldest Veda?",hiOptions:["सामवेद","यजुर्वेद","ऋग्वेद","अथर्ववेद"],enOptions:["Samaveda","Yajurveda","Rigveda","Atharvaveda"],answer:2,why:"ऋग्वेद सबसे प्राचीन वेद माना जाता है।"},
{hi:"गौतम बुद्ध को ज्ञान की प्राप्ति कहाँ हुई थी?",en:"Where did Gautama Buddha attain enlightenment?",hiOptions:["लुंबिनी","बोधगया","सारनाथ","कुशीनगर"],enOptions:["Lumbini","Bodh Gaya","Sarnath","Kushinagar"],answer:1,why:"बुद्ध को बोधगया में बोधिवृक्ष के नीचे ज्ञान प्राप्त हुआ।"},
{hi:"जैन धर्म के 24वें तीर्थंकर कौन थे?",en:"Who was the 24th Tirthankara of Jainism?",hiOptions:["ऋषभदेव","पार्श्वनाथ","महावीर","नेमिनाथ"],enOptions:["Rishabhanatha","Parshvanatha","Mahavira","Neminatha"],answer:2,why:"महावीर जैन धर्म के 24वें तीर्थंकर थे।"},
{hi:"मौर्य साम्राज्य की स्थापना किसने की?",en:"Who founded the Maurya Empire?",hiOptions:["अशोक","चंद्रगुप्त मौर्य","बिंदुसार","कनिष्क"],enOptions:["Ashoka","Chandragupta Maurya","Bindusara","Kanishka"],answer:1,why:"चंद्रगुप्त मौर्य ने चाणक्य की सहायता से मौर्य साम्राज्य स्थापित किया।"},
{hi:"अशोक के अधिकांश अभिलेख किस भाषा में हैं?",en:"Most of Ashoka's inscriptions were written in which language?",hiOptions:["संस्कृत","प्राकृत","पाली","तमिल"],enOptions:["Sanskrit","Prakrit","Pali","Tamil"],answer:1,why:"अशोक के अधिकांश अभिलेख प्राकृत भाषा में हैं।"},
{hi:"गुप्त काल को सामान्यतः किस नाम से जाना जाता है?",en:"The Gupta period is commonly known as which age?",hiOptions:["अंधकार युग","स्वर्ण युग","लौह युग","वैदिक युग"],enOptions:["Dark Age","Golden Age","Iron Age","Vedic Age"],answer:1,why:"कला, साहित्य और विज्ञान की उन्नति के कारण इसे स्वर्ण युग कहा जाता है।"},
{hi:"नालंदा विश्वविद्यालय की स्थापना परंपरागत रूप से किस गुप्त शासक से जोड़ी जाती है?",en:"Nalanda University is traditionally associated with which Gupta ruler's foundation?",hiOptions:["समुद्रगुप्त","कुमारगुप्त प्रथम","स्कंदगुप्त","चंद्रगुप्त द्वितीय"],enOptions:["Samudragupta","Kumaragupta I","Skandagupta","Chandragupta II"],answer:1,why:"नालंदा की स्थापना सामान्यतः कुमारगुप्त प्रथम से जोड़ी जाती है।"},
{hi:"दिल्ली सल्तनत का पहला शासक कौन था?",en:"Who was the first ruler of the Delhi Sultanate?",hiOptions:["इल्तुतमिश","कुतुबुद्दीन ऐबक","बलबन","अलाउद्दीन खिलजी"],enOptions:["Iltutmish","Qutb-ud-din Aibak","Balban","Alauddin Khalji"],answer:1,why:"कुतुबुद्दीन ऐबक ने गुलाम वंश की स्थापना की।"},
{hi:"बाजार नियंत्रण नीति किस सुल्तान से संबंधित है?",en:"Market control policy is associated with which Sultan?",hiOptions:["बलबन","अलाउद्दीन खिलजी","फिरोज शाह तुगलक","इब्राहिम लोदी"],enOptions:["Balban","Alauddin Khalji","Firoz Shah Tughlaq","Ibrahim Lodi"],answer:1,why:"अलाउद्दीन खिलजी ने कीमतों और बाजार पर नियंत्रण की नीति अपनाई।"},
{hi:"मुगल साम्राज्य की स्थापना किस युद्ध के बाद हुई?",en:"The Mughal Empire was established after which battle?",hiOptions:["पानीपत का प्रथम युद्ध","प्लासी का युद्ध","बक्सर का युद्ध","खानवा का युद्ध"],enOptions:["First Battle of Panipat","Battle of Plassey","Battle of Buxar","Battle of Khanwa"],answer:0,why:"1526 में बाबर ने इब्राहिम लोदी को हराया।"},
{hi:"दीन-ए-इलाही किसने शुरू किया?",en:"Who introduced Din-i Ilahi?",hiOptions:["बाबर","अकबर","जहाँगीर","शाहजहाँ"],enOptions:["Babur","Akbar","Jahangir","Shah Jahan"],answer:1,why:"अकबर ने 1582 में दीन-ए-इलाही की शुरुआत की।"},
{hi:"स्थायी बंदोबस्त किसने लागू किया?",en:"Who introduced the Permanent Settlement?",hiOptions:["लॉर्ड डलहौजी","लॉर्ड कॉर्नवालिस","लॉर्ड कर्जन","लॉर्ड वेलेजली"],enOptions:["Lord Dalhousie","Lord Cornwallis","Lord Curzon","Lord Wellesley"],answer:1,why:"1793 में लॉर्ड कॉर्नवालिस ने स्थायी बंदोबस्त लागू किया।"},
{hi:"1857 का विद्रोह सबसे पहले कहाँ शुरू हुआ?",en:"Where did the Revolt of 1857 begin?",hiOptions:["दिल्ली","मेरठ","कानपुर","झाँसी"],enOptions:["Delhi","Meerut","Kanpur","Jhansi"],answer:1,why:"10 मई 1857 को मेरठ में सैनिक विद्रोह शुरू हुआ।"},
{hi:"भारतीय राष्ट्रीय कांग्रेस की स्थापना कब हुई?",en:"When was the Indian National Congress founded?",hiOptions:["1885","1905","1919","1920"],enOptions:["1885","1905","1919","1920"],answer:0,why:"कांग्रेस की स्थापना 1885 में हुई थी।"},
{hi:"बंगाल विभाजन किस वर्ष हुआ?",en:"In which year was Bengal partitioned?",hiOptions:["1905","1909","1911","1919"],enOptions:["1905","1909","1911","1919"],answer:0,why:"लॉर्ड कर्जन ने 1905 में बंगाल का विभाजन किया।"},
{hi:"जलियाँवाला बाग हत्याकांड कब हुआ?",en:"When did the Jallianwala Bagh massacre occur?",hiOptions:["1917","1919","1920","1922"],enOptions:["1917","1919","1920","1922"],answer:1,why:"13 अप्रैल 1919 को अमृतसर में यह घटना हुई।"},
{hi:"दांडी मार्च किस आंदोलन से संबंधित था?",en:"The Dandi March was associated with which movement?",hiOptions:["असहयोग आंदोलन","सविनय अवज्ञा आंदोलन","भारत छोड़ो आंदोलन","खिलाफत आंदोलन"],enOptions:["Non-Cooperation Movement","Civil Disobedience Movement","Quit India Movement","Khilafat Movement"],answer:1,why:"1930 में नमक कानून तोड़कर सविनय अवज्ञा आंदोलन शुरू हुआ।"},
{hi:"भारत छोड़ो आंदोलन कब शुरू हुआ?",en:"When did the Quit India Movement begin?",hiOptions:["1930","1935","1942","1946"],enOptions:["1930","1935","1942","1946"],answer:2,why:"अगस्त 1942 में भारत छोड़ो आंदोलन शुरू हुआ।"},
{hi:"संविधान सभा की पहली बैठक कब हुई?",en:"When was the first meeting of the Constituent Assembly held?",hiOptions:["9 दिसंबर 1946","15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950"],enOptions:["9 December 1946","15 August 1947","26 November 1949","26 January 1950"],answer:0,why:"संविधान सभा की पहली बैठक 9 दिसंबर 1946 को हुई।"}
]);

addQuestions("UPSC", "Geography", [
{hi:"पृथ्वी का वास्तविक आकार किसके सबसे निकट है?",en:"The actual shape of Earth is closest to:",hiOptions:["पूर्ण गोला","चपटा गोलाभ","घन","बेलन"],enOptions:["Perfect sphere","Oblate spheroid","Cube","Cylinder"],answer:1,why:"पृथ्वी ध्रुवों पर थोड़ी चपटी और विषुवत रेखा पर उभरी है।"},
{hi:"पृथ्वी अपनी धुरी पर एक चक्कर लगभग कितने समय में लगाती है?",en:"Approximately how long does Earth take to rotate once on its axis?",hiOptions:["12 घंटे","24 घंटे","30 दिन","365 दिन"],enOptions:["12 hours","24 hours","30 days","365 days"],answer:1,why:"सौर दिन लगभग 24 घंटे का होता है।"},
{hi:"ऋतुओं के परिवर्तन का प्रमुख कारण क्या है?",en:"What is the main cause of seasons?",hiOptions:["पृथ्वी की दैनिक गति","अक्षीय झुकाव और सूर्य के चारों ओर परिक्रमा","चंद्रमा की गति","सूर्य का आकार"],enOptions:["Daily rotation","Axial tilt and revolution around the Sun","Moon's motion","Size of the Sun"],answer:1,why:"पृथ्वी का लगभग 23.5° अक्षीय झुकाव और परिक्रमण ऋतुओं का कारण है।"},
{hi:"विश्व की सबसे लंबी पर्वत श्रृंखला कौन-सी है?",en:"Which is the world's longest continental mountain range?",hiOptions:["हिमालय","एंडीज","आल्प्स","रॉकी"],enOptions:["Himalayas","Andes","Alps","Rockies"],answer:1,why:"दक्षिण अमेरिका की एंडीज सबसे लंबी महाद्वीपीय पर्वत श्रृंखला है।"},
{hi:"विश्व का सबसे बड़ा महासागर कौन-सा है?",en:"Which is the largest ocean in the world?",hiOptions:["अटलांटिक","हिंद","प्रशांत","आर्कटिक"],enOptions:["Atlantic","Indian","Pacific","Arctic"],answer:2,why:"प्रशांत महासागर क्षेत्रफल में सबसे बड़ा है।"},
{hi:"भारत की सबसे लंबी नदी जो पूरी तरह भारत में बहती है, कौन-सी है?",en:"Which is the longest river flowing entirely within India?",hiOptions:["गंगा","गोदावरी","ब्रह्मपुत्र","सिंधु"],enOptions:["Ganga","Godavari","Brahmaputra","Indus"],answer:1,why:"गोदावरी को प्रायद्वीपीय भारत की सबसे लंबी नदी कहा जाता है।"},
{hi:"नर्मदा नदी किस दिशा में बहती है?",en:"In which direction does the Narmada River flow?",hiOptions:["पूर्व","पश्चिम","उत्तर","दक्षिण"],enOptions:["East","West","North","South"],answer:1,why:"नर्मदा पश्चिम की ओर बहकर अरब सागर में गिरती है।"},
{hi:"भारत में काली मिट्टी मुख्यतः किस चट्टान से बनी है?",en:"Black soil in India is mainly derived from which rock?",hiOptions:["ग्रेनाइट","बेसाल्ट","चूना पत्थर","बलुआ पत्थर"],enOptions:["Granite","Basalt","Limestone","Sandstone"],answer:1,why:"दक्कन ट्रैप की बेसाल्ट चट्टानों के अपक्षय से काली मिट्टी विकसित हुई।"},
{hi:"भारत में दक्षिण-पश्चिम मानसून सामान्यतः किस महीने में केरल पहुँचता है?",en:"In which month does the southwest monsoon generally reach Kerala?",hiOptions:["अप्रैल","मई के अंत या जून की शुरुआत","जुलाई के अंत","सितंबर"],enOptions:["April","Late May or early June","Late July","September"],answer:1,why:"मानसून सामान्यतः जून की शुरुआत में केरल पहुँचता है; तिथि में सालाना बदलाव होता है।"},
{hi:"सुंदरबन डेल्टा किन नदियों से बना है?",en:"Which river systems form the Sundarbans delta?",hiOptions:["गंगा-ब्रह्मपुत्र-मेघना","नर्मदा-ताप्ती","गोदावरी-कृष्णा","महानदी-कावेरी"],enOptions:["Ganga-Brahmaputra-Meghna","Narmada-Tapi","Godavari-Krishna","Mahanadi-Kaveri"],answer:0,why:"गंगा-ब्रह्मपुत्र-मेघना नदी तंत्र इस डेल्टा का निर्माण करता है।"},
{hi:"भारत का मानक समय किस देशांतर पर आधारित है?",en:"Indian Standard Time is based on which longitude?",hiOptions:["75° पूर्व","82°30′ पूर्व","90° पूर्व","68° पूर्व"],enOptions:["75° East","82°30′ East","90° East","68° East"],answer:1,why:"82°30′ पूर्व देशांतर भारतीय मानक समय का आधार है।"},
{hi:"कर्क रेखा भारत के कितने राज्यों से गुजरती है?",en:"Through how many Indian states does the Tropic of Cancer pass?",hiOptions:["6","7","8","9"],enOptions:["6","7","8","9"],answer:2,why:"कर्क रेखा भारत के 8 राज्यों से गुजरती है।"},
{hi:"चिल्का झील किस राज्य में है?",en:"Chilika Lake is located in which state?",hiOptions:["ओडिशा","केरल","गुजरात","मणिपुर"],enOptions:["Odisha","Kerala","Gujarat","Manipur"],answer:0,why:"चिल्का झील ओडिशा में स्थित एक खारे पानी की लैगून है।"},
{hi:"लोकटक झील किस राज्य में स्थित है?",en:"Loktak Lake is located in which state?",hiOptions:["असम","मणिपुर","मेघालय","त्रिपुरा"],enOptions:["Assam","Manipur","Meghalaya","Tripura"],answer:1,why:"लोकटक झील मणिपुर में है।"},
{hi:"पश्चिमी घाट की तुलना में पूर्वी घाट की कौन-सी विशेषता सही है?",en:"Which statement about the Eastern Ghats compared with the Western Ghats is correct?",hiOptions:["अधिक सतत हैं","कम सतत और नदियों द्वारा कटे हुए हैं","हमेशा अधिक ऊँचे हैं","हिमाच्छादित हैं"],enOptions:["More continuous","Less continuous and dissected by rivers","Always higher","Snow-covered"],answer:1,why:"पूर्वी घाट नदियों द्वारा कई स्थानों पर कटे हुए हैं।"}
]);

addQuestions("UPSC", "Polity", [
{hi:"भारतीय संविधान कब अंगीकृत किया गया?",en:"When was the Indian Constitution adopted?",hiOptions:["15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950","2 अक्टूबर 1950"],enOptions:["15 August 1947","26 November 1949","26 January 1950","2 October 1950"],answer:1,why:"संविधान सभा ने 26 नवंबर 1949 को संविधान अंगीकृत किया।"},
{hi:"भारतीय संविधान कब लागू हुआ?",en:"When did the Indian Constitution come into force?",hiOptions:["15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950","1 जनवरी 1950"],enOptions:["15 August 1947","26 November 1949","26 January 1950","1 January 1950"],answer:2,why:"संविधान 26 जनवरी 1950 को लागू हुआ।"},
{hi:"संविधान की प्रस्तावना में भारत को क्या कहा गया है?",en:"How is India described in the Preamble?",hiOptions:["राजतंत्र","संप्रभु समाजवादी पंथनिरपेक्ष लोकतंत्रात्मक गणराज्य","सैन्य राज्य","औपनिवेशिक राज्य"],enOptions:["Monarchy","Sovereign Socialist Secular Democratic Republic","Military state","Colonial state"],answer:1,why:"प्रस्तावना भारत को संप्रभु, समाजवादी, पंथनिरपेक्ष, लोकतंत्रात्मक गणराज्य घोषित करती है।"},
{hi:"मौलिक अधिकार संविधान के किस भाग में हैं?",en:"Fundamental Rights are contained in which Part of the Constitution?",hiOptions:["भाग II","भाग III","भाग IV","भाग IVA"],enOptions:["Part II","Part III","Part IV","Part IVA"],answer:1,why:"मौलिक अधिकार भाग III में अनुच्छेद 12 से 35 तक हैं।"},
{hi:"राज्य के नीति निदेशक तत्व किस भाग में हैं?",en:"Directive Principles of State Policy are in which Part?",hiOptions:["भाग III","भाग IV","भाग V","भाग VI"],enOptions:["Part III","Part IV","Part V","Part VI"],answer:1,why:"नीति निदेशक तत्व भाग IV में दिए गए हैं।"},
{hi:"मौलिक कर्तव्य किस अनुच्छेद में दिए गए हैं?",en:"Fundamental Duties are listed under which Article?",hiOptions:["अनुच्छेद 14","अनुच्छेद 21","अनुच्छेद 51A","अनुच्छेद 32"],enOptions:["Article 14","Article 21","Article 51A","Article 32"],answer:2,why:"मौलिक कर्तव्य अनुच्छेद 51A में हैं।"},
{hi:"संविधान संशोधन की प्रक्रिया किस अनुच्छेद में है?",en:"Which Article deals with the amendment of the Constitution?",hiOptions:["अनुच्छेद 32","अनुच्छेद 226","अनुच्छेद 368","अनुच्छेद 356"],enOptions:["Article 32","Article 226","Article 368","Article 356"],answer:2,why:"अनुच्छेद 368 संविधान संशोधन की प्रक्रिया बताता है।"},
{hi:"भारत के राष्ट्रपति का चुनाव कौन करता है?",en:"Who elects the President of India?",hiOptions:["केवल लोकसभा","निर्वाचक मंडल","केवल राज्यसभा","सभी नागरिक सीधे"],enOptions:["Lok Sabha only","Electoral College","Rajya Sabha only","All citizens directly"],answer:1,why:"निर्वाचक मंडल में संसद के निर्वाचित सदस्य और राज्यों तथा निर्दिष्ट केंद्रशासित प्रदेशों की विधानसभाओं के निर्वाचित सदस्य शामिल होते हैं।"},
{hi:"राष्ट्रपति का कार्यकाल कितने वर्ष का होता है?",en:"What is the term of the President of India?",hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","7 वर्ष"],enOptions:["4 years","5 years","6 years","7 years"],answer:1,why:"राष्ट्रपति का कार्यकाल 5 वर्ष है।"},
{hi:"भारत का वास्तविक कार्यपालिका प्रमुख कौन होता है?",en:"Who is the real executive head of the Union government?",hiOptions:["राष्ट्रपति","प्रधानमंत्री","लोकसभा अध्यक्ष","मुख्य न्यायाधीश"],enOptions:["President","Prime Minister","Speaker","Chief Justice"],answer:1,why:"संसदीय शासन व्यवस्था में प्रधानमंत्री और मंत्रिपरिषद वास्तविक कार्यपालिका हैं।"},
{hi:"लोकसभा का सामान्य कार्यकाल कितना है?",en:"What is the normal term of the Lok Sabha?",hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","स्थायी"],enOptions:["4 years","5 years","6 years","Permanent"],answer:1,why:"लोकसभा का सामान्य कार्यकाल 5 वर्ष है, जब तक पहले भंग न हो।"},
{hi:"राज्यसभा कैसी सभा है?",en:"What kind of house is the Rajya Sabha?",hiOptions:["अस्थायी","स्थायी","हर 5 वर्ष में भंग","केवल नाममात्र"],enOptions:["Temporary","Permanent","Dissolved every 5 years","Nominal only"],answer:1,why:"राज्यसभा स्थायी सदन है; इसके एक-तिहाई सदस्य हर दो वर्ष में सेवानिवृत्त होते हैं।"},
{hi:"धन विधेयक किस सदन में प्रस्तुत किया जा सकता है?",en:"In which House can a Money Bill be introduced?",hiOptions:["केवल लोकसभा","केवल राज्यसभा","किसी भी सदन में","सर्वोच्च न्यायालय में"],enOptions:["Lok Sabha only","Rajya Sabha only","Either House","Supreme Court"],answer:0,why:"धन विधेयक केवल लोकसभा में राष्ट्रपति की सिफारिश पर प्रस्तुत होता है।"},
{hi:"धन विधेयक है या नहीं, इसका अंतिम निर्णय कौन करता है?",en:"Who has the final authority to certify whether a Bill is a Money Bill?",hiOptions:["राष्ट्रपति","लोकसभा अध्यक्ष","प्रधानमंत्री","राज्यसभा सभापति"],enOptions:["President","Speaker of Lok Sabha","Prime Minister","Chairman of Rajya Sabha"],answer:1,why:"लोकसभा अध्यक्ष धन विधेयक के रूप में प्रमाणित करते हैं।"},
{hi:"भारत के सर्वोच्च न्यायालय की स्थापना किस अनुच्छेद में वर्णित है?",en:"Which Article provides for the Supreme Court of India?",hiOptions:["अनुच्छेद 124","अनुच्छेद 148","अनुच्छेद 280","अनुच्छेद 324"],enOptions:["Article 124","Article 148","Article 280","Article 324"],answer:0,why:"अनुच्छेद 124 सर्वोच्च न्यायालय की स्थापना और गठन से संबंधित है।"},
{hi:"संवैधानिक उपचारों का अधिकार किस अनुच्छेद में है?",en:"Which Article guarantees the Right to Constitutional Remedies?",hiOptions:["अनुच्छेद 19","अनुच्छेद 21","अनुच्छेद 32","अनुच्छेद 44"],enOptions:["Article 19","Article 21","Article 32","Article 44"],answer:2,why:"अनुच्छेद 32 मौलिक अधिकारों के प्रवर्तन के लिए सर्वोच्च न्यायालय जाने का अधिकार देता है।"},
{hi:"चुनाव आयोग का उल्लेख किस अनुच्छेद में है?",en:"Which Article provides for the Election Commission?",hiOptions:["अनुच्छेद 280","अनुच्छेद 324","अनुच्छेद 356","अनुच्छेद 368"],enOptions:["Article 280","Article 324","Article 356","Article 368"],answer:1,why:"अनुच्छेद 324 चुनाव आयोग से संबंधित है।"},
{hi:"वित्त आयोग का गठन किस अनुच्छेद के अंतर्गत होता है?",en:"Under which Article is the Finance Commission constituted?",hiOptions:["अनुच्छेद 148","अनुच्छेद 280","अनुच्छेद 324","अनुच्छेद 110"],enOptions:["Article 148","Article 280","Article 324","Article 110"],answer:1,why:"अनुच्छेद 280 वित्त आयोग से संबंधित है।"},
{hi:"भारत में राष्ट्रीय आपातकाल किस अनुच्छेद के अंतर्गत घोषित किया जाता है?",en:"Under which Article can a National Emergency be proclaimed?",hiOptions:["352","356","360","368"],enOptions:["352","356","360","368"],answer:0,why:"अनुच्छेद 352 राष्ट्रीय आपातकाल से संबंधित है।"},
{hi:"पंचायती राज संस्थाओं को संवैधानिक दर्जा किस संशोधन से मिला?",en:"Which Amendment gave constitutional status to Panchayati Raj institutions?",hiOptions:["42वाँ","44वाँ","73वाँ","74वाँ"],enOptions:["42nd","44th","73rd","74th"],answer:2,why:"73वें संविधान संशोधन ने पंचायती राज संस्थाओं को संवैधानिक दर्जा दिया।"}
]);

addQuestions("UPSC", "Economy", [
{hi:"GDP का पूरा नाम क्या है?",en:"What is the full form of GDP?",hiOptions:["Gross Domestic Product","General Domestic Price","Gross Development Plan","General Development Product"],enOptions:["Gross Domestic Product","General Domestic Price","Gross Development Plan","General Development Product"],answer:0,why:"GDP का अर्थ Gross Domestic Product है।"},
{hi:"भारत में मौद्रिक नीति कौन संचालित करता है?",en:"Who conducts monetary policy in India?",hiOptions:["वित्त आयोग","RBI","नीति आयोग","SEBI"],enOptions:["Finance Commission","RBI","NITI Aayog","SEBI"],answer:1,why:"भारतीय रिजर्व बैंक मौद्रिक नीति संचालित करता है।"},
{hi:"भारत में केंद्रीय बजट सामान्यतः कौन प्रस्तुत करता है?",en:"Who generally presents the Union Budget in India?",hiOptions:["राष्ट्रपति","वित्त मंत्री","RBI गवर्नर","लोकसभा अध्यक्ष"],enOptions:["President","Finance Minister","RBI Governor","Lok Sabha Speaker"],answer:1,why:"केंद्रीय वित्त मंत्री संसद में बजट प्रस्तुत करते हैं।"},
{hi:"मुद्रास्फीति का अर्थ क्या है?",en:"What does inflation mean?",hiOptions:["सामान्य मूल्य स्तर में वृद्धि","मूल्य स्तर में गिरावट","बेरोजगारी में कमी","उत्पादन का बंद होना"],enOptions:["Rise in general price level","Fall in price level","Fall in unemployment","End of production"],answer:0,why:"मुद्रास्फीति सामान्य मूल्य स्तर में लगातार वृद्धि है।"},
{hi:"रेपो दर क्या है?",en:"What is the repo rate?",hiOptions:["जिस दर पर RBI बैंकों को अल्पकालिक धन उधार देता है","जिस दर पर बैंक जनता को जमा पर ब्याज देते हैं","आयकर दर","विदेशी मुद्रा दर"],enOptions:["Rate at which RBI lends short-term funds to banks","Rate banks pay on public deposits","Income tax rate","Foreign exchange rate"],answer:0,why:"रेपो दर RBI द्वारा पात्र प्रतिभूतियों के बदले बैंकों को धन देने की दर है।"},
{hi:"राजकोषीय घाटा किसे कहते हैं?",en:"What is fiscal deficit?",hiOptions:["कुल व्यय और उधार को छोड़कर कुल प्राप्तियों का अंतर","केवल करों का योग","केवल निर्यात का अंतर","बैंक का लाभ"],enOptions:["Difference between total expenditure and total receipts excluding borrowings","Total taxes only","Export difference only","Bank profit"],answer:0,why:"राजकोषीय घाटा सरकार की उधार आवश्यकताओं का प्रमुख संकेतक है।"},
{hi:"प्रत्यक्ष कर का उदाहरण कौन-सा है?",en:"Which is an example of a direct tax?",hiOptions:["GST","आयकर","सीमा शुल्क","उत्पाद शुल्क"],enOptions:["GST","Income tax","Customs duty","Excise duty"],answer:1,why:"आयकर सीधे आय अर्जित करने वाले व्यक्ति या संस्था पर लगाया जाता है।"},
{hi:"GST भारत में कब लागू हुआ?",en:"When was GST implemented in India?",hiOptions:["1 जनवरी 2016","1 जुलाई 2017","1 अप्रैल 2018","1 जनवरी 2019"],enOptions:["1 January 2016","1 July 2017","1 April 2018","1 January 2019"],answer:1,why:"GST 1 जुलाई 2017 से लागू हुआ।"},
{hi:"नीति आयोग की स्थापना कब हुई?",en:"When was NITI Aayog established?",hiOptions:["2012","2014","2015","2017"],enOptions:["2012","2014","2015","2017"],answer:2,why:"नीति आयोग की स्थापना 1 जनवरी 2015 को हुई।"},
{hi:"भारत में हरित क्रांति मुख्यतः किससे संबंधित है?",en:"The Green Revolution in India was mainly related to:",hiOptions:["दूध","खाद्यान्न उत्पादन","मछली","रेशम"],enOptions:["Milk","Food grain production","Fish","Silk"],answer:1,why:"हरित क्रांति ने विशेषकर गेहूँ और चावल के उत्पादन को बढ़ाया।"},
{hi:"श्वेत क्रांति किससे संबंधित है?",en:"The White Revolution is associated with:",hiOptions:["दूध उत्पादन","मछली उत्पादन","तेल उत्पादन","गेहूँ उत्पादन"],enOptions:["Milk production","Fish production","Oil production","Wheat production"],answer:0,why:"श्वेत क्रांति का संबंध दूध उत्पादन से है।"},
{hi:"भारत में राष्ट्रीय आय का अनुमान कौन तैयार करता है?",en:"Which agency compiles national income estimates in India?",hiOptions:["RBI","राष्ट्रीय सांख्यिकी कार्यालय (NSO)","SEBI","NABARD"],enOptions:["RBI","National Statistical Office (NSO)","SEBI","NABARD"],answer:1,why:"NSO राष्ट्रीय आय के आधिकारिक अनुमान तैयार करता है।"},
{hi:"मानव विकास सूचकांक कौन जारी करता है?",en:"Who publishes the Human Development Index?",hiOptions:["विश्व बैंक","UNDP","IMF","WTO"],enOptions:["World Bank","UNDP","IMF","WTO"],answer:1,why:"संयुक्त राष्ट्र विकास कार्यक्रम (UNDP) मानव विकास रिपोर्ट जारी करता है।"},
{hi:"भुगतान संतुलन किसका रिकॉर्ड है?",en:"What does the balance of payments record?",hiOptions:["देश के निवासियों और शेष विश्व के बीच आर्थिक लेन-देन","केवल सरकारी खर्च","केवल घरेलू बचत","केवल कृषि उत्पादन"],enOptions:["Economic transactions between residents and the rest of the world","Government spending only","Domestic savings only","Agricultural output only"],answer:0,why:"भुगतान संतुलन एक अवधि में देश और शेष विश्व के बीच आर्थिक लेन-देन दर्ज करता है।"},
{hi:"भारत में कृषि क्षेत्र किस प्रकार के रोजगार का बड़ा स्रोत है?",en:"Agriculture is a major source of which type of employment in India?",hiOptions:["केवल शहरी रोजगार","ग्रामीण रोजगार","केवल विदेशी रोजगार","केवल सरकारी रोजगार"],enOptions:["Urban employment only","Rural employment","Foreign employment only","Government employment only"],answer:1,why:"कृषि ग्रामीण भारत में आजीविका और रोजगार का प्रमुख स्रोत है।"}
]);

addQuestions("UPSC", "Environment", [
{hi:"जैव विविधता का अर्थ क्या है?",en:"What does biodiversity mean?",hiOptions:["केवल पेड़ों की संख्या","जीवों में विविधता","केवल मौसम","केवल मिट्टी"],enOptions:["Number of trees only","Variety of living organisms","Weather only","Soil only"],answer:1,why:"जैव विविधता में आनुवंशिक, प्रजातीय और पारिस्थितिकी तंत्र की विविधता शामिल है।"},
{hi:"ओजोन परत मुख्यतः वायुमंडल की किस परत में है?",en:"The ozone layer is mainly located in which atmospheric layer?",hiOptions:["क्षोभमंडल","समतापमंडल","मध्यमंडल","बहिर्मंडल"],enOptions:["Troposphere","Stratosphere","Mesosphere","Exosphere"],answer:1,why:"ओजोन परत का अधिकांश भाग समतापमंडल में है।"},
{hi:"ओजोन परत के क्षय का प्रमुख कारण कौन-सा रसायन समूह है?",en:"Which group of chemicals is a major cause of ozone depletion?",hiOptions:["CFCs","ऑक्सीजन","नाइट्रोजन","हीलियम"],enOptions:["CFCs","Oxygen","Nitrogen","Helium"],answer:0,why:"क्लोरोफ्लोरोकार्बन ओजोन के क्षय में योगदान करते हैं।"},
{hi:"ग्रीनहाउस गैस का उदाहरण कौन-सा है?",en:"Which is an example of a greenhouse gas?",hiOptions:["ऑक्सीजन","कार्बन डाइऑक्साइड","आर्गन","हीलियम"],enOptions:["Oxygen","Carbon dioxide","Argon","Helium"],answer:1,why:"कार्बन डाइऑक्साइड एक प्रमुख ग्रीनहाउस गैस है।"},
{hi:"रामसर सम्मेलन किससे संबंधित है?",en:"The Ramsar Convention is related to:",hiOptions:["रेगिस्तान","आर्द्रभूमि","पर्वत","समुद्री जहाज"],enOptions:["Deserts","Wetlands","Mountains","Ships"],answer:1,why:"रामसर सम्मेलन आर्द्रभूमियों के संरक्षण और विवेकपूर्ण उपयोग से संबंधित है।"},
{hi:"प्रोजेक्ट टाइगर भारत में कब शुरू हुआ?",en:"When was Project Tiger launched in India?",hiOptions:["1969","1973","1980","1985"],enOptions:["1969","1973","1980","1985"],answer:1,why:"प्रोजेक्ट टाइगर 1973 में शुरू किया गया।"},
{hi:"IUCN का मुख्य कार्य किससे संबंधित है?",en:"IUCN is mainly associated with:",hiOptions:["अंतरिक्ष अनुसंधान","प्रकृति संरक्षण","बैंकिंग","व्यापार"],enOptions:["Space research","Nature conservation","Banking","Trade"],answer:1,why:"IUCN प्रकृति संरक्षण और प्रजातियों की स्थिति के आकलन में कार्य करता है।"},
{hi:"खाद्य श्रृंखला में उत्पादक सामान्यतः कौन होते हैं?",en:"Who are generally the producers in a food chain?",hiOptions:["मांसाहारी","हरे पौधे","अपघटक","शाकाहारी"],enOptions:["Carnivores","Green plants","Decomposers","Herbivores"],answer:1,why:"हरे पौधे प्रकाश संश्लेषण द्वारा भोजन बनाते हैं।"},
{hi:"पारिस्थितिकी तंत्र में ऊर्जा का मुख्य स्रोत क्या है?",en:"What is the main source of energy in most ecosystems?",hiOptions:["चंद्रमा","सूर्य","मिट्टी","हवा"],enOptions:["Moon","Sun","Soil","Wind"],answer:1,why:"अधिकांश पारिस्थितिकी तंत्रों में ऊर्जा का मूल स्रोत सूर्य है।"},
{hi:"जैव आवर्धन किसे कहते हैं?",en:"What is biomagnification?",hiOptions:["खाद्य श्रृंखला में प्रदूषकों की सांद्रता बढ़ना","पेड़ों की ऊँचाई बढ़ना","जल का वाष्पीकरण","मिट्टी का निर्माण"],enOptions:["Increase in pollutant concentration along a food chain","Increase in tree height","Evaporation of water","Soil formation"],answer:0,why:"कुछ स्थायी प्रदूषकों की सांद्रता उच्च पोषण स्तरों पर बढ़ती है।"},
{hi:"भारत का पहला राष्ट्रीय उद्यान कौन-सा है?",en:"Which was India's first national park?",hiOptions:["काजीरंगा","जिम कॉर्बेट","गिर","रणथंभौर"],enOptions:["Kaziranga","Jim Corbett","Gir","Ranthambore"],answer:1,why:"जिम कॉर्बेट राष्ट्रीय उद्यान 1936 में स्थापित हुआ था; पहले इसका नाम हेली नेशनल पार्क था।"},
{hi:"भारत में जैव विविधता हॉटस्पॉट की संख्या कितनी है?",en:"How many global biodiversity hotspots include parts of India?",hiOptions:["2","3","4","5"],enOptions:["2","3","4","5"],answer:2,why:"भारत के हिस्से चार हॉटस्पॉट में आते हैं।"},
{hi:"मॉन्ट्रियल प्रोटोकॉल किससे संबंधित है?",en:"The Montreal Protocol is related to:",hiOptions:["ओजोन परत की रक्षा","समुद्री प्रदूषण","वन कटाई","जलवायु वित्त"],enOptions:["Protection of the ozone layer","Marine pollution","Deforestation","Climate finance"],answer:0,why:"यह ओजोन-क्षयकारी पदार्थों को नियंत्रित करने का अंतरराष्ट्रीय समझौता है।"},
{hi:"पेरिस समझौता किस वर्ष अपनाया गया?",en:"In which year was the Paris Agreement adopted?",hiOptions:["1992","1997","2015","2020"],enOptions:["1992","1997","2015","2020"],answer:2,why:"पेरिस समझौता 2015 में अपनाया गया।"},
{hi:"यूट्रोफिकेशन मुख्यतः किसके कारण होता है?",en:"Eutrophication is mainly caused by:",hiOptions:["जल में पोषक तत्वों की अधिकता","जल में ऑक्सीजन की अधिकता","मिट्टी की कमी","वायु का दबाव"],enOptions:["Excess nutrients in water","Excess oxygen in water","Lack of soil","Air pressure"],answer:0,why:"नाइट्रोजन और फॉस्फोरस जैसे पोषक तत्वों की अधिकता से शैवाल की वृद्धि बढ़ती है।"}
]);

addQuestions("UPSC", "Science", [
{hi:"DNA का पूरा नाम क्या है?",en:"What is the full form of DNA?",hiOptions:["Deoxyribonucleic Acid","Ribonucleic Acid","Deoxyribose Nitrogen Atom","Dynamic Nuclear Acid"],enOptions:["Deoxyribonucleic Acid","Ribonucleic Acid","Deoxyribose Nitrogen Atom","Dynamic Nuclear Acid"],answer:0,why:"DNA का पूरा नाम Deoxyribonucleic Acid है।"},
{hi:"मानव शरीर में रक्त का लाल रंग किसके कारण होता है?",en:"What gives human blood its red colour?",hiOptions:["प्लाज्मा","हीमोग्लोबिन","प्लेटलेट्स","श्वेत रक्त कोशिकाएँ"],enOptions:["Plasma","Haemoglobin","Platelets","White blood cells"],answer:1,why:"हीमोग्लोबिन में लौह युक्त हीम समूह होता है।"},
{hi:"मानव शरीर का सबसे बड़ा अंग कौन-सा है?",en:"What is the largest organ of the human body?",hiOptions:["हृदय","यकृत","त्वचा","फेफड़ा"],enOptions:["Heart","Liver","Skin","Lung"],answer:2,why:"त्वचा मानव शरीर का सबसे बड़ा अंग है।"},
{hi:"इंसुलिन किस अंग द्वारा बनाया जाता है?",en:"Insulin is produced by which organ?",hiOptions:["यकृत","अग्न्याशय","गुर्दा","हृदय"],enOptions:["Liver","Pancreas","Kidney","Heart"],answer:1,why:"अग्न्याशय की बीटा कोशिकाएँ इंसुलिन बनाती हैं।"},
{hi:"विटामिन C की कमी से कौन-सा रोग होता है?",en:"Deficiency of vitamin C causes which disease?",hiOptions:["रिकेट्स","स्कर्वी","बेरी-बेरी","रतौंधी"],enOptions:["Rickets","Scurvy","Beriberi","Night blindness"],answer:1,why:"विटामिन C की कमी से स्कर्वी होता है।"},
{hi:"प्रकाश संश्लेषण में पौधे कौन-सी गैस लेते हैं?",en:"Which gas do plants absorb during photosynthesis?",hiOptions:["ऑक्सीजन","कार्बन डाइऑक्साइड","नाइट्रोजन","हाइड्रोजन"],enOptions:["Oxygen","Carbon dioxide","Nitrogen","Hydrogen"],answer:1,why:"प्रकाश संश्लेषण में पौधे कार्बन डाइऑक्साइड का उपयोग करते हैं।"},
{hi:"बल की SI इकाई क्या है?",en:"What is the SI unit of force?",hiOptions:["जूल","न्यूटन","वाट","पास्कल"],enOptions:["Joule","Newton","Watt","Pascal"],answer:1,why:"बल की SI इकाई न्यूटन है।"},
{hi:"विद्युत धारा की SI इकाई क्या है?",en:"What is the SI unit of electric current?",hiOptions:["वोल्ट","ओम","एम्पियर","वाट"],enOptions:["Volt","Ohm","Ampere","Watt"],answer:2,why:"विद्युत धारा की SI इकाई एम्पियर है।"},
{hi:"प्रकाश की गति निर्वात में लगभग कितनी होती है?",en:"What is the approximate speed of light in vacuum?",hiOptions:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10¹⁰ m/s","3000 m/s"],enOptions:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10¹⁰ m/s","3000 m/s"],answer:1,why:"निर्वात में प्रकाश की गति लगभग 3 × 10⁸ मीटर प्रति सेकंड है।"},
{hi:"पानी का रासायनिक सूत्र क्या है?",en:"What is the chemical formula of water?",hiOptions:["CO₂","H₂O","O₂","NaCl"],enOptions:["CO₂","H₂O","O₂","NaCl"],answer:1,why:"पानी के अणु में दो हाइड्रोजन और एक ऑक्सीजन परमाणु होते हैं।"},
{hi:"शुद्ध जल का pH मान 25°C पर लगभग कितना है?",en:"What is the approximate pH of pure water at 25°C?",hiOptions:["3","5","7","9"],enOptions:["3","5","7","9"],answer:2,why:"25°C पर शुद्ध जल का pH लगभग 7 होता है।"},
{hi:"कंप्यूटर का मस्तिष्क किसे कहा जाता है?",en:"Which component is called the brain of a computer?",hiOptions:["RAM","CPU","Monitor","Keyboard"],enOptions:["RAM","CPU","Monitor","Keyboard"],answer:1,why:"CPU निर्देशों को प्रोसेस करता है।"},
{hi:"कृत्रिम बुद्धिमत्ता का अंग्रेजी नाम क्या है?",en:"What is the English term for कृत्रिम बुद्धिमत्ता?",hiOptions:["Artificial Intelligence","Automatic Internet","Advanced Information","Applied Integration"],enOptions:["Artificial Intelligence","Automatic Internet","Advanced Information","Applied Integration"],answer:0,why:"Artificial Intelligence का संक्षिप्त रूप AI है।"},
{hi:"ISRO का मुख्यालय कहाँ है?",en:"Where is the headquarters of ISRO?",hiOptions:["नई दिल्ली","बेंगलुरु","हैदराबाद","चेन्नई"],enOptions:["New Delhi","Bengaluru","Hyderabad","Chennai"],answer:1,why:"ISRO का मुख्यालय बेंगलुरु में है।"},
{hi:"चंद्रयान-3 ने चंद्रमा पर सफल सॉफ्ट लैंडिंग कब की?",en:"When did Chandrayaan-3 successfully soft-land on the Moon?",hiOptions:["15 अगस्त 2023","23 अगस्त 2023","2 सितंबर 2023","14 जुलाई 2023"],enOptions:["15 August 2023","23 August 2023","2 September 2023","14 July 2023"],answer:1,why:"विक्रम लैंडर ने 23 अगस्त 2023 को चंद्रमा पर सफल लैंडिंग की।"}
]);

console.log("UPSC History:", getQuestionCount("UPSC", "History"));
console.log("UPSC Geography:", getQuestionCount("UPSC", "Geography"));
console.log("UPSC Polity:", getQuestionCount("UPSC", "Polity"));
console.log("UPSC Economy:", getQuestionCount("UPSC", "Economy"));
console.log("UPSC Environment:", getQuestionCount("UPSC", "Environment"));
console.log("UPSC Science:", getQuestionCount("UPSC", "Science"));
console.log("TOTAL UPSC QUESTIONS:", QUESTION_BANK.filter(q => q.exam === "UPSC").length);



addQuestions("CUET", "English", [
{hi:"Choose the synonym of 'Abundant'.",en:"Choose the synonym of 'Abundant'.",hiOptions:["Scarce","Plentiful","Empty","Little"],enOptions:["Scarce","Plentiful","Empty","Little"],answer:1,why:"Abundant का अर्थ plentiful यानी प्रचुर मात्रा में होता है।"},
{hi:"Choose the antonym of 'Ancient'.",en:"Choose the antonym of 'Ancient'.",hiOptions:["Old","Modern","Historic","Past"],enOptions:["Old","Modern","Historic","Past"],answer:1,why:"Ancient का विलोम Modern है।"},
{hi:"Fill in the blank: She ___ to school every day.",en:"Fill in the blank: She ___ to school every day.",hiOptions:["go","goes","going","gone"],enOptions:["go","goes","going","gone"],answer:1,why:"She के साथ simple present में goes आता है।"},
{hi:"Choose the correctly spelled word.",en:"Choose the correctly spelled word.",hiOptions:["Accomodation","Acommodation","Accommodation","Acomodation"],enOptions:["Accomodation","Acommodation","Accommodation","Acomodation"],answer:2,why:"Accommodation सही spelling है।"},
{hi:"Choose the synonym of 'Brave'.",en:"Choose the synonym of 'Brave'.",hiOptions:["Cowardly","Courageous","Weak","Lazy"],enOptions:["Cowardly","Courageous","Weak","Lazy"],answer:1,why:"Brave का synonym Courageous है।"},
{hi:"Choose the antonym of 'Expand'.",en:"Choose the antonym of 'Expand'.",hiOptions:["Increase","Extend","Contract","Enlarge"],enOptions:["Increase","Extend","Contract","Enlarge"],answer:2,why:"Expand का विलोम Contract है।"},
{hi:"Fill in the blank: He is good ___ mathematics.",en:"Fill in the blank: He is good ___ mathematics.",hiOptions:["in","at","on","for"],enOptions:["in","at","on","for"],answer:1,why:"Good at एक सही grammatical expression है।"},
{hi:"Choose the correct passive voice: Ram writes a letter.",en:"Choose the correct passive voice: Ram writes a letter.",hiOptions:["A letter is written by Ram.","A letter was written by Ram.","A letter has written by Ram.","Ram is written a letter."],enOptions:["A letter is written by Ram.","A letter was written by Ram.","A letter has written by Ram.","Ram is written a letter."],answer:0,why:"Simple present passive में is/am/are + past participle लगता है।"},
{hi:"Identify the noun in: Honesty is the best policy.",en:"Identify the noun in: Honesty is the best policy.",hiOptions:["Is","Best","Honesty","The"],enOptions:["Is","Best","Honesty","The"],answer:2,why:"Honesty एक abstract noun है।"},
{hi:"Choose the correct article: He is ___ honest man.",en:"Choose the correct article: He is ___ honest man.",hiOptions:["a","an","the","no article"],enOptions:["a","an","the","no article"],answer:1,why:"Honest में h silent है और शुरुआत vowel sound से होती है।"},
{hi:"Choose the synonym of 'Rapid'.",en:"Choose the synonym of 'Rapid'.",hiOptions:["Slow","Fast","Weak","Late"],enOptions:["Slow","Fast","Weak","Late"],answer:1,why:"Rapid का अर्थ Fast होता है।"},
{hi:"Choose the antonym of 'Victory'.",en:"Choose the antonym of 'Victory'.",hiOptions:["Success","Triumph","Defeat","Achievement"],enOptions:["Success","Triumph","Defeat","Achievement"],answer:2,why:"Victory का विलोम Defeat है।"},
{hi:"Fill in the blank: Neither Ram nor Shyam ___ present.",en:"Fill in the blank: Neither Ram nor Shyam ___ present.",hiOptions:["are","were","is","have"],enOptions:["are","were","is","have"],answer:2,why:"Neither...nor में निकटतम subject Shyam singular है।"},
{hi:"Choose the correct indirect speech: He said, 'I am tired.'",en:"Choose the correct indirect speech: He said, 'I am tired.'",hiOptions:["He said that he was tired.","He said that I am tired.","He says he was tired.","He told that he tired."],enOptions:["He said that he was tired.","He said that I am tired.","He says he was tired.","He told that he tired."],answer:0,why:"Reported speech में सामान्यतः am से was होता है।"},
{hi:"Choose the synonym of 'Brief'.",en:"Choose the synonym of 'Brief'.",hiOptions:["Long","Short","Detailed","Wide"],enOptions:["Long","Short","Detailed","Wide"],answer:1,why:"Brief का अर्थ Short या संक्षिप्त होता है।"},
{hi:"Choose the antonym of 'Optimistic'.",en:"Choose the antonym of 'Optimistic'.",hiOptions:["Hopeful","Positive","Pessimistic","Confident"],enOptions:["Hopeful","Positive","Pessimistic","Confident"],answer:2,why:"Optimistic का विलोम Pessimistic है।"},
{hi:"Fill in the blank: I have lived here ___ 2020.",en:"Fill in the blank: I have lived here ___ 2020.",hiOptions:["for","since","from","by"],enOptions:["for","since","from","by"],answer:1,why:"किसी निश्चित समय बिंदु के लिए Since प्रयोग होता है।"},
{hi:"Identify the adjective: She has a beautiful dress.",en:"Identify the adjective: She has a beautiful dress.",hiOptions:["She","Has","Beautiful","Dress"],enOptions:["She","Has","Beautiful","Dress"],answer:2,why:"Beautiful, dress की विशेषता बताता है।"},
{hi:"Choose the correct plural of 'Criterion'.",en:"Choose the correct plural of 'Criterion'.",hiOptions:["Criterions","Criteria","Criterias","Criterion"],enOptions:["Criterions","Criteria","Criterias","Criterion"],answer:1,why:"Criterion का plural Criteria होता है।"},
{hi:"Choose the meaning of the idiom 'Once in a blue moon'.",en:"Choose the meaning of the idiom 'Once in a blue moon'.",hiOptions:["Very often","Very rarely","Every day","At night"],enOptions:["Very often","Very rarely","Every day","At night"],answer:1,why:"इस idiom का अर्थ बहुत कम या कभी-कभार होता है।"}
]);

addQuestions("CUET", "General Knowledge", [
{hi:"भारत की राजधानी क्या है?",en:"What is the capital of India?",hiOptions:["मुंबई","नई दिल्ली","कोलकाता","चेन्नई"],enOptions:["Mumbai","New Delhi","Kolkata","Chennai"],answer:1,why:"नई दिल्ली भारत की राजधानी है।"},
{hi:"भारत का राष्ट्रीय पशु कौन है?",en:"What is the national animal of India?",hiOptions:["शेर","बाघ","हाथी","तेंदुआ"],enOptions:["Lion","Tiger","Elephant","Leopard"],answer:1,why:"बाघ भारत का राष्ट्रीय पशु है।"},
{hi:"भारत का राष्ट्रीय गीत कौन-सा है?",en:"What is the national song of India?",hiOptions:["जन गण मन","वंदे मातरम्","सारे जहाँ से अच्छा","ऐ मेरे वतन"],enOptions:["Jana Gana Mana","Vande Mataram","Sare Jahan Se Achha","Ae Mere Watan"],answer:1,why:"वंदे मातरम् भारत का राष्ट्रीय गीत है।"},
{hi:"भारत का राष्ट्रीय गान किसने लिखा?",en:"Who wrote India's national anthem?",hiOptions:["बंकिमचंद्र चट्टोपाध्याय","रवींद्रनाथ टैगोर","महात्मा गांधी","सरोजिनी नायडू"],enOptions:["Bankim Chandra Chatterjee","Rabindranath Tagore","Mahatma Gandhi","Sarojini Naidu"],answer:1,why:"जन गण मन की रचना रवींद्रनाथ टैगोर ने की।"},
{hi:"संयुक्त राष्ट्र संघ की स्थापना कब हुई?",en:"When was the United Nations founded?",hiOptions:["1919","1945","1950","1960"],enOptions:["1919","1945","1950","1960"],answer:1,why:"संयुक्त राष्ट्र संघ की स्थापना 24 अक्टूबर 1945 को हुई।"},
{hi:"विश्व स्वास्थ्य संगठन का मुख्यालय कहाँ है?",en:"Where is the headquarters of WHO?",hiOptions:["न्यूयॉर्क","जिनेवा","पेरिस","लंदन"],enOptions:["New York","Geneva","Paris","London"],answer:1,why:"WHO का मुख्यालय जिनेवा, स्विट्जरलैंड में है।"},
{hi:"भारत का सर्वोच्च नागरिक सम्मान कौन-सा है?",en:"What is India's highest civilian award?",hiOptions:["पद्मश्री","पद्मभूषण","भारत रत्न","पद्म विभूषण"],enOptions:["Padma Shri","Padma Bhushan","Bharat Ratna","Padma Vibhushan"],answer:2,why:"भारत रत्न देश का सर्वोच्च नागरिक सम्मान है।"},
{hi:"ओलंपिक खेल सामान्यतः कितने वर्ष में होते हैं?",en:"How often are the Summer Olympic Games generally held?",hiOptions:["2 वर्ष","3 वर्ष","4 वर्ष","5 वर्ष"],enOptions:["2 years","3 years","4 years","5 years"],answer:2,why:"ग्रीष्मकालीन ओलंपिक सामान्यतः हर चार वर्ष में होते हैं।"},
{hi:"भारत में हरित क्रांति के जनक किसे कहा जाता है?",en:"Who is known as the father of the Green Revolution in India?",hiOptions:["एम. एस. स्वामीनाथन","वर्गीज कुरियन","होमी भाभा","विक्रम साराभाई"],enOptions:["M. S. Swaminathan","Verghese Kurien","Homi Bhabha","Vikram Sarabhai"],answer:0,why:"एम. एस. स्वामीनाथन को भारत की हरित क्रांति का जनक कहा जाता है।"},
{hi:"भारत का पहला उपग्रह कौन-सा था?",en:"Which was India's first satellite?",hiOptions:["भास्कर","आर्यभट्ट","रोहिणी","इनसैट-1A"],enOptions:["Bhaskara","Aryabhata","Rohini","INSAT-1A"],answer:1,why:"आर्यभट्ट भारत का पहला उपग्रह था, जिसे 1975 में प्रक्षेपित किया गया।"},
{hi:"भारतीय रिजर्व बैंक की स्थापना कब हुई?",en:"When was the Reserve Bank of India established?",hiOptions:["1930","1935","1947","1950"],enOptions:["1930","1935","1947","1950"],answer:1,why:"RBI की स्थापना 1 अप्रैल 1935 को हुई।"},
{hi:"भारत का राष्ट्रीय जलीय जीव कौन है?",en:"What is India's national aquatic animal?",hiOptions:["नीली व्हेल","गंगा नदी डॉल्फिन","मगरमच्छ","कछुआ"],enOptions:["Blue whale","Ganges river dolphin","Crocodile","Turtle"],answer:1,why:"गंगा नदी डॉल्फिन भारत का राष्ट्रीय जलीय जीव है।"},
{hi:"कंप्यूटर के जनक किसे कहा जाता है?",en:"Who is known as the father of the computer?",hiOptions:["चार्ल्स बैबेज","एलन ट्यूरिंग","बिल गेट्स","टिम बर्नर्स-ली"],enOptions:["Charles Babbage","Alan Turing","Bill Gates","Tim Berners-Lee"],answer:0,why:"चार्ल्स बैबेज को कंप्यूटर का जनक कहा जाता है।"},
{hi:"भारत का सबसे बड़ा राज्य क्षेत्रफल के आधार पर कौन-सा है?",en:"Which is India's largest state by area?",hiOptions:["उत्तर प्रदेश","मध्य प्रदेश","राजस्थान","महाराष्ट्र"],enOptions:["Uttar Pradesh","Madhya Pradesh","Rajasthan","Maharashtra"],answer:2,why:"राजस्थान क्षेत्रफल के आधार पर सबसे बड़ा राज्य है।"},
{hi:"भारत में शिक्षक दिवस कब मनाया जाता है?",en:"When is Teachers' Day celebrated in India?",hiOptions:["5 सितंबर","14 नवंबर","2 अक्टूबर","15 अगस्त"],enOptions:["5 September","14 November","2 October","15 August"],answer:0,why:"5 सितंबर डॉ. सर्वपल्ली राधाकृष्णन की जयंती है।"},
{hi:"विश्व पर्यावरण दिवस कब मनाया जाता है?",en:"When is World Environment Day observed?",hiOptions:["22 अप्रैल","5 जून","16 सितंबर","21 मार्च"],enOptions:["22 April","5 June","16 September","21 March"],answer:1,why:"विश्व पर्यावरण दिवस 5 जून को मनाया जाता है।"},
{hi:"भारत का राष्ट्रीय फूल कौन-सा है?",en:"What is India's national flower?",hiOptions:["गुलाब","कमल","गेंदा","चमेली"],enOptions:["Rose","Lotus","Marigold","Jasmine"],answer:1,why:"कमल भारत का राष्ट्रीय फूल है।"},
{hi:"अंतरराष्ट्रीय योग दिवस कब मनाया जाता है?",en:"When is International Yoga Day observed?",hiOptions:["5 जून","21 जून","11 जुलाई","1 दिसंबर"],enOptions:["5 June","21 June","11 July","1 December"],answer:1,why:"अंतरराष्ट्रीय योग दिवस 21 जून को मनाया जाता है।"},
{hi:"भारत की संसद के कितने सदन हैं?",en:"How many Houses does the Indian Parliament have?",hiOptions:["एक","दो","तीन","चार"],enOptions:["One","Two","Three","Four"],answer:1,why:"संसद में राष्ट्रपति और दो सदन—लोकसभा तथा राज्यसभा—होते हैं।"},
{hi:"भारत का राष्ट्रीय वृक्ष कौन-सा है?",en:"What is India's national tree?",hiOptions:["नीम","बरगद","पीपल","आम"],enOptions:["Neem","Banyan","Peepal","Mango"],answer:1,why:"बरगद भारत का राष्ट्रीय वृक्ष है।"}
]);

addQuestions("CUET", "History", [
{hi:"हड़प्पा सभ्यता किस युग की सभ्यता थी?",en:"The Harappan Civilization belonged to which age?",hiOptions:["पाषाण युग","कांस्य युग","लौह युग","आधुनिक युग"],enOptions:["Stone Age","Bronze Age","Iron Age","Modern Age"],answer:1,why:"हड़प्पा सभ्यता कांस्य युगीन नगरीय सभ्यता थी।"},
{hi:"मोहनजोदड़ो का अर्थ क्या माना जाता है?",en:"What is the commonly accepted meaning of Mohenjo-daro?",hiOptions:["जीवितों का नगर","मृतकों का टीला","राजाओं का नगर","नदियों का नगर"],enOptions:["City of the living","Mound of the dead","City of kings","City of rivers"],answer:1,why:"मोहनजोदड़ो का सामान्य अर्थ मृतकों का टीला है।"},
{hi:"महात्मा बुद्ध का जन्म कहाँ हुआ था?",en:"Where was Gautama Buddha born?",hiOptions:["बोधगया","लुंबिनी","सारनाथ","कुशीनगर"],enOptions:["Bodh Gaya","Lumbini","Sarnath","Kushinagar"],answer:1,why:"बुद्ध का जन्म लुंबिनी में हुआ था।"},
{hi:"महावीर स्वामी का संबंध किस धर्म से था?",en:"Mahavira was associated with which religion?",hiOptions:["बौद्ध धर्म","जैन धर्म","सिख धर्म","पारसी धर्म"],enOptions:["Buddhism","Jainism","Sikhism","Zoroastrianism"],answer:1,why:"महावीर जैन धर्म के 24वें तीर्थंकर थे।"},
{hi:"कलिंग युद्ध किस शासक ने लड़ा था?",en:"Which ruler fought the Kalinga War?",hiOptions:["चंद्रगुप्त मौर्य","अशोक","समुद्रगुप्त","हर्षवर्धन"],enOptions:["Chandragupta Maurya","Ashoka","Samudragupta","Harshavardhana"],answer:1,why:"अशोक ने लगभग 261 ईसा पूर्व कलिंग युद्ध लड़ा था।"},
{hi:"अर्थशास्त्र नामक ग्रंथ के लेखक कौन माने जाते हैं?",en:"Who is traditionally regarded as the author of Arthashastra?",hiOptions:["कालिदास","कौटिल्य","बाणभट्ट","पतंजलि"],enOptions:["Kalidasa","Kautilya","Banabhatta","Patanjali"],answer:1,why:"अर्थशास्त्र परंपरागत रूप से कौटिल्य से संबंधित है।"},
{hi:"गुप्त शासक समुद्रगुप्त की उपलब्धियों का वर्णन किस अभिलेख में है?",en:"Which inscription describes the achievements of Samudragupta?",hiOptions:["प्रयाग प्रशस्ति","जूनागढ़ अभिलेख","ऐहोल अभिलेख","हाथीगुम्फा अभिलेख"],enOptions:["Prayaga Prashasti","Junagadh inscription","Aihole inscription","Hathigumpha inscription"],answer:0,why:"प्रयाग प्रशस्ति की रचना हरिषेण ने की थी।"},
{hi:"कुतुब मीनार का निर्माण किसने शुरू करवाया?",en:"Who started the construction of Qutub Minar?",hiOptions:["इल्तुतमिश","कुतुबुद्दीन ऐबक","अलाउद्दीन खिलजी","बलबन"],enOptions:["Iltutmish","Qutb-ud-din Aibak","Alauddin Khalji","Balban"],answer:1,why:"कुतुबुद्दीन ऐबक ने निर्माण शुरू कराया; इल्तुतमिश ने आगे बढ़ाया।"},
{hi:"विजयनगर साम्राज्य की स्थापना किसने की?",en:"Who founded the Vijayanagara Empire?",hiOptions:["हरिहर और बुक्का","कृष्णदेव राय","देवराय प्रथम","अशोक"],enOptions:["Harihara and Bukka","Krishnadevaraya","Devaraya I","Ashoka"],answer:0,why:"हरिहर और बुक्का ने 1336 में विजयनगर साम्राज्य स्थापित किया।"},
{hi:"पानीपत का प्रथम युद्ध कब हुआ?",en:"When was the First Battle of Panipat fought?",hiOptions:["1526","1556","1761","1576"],enOptions:["1526","1556","1761","1576"],answer:0,why:"1526 में बाबर ने इब्राहिम लोदी को हराया।"},
{hi:"अकबर के दरबार में राजस्व व्यवस्था से कौन जुड़ा था?",en:"Who was associated with Akbar's revenue administration?",hiOptions:["तानसेन","टोडरमल","बीरबल","मान सिंह"],enOptions:["Tansen","Todar Mal","Birbal","Man Singh"],answer:1,why:"राजा टोडरमल अकबर की राजस्व व्यवस्था के प्रमुख प्रशासक थे।"},
{hi:"शिवाजी का राज्याभिषेक कब हुआ?",en:"When was Shivaji crowned?",hiOptions:["1664","1674","1680","1707"],enOptions:["1664","1674","1680","1707"],answer:1,why:"शिवाजी का राज्याभिषेक 1674 में रायगढ़ में हुआ।"},
{hi:"भारतीय राष्ट्रीय कांग्रेस के प्रथम अध्यक्ष कौन थे?",en:"Who was the first president of the Indian National Congress?",hiOptions:["दादाभाई नौरोजी","डब्ल्यू. सी. बनर्जी","ए. ओ. ह्यूम","गोपाल कृष्ण गोखले"],enOptions:["Dadabhai Naoroji","W. C. Bonnerjee","A. O. Hume","Gopal Krishna Gokhale"],answer:1,why:"1885 के प्रथम अधिवेशन की अध्यक्षता डब्ल्यू. सी. बनर्जी ने की।"},
{hi:"असहयोग आंदोलन किस वर्ष शुरू हुआ?",en:"In which year did the Non-Cooperation Movement begin?",hiOptions:["1919","1920","1930","1942"],enOptions:["1919","1920","1930","1942"],answer:1,why:"असहयोग आंदोलन 1920 में शुरू हुआ।"},
{hi:"भारत कब स्वतंत्र हुआ?",en:"When did India become independent?",hiOptions:["26 जनवरी 1950","15 अगस्त 1947","9 दिसंबर 1946","26 नवंबर 1949"],enOptions:["26 January 1950","15 August 1947","9 December 1946","26 November 1949"],answer:1,why:"भारत 15 अगस्त 1947 को स्वतंत्र हुआ।"}
]);

addQuestions("CUET", "Economics", [
{hi:"अर्थशास्त्र मुख्यतः किसका अध्ययन करता है?",en:"What does economics primarily study?",hiOptions:["सीमित संसाधनों का आवंटन","केवल इतिहास","केवल राजनीति","केवल भाषा"],enOptions:["Allocation of scarce resources","History only","Politics only","Language only"],answer:0,why:"अर्थशास्त्र सीमित संसाधनों और असीमित आवश्यकताओं के बीच चुनाव का अध्ययन करता है।"},
{hi:"मांग का नियम किस संबंध को बताता है?",en:"The law of demand describes which relationship?",hiOptions:["कीमत और मांग में सीधा संबंध","कीमत और मांग में विपरीत संबंध","आय और आपूर्ति में विपरीत संबंध","लागत और लाभ में समानता"],enOptions:["Direct relation between price and demand","Inverse relation between price and demand","Inverse relation between income and supply","Equality of cost and profit"],answer:1,why:"अन्य बातें समान रहने पर कीमत बढ़ने से मांग घटती है।"},
{hi:"आपूर्ति का नियम सामान्यतः क्या बताता है?",en:"What does the law of supply generally state?",hiOptions:["कीमत बढ़ने पर आपूर्ति बढ़ती है","कीमत बढ़ने पर आपूर्ति घटती है","कीमत का प्रभाव नहीं पड़ता","आपूर्ति हमेशा स्थिर रहती है"],enOptions:["Supply rises as price rises","Supply falls as price rises","Price has no effect","Supply is always constant"],answer:0,why:"अन्य बातें समान रहने पर कीमत और आपूर्ति में सकारात्मक संबंध होता है।"},
{hi:"GDP का अर्थ क्या है?",en:"What does GDP stand for?",hiOptions:["Gross Domestic Product","General Domestic Production","Gross Development Price","Global Domestic Product"],enOptions:["Gross Domestic Product","General Domestic Production","Gross Development Price","Global Domestic Product"],answer:0,why:"GDP एक निश्चित अवधि में देश की घरेलू सीमा के भीतर उत्पादित अंतिम वस्तुओं और सेवाओं का मूल्य है।"},
{hi:"मुद्रास्फीति का अर्थ क्या है?",en:"What is inflation?",hiOptions:["सामान्य कीमतों में लगातार वृद्धि","कीमतों में लगातार गिरावट","बेरोजगारी का अंत","उत्पादन का शून्य होना"],enOptions:["Sustained rise in general prices","Sustained fall in prices","End of unemployment","Zero production"],answer:0,why:"मुद्रास्फीति सामान्य मूल्य स्तर में लगातार वृद्धि है।"},
{hi:"भारत का केंद्रीय बैंक कौन-सा है?",en:"Which is India's central bank?",hiOptions:["SBI","RBI","NABARD","SEBI"],enOptions:["SBI","RBI","NABARD","SEBI"],answer:1,why:"भारतीय रिजर्व बैंक भारत का केंद्रीय बैंक है।"},
{hi:"वस्तु एवं सेवा कर (GST) किस प्रकार का कर है?",en:"What type of tax is GST?",hiOptions:["प्रत्यक्ष कर","अप्रत्यक्ष कर","संपत्ति कर","आयकर"],enOptions:["Direct tax","Indirect tax","Property tax","Income tax"],answer:1,why:"GST वस्तुओं और सेवाओं की आपूर्ति पर लगाया जाने वाला अप्रत्यक्ष कर है।"},
{hi:"राजकोषीय नीति मुख्यतः किसके द्वारा संचालित होती है?",en:"Fiscal policy is primarily conducted by:",hiOptions:["सरकार","केवल RBI","सर्वोच्च न्यायालय","चुनाव आयोग"],enOptions:["Government","RBI alone","Supreme Court","Election Commission"],answer:0,why:"सरकार कर और सार्वजनिक व्यय के माध्यम से राजकोषीय नीति चलाती है।"},
{hi:"भारत में नीति आयोग की स्थापना किस वर्ष हुई?",en:"In which year was NITI Aayog established?",hiOptions:["2012","2015","2017","2020"],enOptions:["2012","2015","2017","2020"],answer:1,why:"नीति आयोग 1 जनवरी 2015 को स्थापित हुआ।"},
{hi:"मानव विकास सूचकांक में सामान्यतः कौन-से आयाम शामिल होते हैं?",en:"Which dimensions are included in the Human Development Index?",hiOptions:["स्वास्थ्य, शिक्षा और आय","केवल जनसंख्या","केवल निर्यात","केवल कृषि"],enOptions:["Health, education and income","Population only","Exports only","Agriculture only"],answer:0,why:"HDI स्वास्थ्य, शिक्षा और जीवन स्तर के आयामों को शामिल करता है।"},
{hi:"बाजार में पूर्ण प्रतियोगिता की प्रमुख विशेषता क्या है?",en:"What is a key feature of perfect competition?",hiOptions:["एक विक्रेता","बहुत से खरीदार और विक्रेता","केवल सरकारी विक्रेता","प्रवेश पर पूर्ण प्रतिबंध"],enOptions:["One seller","Many buyers and sellers","Government sellers only","Complete restriction on entry"],answer:1,why:"पूर्ण प्रतियोगिता में बहुत से खरीदार और विक्रेता होते हैं।"},
{hi:"अवसर लागत का अर्थ क्या है?",en:"What is opportunity cost?",hiOptions:["चुने गए विकल्प का खर्च","अगले सर्वोत्तम छोड़े गए विकल्प का मूल्य","कुल आय","केवल नकद खर्च"],enOptions:["Cost of chosen option","Value of the next best alternative forgone","Total income","Cash expense only"],answer:1,why:"अवसर लागत छोड़े गए अगले सर्वोत्तम विकल्प का मूल्य है।"},
{hi:"भारत में राष्ट्रीय आय के अनुमान कौन तैयार करता है?",en:"Which agency prepares national income estimates in India?",hiOptions:["NSO","SEBI","UPSC","ECI"],enOptions:["NSO","SEBI","UPSC","ECI"],answer:0,why:"राष्ट्रीय सांख्यिकी कार्यालय राष्ट्रीय आय के अनुमान तैयार करता है।"},
{hi:"बेरोजगारी का अर्थ क्या है?",en:"What is unemployment?",hiOptions:["काम करने की इच्छा और उपलब्धता के बावजूद काम न मिलना","काम न करने का चुनाव","केवल पढ़ाई करना","सेवानिवृत्ति"],enOptions:["Lack of work despite willingness and availability to work","Choosing not to work","Studying only","Retirement"],answer:0,why:"बेरोजगारी में व्यक्ति काम के लिए उपलब्ध और इच्छुक होता है, लेकिन काम नहीं मिलता।"},
{hi:"सार्वजनिक वस्तु की विशेषता कौन-सी है?",en:"Which is a characteristic of a public good?",hiOptions:["अप्रतिस्पर्धी और गैर-बहिष्करणीय","केवल एक व्यक्ति उपयोग करे","हमेशा निजी स्वामित्व","हमेशा महँगी"],enOptions:["Non-rival and non-excludable","Used by only one person","Always privately owned","Always expensive"],answer:0,why:"सार्वजनिक वस्तुएँ सामान्यतः non-rival और non-excludable होती हैं।"}
]);

addQuestions("CUET", "Political Science", [
{hi:"भारतीय संविधान कब लागू हुआ?",en:"When did the Indian Constitution come into force?",hiOptions:["15 अगस्त 1947","26 जनवरी 1950","26 नवंबर 1949","2 अक्टूबर 1950"],enOptions:["15 August 1947","26 January 1950","26 November 1949","2 October 1950"],answer:1,why:"संविधान 26 जनवरी 1950 को लागू हुआ।"},
{hi:"भारत किस प्रकार का शासन तंत्र अपनाता है?",en:"Which form of government does India follow?",hiOptions:["राष्ट्रपति प्रणाली","संसदीय प्रणाली","राजतंत्र","सैन्य शासन"],enOptions:["Presidential system","Parliamentary system","Monarchy","Military rule"],answer:1,why:"भारत में संसदीय शासन प्रणाली है।"},
{hi:"लोकसभा के सदस्यों का चुनाव कैसे होता है?",en:"How are members of the Lok Sabha elected?",hiOptions:["प्रत्यक्ष चुनाव से","राष्ट्रपति द्वारा नियुक्ति से","राज्यसभा द्वारा","सर्वोच्च न्यायालय द्वारा"],enOptions:["By direct election","By presidential appointment","By Rajya Sabha","By Supreme Court"],answer:0,why:"लोकसभा के सदस्य जनता द्वारा प्रत्यक्ष चुनाव से चुने जाते हैं।"},
{hi:"भारत का संवैधानिक प्रमुख कौन है?",en:"Who is the constitutional head of India?",hiOptions:["प्रधानमंत्री","राष्ट्रपति","मुख्य न्यायाधीश","लोकसभा अध्यक्ष"],enOptions:["Prime Minister","President","Chief Justice","Speaker"],answer:1,why:"राष्ट्रपति भारत के संवैधानिक प्रमुख हैं।"},
{hi:"भारत में वास्तविक कार्यपालिका का नेतृत्व कौन करता है?",en:"Who leads the real executive in India?",hiOptions:["राष्ट्रपति","प्रधानमंत्री","राज्यपाल","मुख्य चुनाव आयुक्त"],enOptions:["President","Prime Minister","Governor","Chief Election Commissioner"],answer:1,why:"प्रधानमंत्री मंत्रिपरिषद का नेतृत्व करते हैं।"},
{hi:"मौलिक अधिकार संविधान के किस भाग में हैं?",en:"Fundamental Rights are in which Part of the Constitution?",hiOptions:["भाग II","भाग III","भाग IV","भाग V"],enOptions:["Part II","Part III","Part IV","Part V"],answer:1,why:"मौलिक अधिकार भाग III में हैं।"},
{hi:"राज्य के नीति निदेशक तत्व किस भाग में हैं?",en:"Directive Principles are in which Part?",hiOptions:["भाग III","भाग IV","भाग IVA","भाग VI"],enOptions:["Part III","Part IV","Part IVA","Part VI"],answer:1,why:"नीति निदेशक तत्व भाग IV में हैं।"},
{hi:"भारत में चुनाव कराने की जिम्मेदारी किसकी है?",en:"Who is responsible for conducting elections in India?",hiOptions:["वित्त आयोग","चुनाव आयोग","नीति आयोग","UPSC"],enOptions:["Finance Commission","Election Commission","NITI Aayog","UPSC"],answer:1,why:"भारत का चुनाव आयोग चुनावों का अधीक्षण, निर्देशन और नियंत्रण करता है।"},
{hi:"भारत में मतदान की न्यूनतम आयु कितनी है?",en:"What is the minimum voting age in India?",hiOptions:["16 वर्ष","18 वर्ष","21 वर्ष","25 वर्ष"],enOptions:["16 years","18 years","21 years","25 years"],answer:1,why:"61वें संविधान संशोधन के बाद मतदान की आयु 18 वर्ष है।"},
{hi:"भारत की संसद के दो सदन कौन-से हैं?",en:"What are the two Houses of the Indian Parliament?",hiOptions:["लोकसभा और विधानसभा","लोकसभा और राज्यसभा","राज्यसभा और विधान परिषद","विधानसभा और परिषद"],enOptions:["Lok Sabha and Legislative Assembly","Lok Sabha and Rajya Sabha","Rajya Sabha and Legislative Council","Assembly and Council"],answer:1,why:"संसद के दो सदन लोकसभा और राज्यसभा हैं।"},
{hi:"संयुक्त राष्ट्र सुरक्षा परिषद के स्थायी सदस्यों की संख्या कितनी है?",en:"How many permanent members are there in the UN Security Council?",hiOptions:["3","5","7","10"],enOptions:["3","5","7","10"],answer:1,why:"सुरक्षा परिषद के पाँच स्थायी सदस्य हैं।"},
{hi:"शीत युद्ध मुख्यतः किन दो महाशक्तियों के बीच था?",en:"The Cold War was mainly between which two superpowers?",hiOptions:["भारत और चीन","अमेरिका और सोवियत संघ","ब्रिटेन और फ्रांस","जर्मनी और जापान"],enOptions:["India and China","USA and Soviet Union","Britain and France","Germany and Japan"],answer:1,why:"शीत युद्ध मुख्यतः अमेरिका और सोवियत संघ के बीच वैचारिक और सामरिक प्रतिस्पर्धा थी।"},
{hi:"गुटनिरपेक्ष आंदोलन का उद्देश्य क्या था?",en:"What was the aim of the Non-Aligned Movement?",hiOptions:["किसी सैन्य गुट में शामिल होना","स्वतंत्र विदेश नीति बनाए रखना","उपनिवेश स्थापित करना","व्यापार बंद करना"],enOptions:["Joining a military bloc","Maintaining an independent foreign policy","Establishing colonies","Ending trade"],answer:1,why:"गुटनिरपेक्ष आंदोलन ने स्वतंत्र विदेश नीति और गुटों से दूरी पर जोर दिया।"},
{hi:"भारत में संघीय व्यवस्था का अर्थ क्या है?",en:"What does federalism mean in India?",hiOptions:["सारी शक्ति केवल केंद्र में","शासन की शक्तियों का संवैधानिक विभाजन","कोई राज्य सरकार नहीं","केवल स्थानीय शासन"],enOptions:["All power only with the Centre","Constitutional division of powers","No state governments","Local government only"],answer:1,why:"संघीय व्यवस्था में केंद्र और राज्यों के बीच शक्तियों का संवैधानिक विभाजन होता है।"},
{hi:"भारत में पंचायती राज को संवैधानिक दर्जा किस संशोधन से मिला?",en:"Which amendment gave constitutional status to Panchayati Raj?",hiOptions:["42वाँ","44वाँ","73वाँ","74वाँ"],enOptions:["42nd","44th","73rd","74th"],answer:2,why:"73वें संविधान संशोधन ने पंचायती राज संस्थाओं को संवैधानिक दर्जा दिया।"}
]);

addQuestions("CUET", "Geography", [
{hi:"पृथ्वी का सबसे बड़ा महाद्वीप कौन-सा है?",en:"Which is the largest continent?",hiOptions:["अफ्रीका","एशिया","यूरोप","ऑस्ट्रेलिया"],enOptions:["Africa","Asia","Europe","Australia"],answer:1,why:"एशिया क्षेत्रफल और जनसंख्या दोनों में सबसे बड़ा महाद्वीप है।"},
{hi:"विश्व का सबसे बड़ा महासागर कौन-सा है?",en:"Which is the largest ocean?",hiOptions:["हिंद महासागर","अटलांटिक महासागर","प्रशांत महासागर","आर्कटिक महासागर"],enOptions:["Indian Ocean","Atlantic Ocean","Pacific Ocean","Arctic Ocean"],answer:2,why:"प्रशांत महासागर सबसे बड़ा महासागर है।"},
{hi:"भूमध्य रेखा का अक्षांश कितना है?",en:"What is the latitude of the Equator?",hiOptions:["0°","23.5° उत्तर","66.5° उत्तर","90°"],enOptions:["0°","23.5° North","66.5° North","90°"],answer:0,why:"भूमध्य रेखा 0° अक्षांश पर स्थित है।"},
{hi:"कर्क रेखा किस अक्षांश पर है?",en:"At which latitude is the Tropic of Cancer located?",hiOptions:["0°","23.5° उत्तर","23.5° दक्षिण","66.5° उत्तर"],enOptions:["0°","23.5° North","23.5° South","66.5° North"],answer:1,why:"कर्क रेखा लगभग 23.5° उत्तरी अक्षांश पर है।"},
{hi:"भारत की सबसे लंबी नदी जो पूरी तरह भारत में बहती है कौन-सी है?",en:"Which is the longest river flowing entirely within India?",hiOptions:["गंगा","गोदावरी","ब्रह्मपुत्र","सिंधु"],enOptions:["Ganga","Godavari","Brahmaputra","Indus"],answer:1,why:"गोदावरी भारत में पूरी तरह बहने वाली सबसे लंबी नदी है।"},
{hi:"हिमालय किस प्रकार के पर्वत हैं?",en:"What type of mountains are the Himalayas?",hiOptions:["ज्वालामुखीय","नवीन वलित पर्वत","अवशिष्ट पर्वत","ब्लॉक पर्वत"],enOptions:["Volcanic","Young fold mountains","Residual mountains","Block mountains"],answer:1,why:"हिमालय युवा वलित पर्वत हैं।"},
{hi:"भारत में सबसे अधिक वर्षा वाला स्थान कौन-सा प्रसिद्ध है?",en:"Which place in India is famous for receiving the highest average rainfall?",hiOptions:["जयपुर","मासिनराम","दिल्ली","लेह"],enOptions:["Jaipur","Mawsynram","Delhi","Leh"],answer:1,why:"मेघालय का मासिनराम अत्यधिक औसत वार्षिक वर्षा के लिए प्रसिद्ध है।"},
{hi:"काली मिट्टी किस फसल के लिए विशेष रूप से उपयुक्त है?",en:"Black soil is especially suitable for which crop?",hiOptions:["कपास","चाय","जूट","कॉफी"],enOptions:["Cotton","Tea","Jute","Coffee"],answer:0,why:"काली मिट्टी नमी धारण करती है और कपास के लिए उपयुक्त है।"},
{hi:"भारत का मानक समय किस देशांतर पर आधारित है?",en:"Indian Standard Time is based on which longitude?",hiOptions:["68°7′ पूर्व","82°30′ पूर्व","90° पूर्व","75° पूर्व"],enOptions:["68°7′ East","82°30′ East","90° East","75° East"],answer:1,why:"82°30′ पूर्व देशांतर भारतीय मानक समय का आधार है।"},
{hi:"सुंदरबन किस प्रकार के वन के लिए प्रसिद्ध है?",en:"The Sundarbans are famous for which type of forest?",hiOptions:["शंकुधारी वन","मैंग्रोव वन","मरुस्थलीय वन","पर्णपाती वन"],enOptions:["Coniferous forest","Mangrove forest","Desert forest","Deciduous forest"],answer:1,why:"सुंदरबन विश्व के प्रमुख मैंग्रोव क्षेत्रों में से एक है।"},
{hi:"भारत में मानसूनी वर्षा का मुख्य कारण क्या है?",en:"What is the main cause of monsoon rainfall in India?",hiOptions:["स्थायी हिमपात","मौसमी पवनों की दिशा में बदलाव","केवल समुद्री धाराएँ","ज्वालामुखी"],enOptions:["Permanent snowfall","Seasonal reversal of winds","Ocean currents alone","Volcanoes"],answer:1,why:"भूमि और समुद्र के असमान ताप तथा मौसमी पवन परिवर्तन मानसून को प्रभावित करते हैं।"},
{hi:"दक्कन का पठार भारत के किस भाग में है?",en:"In which part of India is the Deccan Plateau located?",hiOptions:["उत्तर","दक्षिणी प्रायद्वीप","उत्तर-पूर्व","हिमालयी क्षेत्र"],enOptions:["North","Southern peninsula","Northeast","Himalayan region"],answer:1,why:"दक्कन का पठार प्रायद्वीपीय भारत में स्थित है।"},
{hi:"चिल्का झील किस राज्य में है?",en:"In which state is Chilika Lake located?",hiOptions:["ओडिशा","गुजरात","केरल","असम"],enOptions:["Odisha","Gujarat","Kerala","Assam"],answer:0,why:"चिल्का झील ओडिशा में स्थित है।"},
{hi:"भारत में सबसे लंबी तटरेखा वाला राज्य कौन-सा है?",en:"Which Indian state has the longest coastline?",hiOptions:["तमिलनाडु","गुजरात","केरल","ओडिशा"],enOptions:["Tamil Nadu","Gujarat","Kerala","Odisha"],answer:1,why:"गुजरात की तटरेखा भारतीय राज्यों में सबसे लंबी है।"},
{hi:"विश्व का सबसे ऊँचा पठार कौन-सा है?",en:"Which is the highest and largest plateau in the world?",hiOptions:["दक्कन का पठार","तिब्बत का पठार","ईरान का पठार","कोलोराडो पठार"],enOptions:["Deccan Plateau","Tibetan Plateau","Iranian Plateau","Colorado Plateau"],answer:1,why:"तिब्बत का पठार विश्व का सबसे ऊँचा और विशाल पठार है।"}
]);

console.log("CUET English:", getQuestionCount("CUET", "English"));
console.log("CUET General Knowledge:", getQuestionCount("CUET", "General Knowledge"));
console.log("CUET History:", getQuestionCount("CUET", "History"));
console.log("CUET Economics:", getQuestionCount("CUET", "Economics"));
console.log("CUET Political Science:", getQuestionCount("CUET", "Political Science"));
console.log("CUET Geography:", getQuestionCount("CUET", "Geography"));
console.log("TOTAL CUET QUESTIONS:", QUESTION_BANK.filter(q => q.exam === "CUET").length);

    why:"a₁₀ = 4 + 9×3 = 31."
 

console.log(
  "JEE Main Mathematics Questions:",
  getQuestionCount("JEE Main", "Mathematics")
);

addQuestions("Police", "General Knowledge", [
  {hi:"भारत की राजधानी क्या है?",en:"What is the capital of India?",hiOptions:["मुंबई","नई दिल्ली","कोलकाता","चेन्नई"],enOptions:["Mumbai","New Delhi","Kolkata","Chennai"],answer:1,why:"नई दिल्ली भारत की राजधानी है।"},
  {hi:"भारत का राष्ट्रीय पशु कौन है?",en:"What is the national animal of India?",hiOptions:["शेर","हाथी","बाघ","तेंदुआ"],enOptions:["Lion","Elephant","Tiger","Leopard"],answer:2,why:"बाघ भारत का राष्ट्रीय पशु है।"},
  {hi:"भारत का राष्ट्रीय पक्षी कौन है?",en:"What is the national bird of India?",hiOptions:["तोता","मोर","कबूतर","हंस"],enOptions:["Parrot","Peacock","Pigeon","Swan"],answer:1,why:"मोर भारत का राष्ट्रीय पक्षी है।"},
  {hi:"भारतीय संविधान कब लागू हुआ?",en:"When did the Indian Constitution come into force?",hiOptions:["15 अगस्त 1947","26 जनवरी 1950","26 नवंबर 1949","2 अक्टूबर 1950"],enOptions:["15 August 1947","26 January 1950","26 November 1949","2 October 1950"],answer:1,why:"संविधान 26 जनवरी 1950 को लागू हुआ।"},
  {hi:"भारत के प्रथम राष्ट्रपति कौन थे?",en:"Who was the first President of India?",hiOptions:["डॉ. राजेंद्र प्रसाद","डॉ. राधाकृष्णन","जवाहरलाल नेहरू","सरदार पटेल"],enOptions:["Dr. Rajendra Prasad","Dr. Radhakrishnan","Jawaharlal Nehru","Sardar Patel"],answer:0,why:"डॉ. राजेंद्र प्रसाद भारत के प्रथम राष्ट्रपति थे।"},
  {hi:"भारत के प्रथम प्रधानमंत्री कौन थे?",en:"Who was the first Prime Minister of India?",hiOptions:["लाल बहादुर शास्त्री","जवाहरलाल नेहरू","सरदार पटेल","राजेंद्र प्रसाद"],enOptions:["Lal Bahadur Shastri","Jawaharlal Nehru","Sardar Patel","Rajendra Prasad"],answer:1,why:"जवाहरलाल नेहरू स्वतंत्र भारत के पहले प्रधानमंत्री थे।"},
  {hi:"भारत का राष्ट्रीय गान किसने लिखा?",en:"Who wrote India's national anthem?",hiOptions:["बंकिमचंद्र चट्टोपाध्याय","रवींद्रनाथ टैगोर","प्रेमचंद","महात्मा गांधी"],enOptions:["Bankim Chandra Chatterjee","Rabindranath Tagore","Premchand","Mahatma Gandhi"],answer:1,why:"जन गण मन की रचना रवींद्रनाथ टैगोर ने की।"},
  {hi:"भारत का राष्ट्रीय गीत कौन-सा है?",en:"What is the national song of India?",hiOptions:["जन गण मन","वंदे मातरम्","सारे जहाँ से अच्छा","ऐ मेरे वतन"],enOptions:["Jana Gana Mana","Vande Mataram","Sare Jahan Se Achha","Ae Mere Watan"],answer:1,why:"वंदे मातरम् भारत का राष्ट्रीय गीत है।"},
  {hi:"भारत में मुद्रा जारी करने का मुख्य अधिकार किसके पास है?",en:"Which institution primarily has the authority to issue currency notes in India?",hiOptions:["SBI","RBI","वित्त मंत्रालय","SEBI"],enOptions:["SBI","RBI","Finance Ministry","SEBI"],answer:1,why:"भारतीय रिजर्व बैंक अधिकांश बैंक नोट जारी करता है।"},
  {hi:"भारतीय रिजर्व बैंक की स्थापना कब हुई?",en:"When was the Reserve Bank of India established?",hiOptions:["1935","1947","1950","1920"],enOptions:["1935","1947","1950","1920"],answer:0,why:"RBI की स्थापना 1 अप्रैल 1935 को हुई।"},
  {hi:"भारत का सर्वोच्च न्यायालय कहाँ स्थित है?",en:"Where is the Supreme Court of India located?",hiOptions:["मुंबई","नई दिल्ली","प्रयागराज","लखनऊ"],enOptions:["Mumbai","New Delhi","Prayagraj","Lucknow"],answer:1,why:"सर्वोच्च न्यायालय नई दिल्ली में स्थित है।"},
  {hi:"भारत में कुल कितने राज्य हैं?",en:"How many states are there in India?",hiOptions:["27","28","29","30"],enOptions:["27","28","29","30"],answer:1,why:"भारत में 28 राज्य हैं।"},
  {hi:"भारत का राष्ट्रीय जलीय जीव कौन है?",en:"What is India's national aquatic animal?",hiOptions:["नीली व्हेल","गंगा डॉल्फिन","मगरमच्छ","कछुआ"],enOptions:["Blue whale","Ganges river dolphin","Crocodile","Turtle"],answer:1,why:"गंगा नदी डॉल्फिन भारत का राष्ट्रीय जलीय जीव है।"},
  {hi:"भारत का राष्ट्रीय वृक्ष कौन-सा है?",en:"What is the national tree of India?",hiOptions:["नीम","पीपल","बरगद","आम"],enOptions:["Neem","Peepal","Banyan","Mango"],answer:2,why:"बरगद भारत का राष्ट्रीय वृक्ष है।"},
  {hi:"लोकसभा का सामान्य कार्यकाल कितने वर्ष का होता है?",en:"What is the normal term of the Lok Sabha?",hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","7 वर्ष"],enOptions:["4 years","5 years","6 years","7 years"],answer:1,why:"लोकसभा का सामान्य कार्यकाल 5 वर्ष होता है।"},
  {hi:"भारत का चुनाव आयोग किस प्रकार की संस्था है?",en:"What type of body is the Election Commission of India?",hiOptions:["संवैधानिक","निजी","व्यापारिक","न्यायिक"],enOptions:["Constitutional","Private","Commercial","Judicial"],answer:0,why:"चुनाव आयोग एक संवैधानिक संस्था है।"},
  {hi:"भारत का राष्ट्रीय कैलेंडर किस संवत पर आधारित है?",en:"India's national calendar is based on which era?",hiOptions:["विक्रम संवत","शक संवत","हिजरी संवत","गुप्त संवत"],enOptions:["Vikram Samvat","Saka Era","Hijri Era","Gupta Era"],answer:1,why:"राष्ट्रीय कैलेंडर शक संवत पर आधारित है।"},
  {hi:"भारत में हरित क्रांति का संबंध किससे है?",en:"The Green Revolution in India is associated with:",hiOptions:["दूध उत्पादन","खाद्यान्न उत्पादन","मछली उत्पादन","तेल उत्पादन"],enOptions:["Milk production","Food grain production","Fish production","Oil production"],answer:1,why:"हरित क्रांति का संबंध खाद्यान्न उत्पादन बढ़ाने से है।"},
  {hi:"भारत का सबसे बड़ा राज्य क्षेत्रफल के आधार पर कौन-सा है?",en:"Which is India's largest state by area?",hiOptions:["उत्तर प्रदेश","मध्य प्रदेश","राजस्थान","महाराष्ट्र"],enOptions:["Uttar Pradesh","Madhya Pradesh","Rajasthan","Maharashtra"],answer:2,why:"राजस्थान क्षेत्रफल के आधार पर सबसे बड़ा राज्य है।"},
  {hi:"भारत का राष्ट्रीय प्रतीक किससे लिया गया है?",en:"India's national emblem is adapted from:",hiOptions:["सांची स्तूप","सारनाथ का अशोक सिंह स्तंभ","कुतुब मीनार","इंडिया गेट"],enOptions:["Sanchi Stupa","Ashoka Lion Capital at Sarnath","Qutub Minar","India Gate"],answer:1,why:"राष्ट्रीय प्रतीक सारनाथ के अशोक सिंह स्तंभ से लिया गया है।"}
]);

addQuestions("Police", "History", [
  {hi:"सिंधु घाटी सभ्यता का प्रमुख बंदरगाह कौन-सा था?",en:"Which was a major port of the Indus Valley Civilization?",hiOptions:["हड़प्पा","लोथल","कालीबंगा","मोहनजोदड़ो"],enOptions:["Harappa","Lothal","Kalibangan","Mohenjo-daro"],answer:1,why:"लोथल अपने प्राचीन गोदी क्षेत्र के लिए प्रसिद्ध है।"},
  {hi:"हड़प्पा सभ्यता किस युग की सभ्यता थी?",en:"The Harappan Civilization belonged to which age?",hiOptions:["लौह युग","कांस्य युग","पाषाण युग","आधुनिक युग"],enOptions:["Iron Age","Bronze Age","Stone Age","Modern Age"],answer:1,why:"हड़प्पा सभ्यता कांस्य युग की सभ्यता थी।"},
  {hi:"गौतम बुद्ध का जन्म कहाँ हुआ था?",en:"Where was Gautama Buddha born?",hiOptions:["सारनाथ","कुशीनगर","लुंबिनी","बोधगया"],enOptions:["Sarnath","Kushinagar","Lumbini","Bodh Gaya"],answer:2,why:"गौतम बुद्ध का जन्म लुंबिनी में हुआ था।"},
  {hi:"महावीर स्वामी जैन धर्म के कौन-से तीर्थंकर थे?",en:"Which Tirthankara was Mahavira?",hiOptions:["पहले","तेरहवें","चौबीसवें","बीसवें"],enOptions:["First","Thirteenth","Twenty-fourth","Twentieth"],answer:2,why:"महावीर स्वामी 24वें तीर्थंकर थे।"},
  {hi:"मौर्य साम्राज्य का संस्थापक कौन था?",en:"Who founded the Maurya Empire?",hiOptions:["अशोक","चंद्रगुप्त मौर्य","बिंदुसार","समुद्रगुप्त"],enOptions:["Ashoka","Chandragupta Maurya","Bindusara","Samudragupta"],answer:1,why:"चंद्रगुप्त मौर्य ने मौर्य साम्राज्य की स्थापना की।"},
  {hi:"कलिंग युद्ध किस शासक ने लड़ा था?",en:"Which ruler fought the Kalinga War?",hiOptions:["चंद्रगुप्त","अशोक","हर्षवर्धन","कनिष्क"],enOptions:["Chandragupta","Ashoka","Harshavardhana","Kanishka"],answer:1,why:"कलिंग युद्ध सम्राट अशोक ने लड़ा था।"},
  {hi:"गुप्त काल को किस नाम से जाना जाता है?",en:"The Gupta period is often known as:",hiOptions:["अंधकार युग","स्वर्ण युग","लौह युग","आधुनिक युग"],enOptions:["Dark Age","Golden Age","Iron Age","Modern Age"],answer:1,why:"कला, साहित्य और विज्ञान की उन्नति के कारण इसे स्वर्ण युग कहा जाता है।"},
  {hi:"कुतुब मीनार का निर्माण किसने शुरू करवाया?",en:"Who started the construction of Qutub Minar?",hiOptions:["इल्तुतमिश","कुतुबुद्दीन ऐबक","अकबर","अलाउद्दीन खिलजी"],enOptions:["Iltutmish","Qutb-ud-din Aibak","Akbar","Alauddin Khalji"],answer:1,why:"कुतुबुद्दीन ऐबक ने इसका निर्माण शुरू करवाया था।"},
  {hi:"मुगल साम्राज्य का संस्थापक कौन था?",en:"Who founded the Mughal Empire in India?",hiOptions:["अकबर","बाबर","हुमायूँ","जहाँगीर"],enOptions:["Akbar","Babur","Humayun","Jahangir"],answer:1,why:"बाबर ने 1526 में मुगल साम्राज्य की स्थापना की।"},
  {hi:"पानीपत का प्रथम युद्ध कब हुआ?",en:"When was the First Battle of Panipat fought?",hiOptions:["1526","1556","1761","1576"],enOptions:["1526","1556","1761","1576"],answer:0,why:"प्रथम पानीपत युद्ध 1526 में बाबर और इब्राहिम लोदी के बीच हुआ।"},
  {hi:"अकबर का संरक्षक कौन था?",en:"Who was Akbar's regent?",hiOptions:["बैरम खाँ","तानसेन","बीरबल","मान सिंह"],enOptions:["Bairam Khan","Tansen","Birbal","Man Singh"],answer:0,why:"बैरम खाँ ने अकबर के प्रारंभिक शासन में संरक्षक की भूमिका निभाई।"},
  {hi:"1857 की क्रांति की शुरुआत कहाँ से हुई?",en:"Where did the Revolt of 1857 begin?",hiOptions:["दिल्ली","मेरठ","कानपुर","लखनऊ"],enOptions:["Delhi","Meerut","Kanpur","Lucknow"],answer:1,why:"10 मई 1857 को मेरठ से विद्रोह शुरू हुआ।"},
  {hi:"भारतीय राष्ट्रीय कांग्रेस की स्थापना कब हुई?",en:"When was the Indian National Congress founded?",hiOptions:["1885","1905","1919","1942"],enOptions:["1885","1905","1919","1942"],answer:0,why:"भारतीय राष्ट्रीय कांग्रेस की स्थापना 1885 में हुई।"},
  {hi:"असहयोग आंदोलन किस वर्ष शुरू हुआ?",en:"In which year did the Non-Cooperation Movement begin?",hiOptions:["1915","1920","1930","1942"],enOptions:["1915","1920","1930","1942"],answer:1,why:"महात्मा गांधी ने 1920 में असहयोग आंदोलन शुरू किया।"},
  {hi:"भारत छोड़ो आंदोलन कब शुरू हुआ?",en:"When was the Quit India Movement launched?",hiOptions:["1920","1930","1942","1947"],enOptions:["1920","1930","1942","1947"],answer:2,why:"भारत छोड़ो आंदोलन अगस्त 1942 में शुरू हुआ।"}
]);

addQuestions("Police", "Geography", [
  {hi:"भारत की सबसे लंबी नदी कौन-सी है?",en:"Which is the longest river in India?",hiOptions:["यमुना","गंगा","गोदावरी","नर्मदा"],enOptions:["Yamuna","Ganga","Godavari","Narmada"],answer:1,why:"भारत में बहने वाली सबसे लंबी नदी गंगा है।"},
  {hi:"भारत का सबसे ऊँचा पर्वत शिखर कौन-सा है?",en:"Which is the highest mountain peak located in India?",hiOptions:["नंदा देवी","कंचनजंघा","अनामुड़ी","गुरु शिखर"],enOptions:["Nanda Devi","Kangchenjunga","Anamudi","Guru Shikhar"],answer:1,why:"कंचनजंघा भारत की सबसे ऊँची पर्वत चोटी है।"},
  {hi:"थार मरुस्थल मुख्य रूप से किस राज्य में है?",en:"The Thar Desert is mainly located in which state?",hiOptions:["गुजरात","राजस्थान","पंजाब","हरियाणा"],enOptions:["Gujarat","Rajasthan","Punjab","Haryana"],answer:1,why:"थार मरुस्थल का बड़ा हिस्सा राजस्थान में है।"},
  {hi:"भारत में सबसे लंबी समुद्री तटरेखा वाला राज्य कौन-सा है?",en:"Which Indian state has the longest coastline?",hiOptions:["तमिलनाडु","गुजरात","केरल","ओडिशा"],enOptions:["Tamil Nadu","Gujarat","Kerala","Odisha"],answer:1,why:"गुजरात की समुद्री तटरेखा राज्यों में सबसे लंबी है।"},
  {hi:"भारत का सबसे बड़ा पठार कौन-सा है?",en:"Which is the largest plateau in India?",hiOptions:["मालवा पठार","दक्कन का पठार","छोटानागपुर पठार","मेघालय पठार"],enOptions:["Malwa Plateau","Deccan Plateau","Chota Nagpur Plateau","Meghalaya Plateau"],answer:1,why:"दक्कन का पठार भारत का सबसे बड़ा पठारी क्षेत्र है।"},
  {hi:"काली मिट्टी किस फसल के लिए विशेष रूप से उपयुक्त है?",en:"Black soil is especially suitable for which crop?",hiOptions:["चाय","कपास","जूट","नारियल"],enOptions:["Tea","Cotton","Jute","Coconut"],answer:1,why:"काली मिट्टी कपास की खेती के लिए उपयुक्त है।"},
  {hi:"भारत में मानसून सामान्यतः किस दिशा से आता है?",en:"From which direction does the main monsoon generally arrive in India?",hiOptions:["उत्तर-पूर्व","दक्षिण-पश्चिम","उत्तर-पश्चिम","दक्षिण-पूर्व"],enOptions:["North-East","South-West","North-West","South-East"],answer:1,why:"भारत में मुख्य वर्षा दक्षिण-पश्चिम मानसून से होती है।"},
  {hi:"सुंदरबन डेल्टा किन नदियों से बना है?",en:"The Sundarbans delta is formed by which river systems?",hiOptions:["गंगा-ब्रह्मपुत्र","नर्मदा-ताप्ती","गोदावरी-कृष्णा","सिंधु-झेलम"],enOptions:["Ganga-Brahmaputra","Narmada-Tapi","Godavari-Krishna","Indus-Jhelum"],answer:0,why:"गंगा और ब्रह्मपुत्र नदी तंत्र सुंदरबन डेल्टा बनाते हैं।"},
  {hi:"चिल्का झील किस राज्य में है?",en:"In which state is Chilika Lake located?",hiOptions:["पश्चिम बंगाल","ओडिशा","आंध्र प्रदेश","केरल"],enOptions:["West Bengal","Odisha","Andhra Pradesh","Kerala"],answer:1,why:"चिल्का झील ओडिशा में स्थित है।"},
  {hi:"लोकटक झील किस राज्य में स्थित है?",en:"Loktak Lake is located in which state?",hiOptions:["मणिपुर","असम","मेघालय","त्रिपुरा"],enOptions:["Manipur","Assam","Meghalaya","Tripura"],answer:0,why:"लोकटक झील मणिपुर में स्थित है।"},
  {hi:"नर्मदा नदी किस दिशा में बहती है?",en:"In which direction does the Narmada River flow?",hiOptions:["पूर्व","पश्चिम","उत्तर","दक्षिण"],enOptions:["East","West","North","South"],answer:1,why:"नर्मदा नदी पश्चिम की ओर बहकर अरब सागर में गिरती है।"},
  {hi:"भारत का सबसे दक्षिणी मुख्यभूमि बिंदु कौन-सा है?",en:"What is the southernmost point of mainland India?",hiOptions:["इंदिरा पॉइंट","कन्याकुमारी","रामेश्वरम","कोच्चि"],enOptions:["Indira Point","Kanyakumari","Rameswaram","Kochi"],answer:1,why:"कन्याकुमारी भारत की मुख्यभूमि का दक्षिणी सिरा है।"},
  {hi:"काजीरंगा राष्ट्रीय उद्यान किस राज्य में है?",en:"Kaziranga National Park is in which state?",hiOptions:["असम","अरुणाचल प्रदेश","सिक्किम","बिहार"],enOptions:["Assam","Arunachal Pradesh","Sikkim","Bihar"],answer:0,why:"काजीरंगा राष्ट्रीय उद्यान असम में है।"},
  {hi:"भारत में सबसे अधिक वर्षा के लिए प्रसिद्ध स्थान कौन-सा है?",en:"Which place in India is famous for receiving very high rainfall?",hiOptions:["जयपुर","मासिनराम","दिल्ली","भोपाल"],enOptions:["Jaipur","Mawsynram","Delhi","Bhopal"],answer:1,why:"मेघालय का मासिनराम अत्यधिक वर्षा के लिए प्रसिद्ध है।"},
  {hi:"भारत का मानक समय किस देशांतर पर आधारित है?",en:"Indian Standard Time is based on which longitude?",hiOptions:["82°30′ पूर्व","75° पूर्व","90° पूर्व","68° पूर्व"],enOptions:["82°30′ East","75° East","90° East","68° East"],answer:0,why:"भारतीय मानक समय 82°30′ पूर्व देशांतर पर आधारित है।"}
]);

addQuestions("Police", "Mathematics", [
  {hi:"200 का 25% कितना है?",en:"What is 25% of 200?",hiOptions:["25","40","50","75"],enOptions:["25","40","50","75"],answer:2,why:"200 × 25/100 = 50."},
  {hi:"एक वस्तु 500 रुपये में खरीदी और 600 रुपये में बेची। लाभ प्रतिशत कितना है?",en:"An item is bought for ₹500 and sold for ₹600. Find the profit percentage.",hiOptions:["10%","15%","20%","25%"],enOptions:["10%","15%","20%","25%"],answer:2,why:"लाभ 100 रुपये है। लाभ प्रतिशत = 100/500 × 100 = 20%."},
  {hi:"12 और 18 का HCF कितना है?",en:"Find the HCF of 12 and 18.",hiOptions:["3","6","9","12"],enOptions:["3","6","9","12"],answer:1,why:"12 और 18 का महत्तम समापवर्तक 6 है।"},
  {hi:"6 और 8 का LCM कितना है?",en:"Find the LCM of 6 and 8.",hiOptions:["12","18","24","48"],enOptions:["12","18","24","48"],answer:2,why:"6 और 8 का लघुत्तम समापवर्त्य 24 है।"},
  {hi:"एक संख्या का 20% = 40 है। संख्या क्या है?",en:"20% of a number is 40. Find the number.",hiOptions:["100","150","200","250"],enOptions:["100","150","200","250"],answer:2,why:"संख्या = 40 × 100/20 = 200."},
  {hi:"एक वस्तु का क्रय मूल्य 800 रुपये और विक्रय मूल्य 720 रुपये है। हानि प्रतिशत कितना है?",en:"An item costs ₹800 and is sold for ₹720. Find the loss percentage.",hiOptions:["5%","10%","12%","15%"],enOptions:["5%","10%","12%","15%"],answer:1,why:"हानि 80 रुपये है। 80/800 × 100 = 10%."},
  {hi:"5 संख्याओं का औसत 20 है। उनका कुल योग कितना है?",en:"The average of 5 numbers is 20. Find their sum.",hiOptions:["50","80","100","120"],enOptions:["50","80","100","120"],answer:2,why:"योग = औसत × संख्या = 20×5 = 100."},
  {hi:"60 km/h की गति से 2 घंटे में कितनी दूरी तय होगी?",en:"How far is travelled in 2 hours at 60 km/h?",hiOptions:["60 km","100 km","120 km","150 km"],enOptions:["60 km","100 km","120 km","150 km"],answer:2,why:"दूरी = गति × समय = 60×2 = 120 km."},
  {hi:"एक व्यक्ति 10 दिन में काम करता है। उसका एक दिन का काम कितना है?",en:"A person completes a job in 10 days. What fraction of work is done in one day?",hiOptions:["1/5","1/10","1/15","1/20"],enOptions:["1/5","1/10","1/15","1/20"],answer:1,why:"एक दिन का काम = 1/10."},
  {hi:"यदि 5 पेन की कीमत 50 रुपये है, तो 8 पेन की कीमत कितनी होगी?",en:"If 5 pens cost ₹50, what is the cost of 8 pens?",hiOptions:["60","70","80","90"],enOptions:["60","70","80","90"],answer:2,why:"एक पेन 10 रुपये का है, इसलिए 8 पेन 80 रुपये के होंगे।"},
  {hi:"3:5 के अनुपात में कुल 40 बाँटे जाएँ, तो पहला भाग कितना होगा?",en:"40 is divided in the ratio 3:5. Find the first share.",hiOptions:["10","15","20","25"],enOptions:["10","15","20","25"],answer:1,why:"पहला भाग = 40×3/8 = 15."},
  {hi:"√144 का मान कितना है?",en:"Find the value of √144.",hiOptions:["10","11","12","14"],enOptions:["10","11","12","14"],answer:2,why:"12×12 = 144."},
  {hi:"एक वर्ग की भुजा 5 cm है। उसका क्षेत्रफल कितना होगा?",en:"A square has side 5 cm. Find its area.",hiOptions:["10 cm²","20 cm²","25 cm²","30 cm²"],enOptions:["10 cm²","20 cm²","25 cm²","30 cm²"],answer:2,why:"क्षेत्रफल = भुजा² = 25 cm²."},
  {hi:"एक आयत की लंबाई 10 cm और चौड़ाई 5 cm है। परिमाप कितना होगा?",en:"A rectangle has length 10 cm and width 5 cm. Find its perimeter.",hiOptions:["15 cm","20 cm","30 cm","50 cm"],enOptions:["15 cm","20 cm","30 cm","50 cm"],answer:2,why:"परिमाप = 2(10+5) = 30 cm."},
  {hi:"₹1000 पर 10% वार्षिक दर से 2 वर्ष का साधारण ब्याज कितना होगा?",en:"Find simple interest on ₹1000 at 10% per annum for 2 years.",hiOptions:["₹100","₹150","₹200","₹250"],enOptions:["₹100","₹150","₹200","₹250"],answer:2,why:"SI = PRT/100 = 1000×10×2/100 = ₹200."}
]);

addQuestions("Police", "Reasoning", [
  {hi:"श्रृंखला पूरी करें: 2, 4, 6, 8, ?",en:"Complete the series: 2, 4, 6, 8, ?",hiOptions:["9","10","12","14"],enOptions:["9","10","12","14"],answer:1,why:"हर बार 2 जोड़ा जा रहा है। अगली संख्या 10 है।"},
  {hi:"श्रृंखला पूरी करें: 3, 6, 12, 24, ?",en:"Complete the series: 3, 6, 12, 24, ?",hiOptions:["36","42","48","52"],enOptions:["36","42","48","52"],answer:2,why:"हर पद को 2 से गुणा किया गया है।"},
  {hi:"यदि CAT को DBU लिखा जाता है, तो DOG को कैसे लिखेंगे?",en:"If CAT is coded as DBU, how is DOG coded?",hiOptions:["EPH","EOG","FPH","DPH"],enOptions:["EPH","EOG","FPH","DPH"],answer:0,why:"हर अक्षर के बाद वाला अक्षर लिया गया है।"},
  {hi:"विषम चुनें: सेब, आम, केला, आलू",en:"Find the odd one out: Apple, Mango, Banana, Potato.",hiOptions:["सेब","आम","केला","आलू"],enOptions:["Apple","Mango","Banana","Potato"],answer:3,why:"आलू सब्जी है, बाकी फल हैं।"},
  {hi:"राम उत्तर की ओर चलता है और दाएँ मुड़ता है। अब वह किस दिशा में है?",en:"Ram walks north and turns right. Which direction is he facing?",hiOptions:["पश्चिम","पूर्व","दक्षिण","उत्तर"],enOptions:["West","East","South","North"],answer:1,why:"उत्तर की दाईं दिशा पूर्व होती है।"},
  {hi:"यदि आज सोमवार है, तो 10 दिन बाद कौन-सा दिन होगा?",en:"If today is Monday, what day will it be after 10 days?",hiOptions:["बुधवार","गुरुवार","शुक्रवार","शनिवार"],enOptions:["Wednesday","Thursday","Friday","Saturday"],answer:1,why:"10 दिन बाद 3 दिन आगे का दिन होगा, यानी गुरुवार।"},
  {hi:"A, B का भाई है और B, C की बहन है। A का C से क्या संबंध है?",en:"A is B's brother and B is C's sister. How is A related to C?",hiOptions:["भाई","बहन","पिता","माता"],enOptions:["Brother","Sister","Father","Mother"],answer:0,why:"A पुरुष है और C का भाई है।"},
  {hi:"अंग्रेजी वर्णमाला में M का स्थान क्या है?",en:"What is the position of M in the English alphabet?",hiOptions:["11","12","13","14"],enOptions:["11","12","13","14"],answer:2,why:"M अंग्रेजी वर्णमाला का 13वाँ अक्षर है।"},
  {hi:"श्रृंखला पूरी करें: 1, 4, 9, 16, ?",en:"Complete the series: 1, 4, 9, 16, ?",hiOptions:["20","24","25","36"],enOptions:["20","24","25","36"],answer:2,why:"ये 1², 2², 3², 4² हैं। अगला 5² = 25."},
  {hi:"यदि SOUTH को HTUOS लिखा जाए, तो NORTH कैसे लिखा जाएगा?",en:"If SOUTH is written as HTUOS, how will NORTH be written?",hiOptions:["HTRON","NHTRO","HTNOR","HRTON"],enOptions:["HTRON","NHTRO","HTNOR","HRTON"],answer:0,why:"शब्द को उल्टे क्रम में लिखा गया है।"},
  {hi:"विषम संख्या चुनें: 2, 4, 8, 16, 18",en:"Find the odd number: 2, 4, 8, 16, 18.",hiOptions:["2","8","16","18"],enOptions:["2","8","16","18"],answer:3,why:"पहली चार संख्याएँ 2 की घातें हैं।"},
  {hi:"एक पंक्ति में रवि बाएँ से 7वें और दाएँ से 9वें स्थान पर है। कुल कितने व्यक्ति हैं?",en:"Ravi is 7th from the left and 9th from the right. How many people are there?",hiOptions:["14","15","16","17"],enOptions:["14","15","16","17"],answer:1,why:"कुल = 7+9-1 = 15."},
  {hi:"किताब : पढ़ना :: भोजन : ?",en:"Book : Reading :: Food : ?",hiOptions:["लिखना","खाना","चलना","सोना"],enOptions:["Writing","Eating","Walking","Sleeping"],answer:1,why:"किताब पढ़ी जाती है और भोजन खाया जाता है।"},
  {hi:"यदि 5 = 25 और 6 = 36, तो 9 = ?",en:"If 5 = 25 and 6 = 36, then 9 = ?",hiOptions:["18","72","81","90"],enOptions:["18","72","81","90"],answer:2,why:"संख्या का वर्ग लिया गया है। 9² = 81."},
  {hi:"एक घड़ी में 3 बजे घंटे और मिनट की सुई के बीच कोण कितना होता है?",en:"What is the angle between the hour and minute hands at 3 o'clock?",hiOptions:["45°","60°","90°","180°"],enOptions:["45°","60°","90°","180°"],answer:2,why:"3 बजे दोनों सुइयों के बीच समकोण होता है।"},
  {hi:"श्रृंखला पूरी करें: A, C, E, G, ?",en:"Complete the series: A, C, E, G, ?",hiOptions:["H","I","J","K"],enOptions:["H","I","J","K"],answer:1,why:"एक अक्षर छोड़कर अगला अक्षर लिया गया है।"},
  {hi:"यदि सभी गुलाब फूल हैं और कुछ फूल लाल हैं, तो कौन-सा निष्कर्ष निश्चित है?",en:"All roses are flowers and some flowers are red. Which conclusion is definitely true?",hiOptions:["सभी गुलाब लाल हैं","सभी फूल गुलाब हैं","सभी गुलाब फूल हैं","कोई गुलाब फूल नहीं है"],enOptions:["All roses are red","All flowers are roses","All roses are flowers","No rose is a flower"],answer:2,why:"यह कथन में सीधे दिया गया है कि सभी गुलाब फूल हैं।"},
  {hi:"विषम चुनें: सोमवार, मंगलवार, जनवरी, बुधवार",en:"Find the odd one out: Monday, Tuesday, January, Wednesday.",hiOptions:["सोमवार","मंगलवार","जनवरी","बुधवार"],enOptions:["Monday","Tuesday","January","Wednesday"],answer:2,why:"जनवरी महीना है, बाकी सप्ताह के दिन हैं।"},
  {hi:"यदि 12 को 144 लिखा जाता है, तो 15 को क्या लिखेंगे?",en:"If 12 is coded as 144, how will 15 be coded?",hiOptions:["125","200","225","250"],enOptions:["125","200","225","250"],answer:2,why:"संख्या का वर्ग लिया गया है। 15² = 225."},
  {hi:"एक व्यक्ति पूर्व की ओर 5 km जाता है और फिर पश्चिम की ओर 5 km लौटता है। प्रारंभिक स्थान से उसकी दूरी कितनी है?",en:"A person travels 5 km east and then 5 km west. How far is he from the starting point?",hiOptions:["0 km","5 km","10 km","15 km"],enOptions:["0 km","5 km","10 km","15 km"],answer:0,why:"वह अपने प्रारंभिक स्थान पर लौट आया है।"}
]);

addQuestions("Police", "General Science", [
  {hi:"मानव शरीर की सबसे बड़ी ग्रंथि कौन-सी है?",en:"Which is the largest gland in the human body?",hiOptions:["अग्न्याशय","यकृत","थायरॉइड","पिट्यूटरी"],enOptions:["Pancreas","Liver","Thyroid","Pituitary"],answer:1,why:"यकृत मानव शरीर की सबसे बड़ी ग्रंथि है।"},
  {hi:"रक्त का लाल रंग किसके कारण होता है?",en:"What gives blood its red colour?",hiOptions:["प्लाज्मा","हीमोग्लोबिन","प्लेटलेट्स","इंसुलिन"],enOptions:["Plasma","Haemoglobin","Platelets","Insulin"],answer:1,why:"हीमोग्लोबिन में लौह युक्त हीम समूह रक्त को लाल रंग देता है।"},
  {hi:"मानव हृदय में कितने कक्ष होते हैं?",en:"How many chambers are there in the human heart?",hiOptions:["2","3","4","5"],enOptions:["2","3","4","5"],answer:2,why:"मानव हृदय में चार कक्ष होते हैं।"},
  {hi:"विटामिन C की कमी से कौन-सा रोग होता है?",en:"Deficiency of vitamin C causes which disease?",hiOptions:["रिकेट्स","स्कर्वी","बेरी-बेरी","रतौंधी"],enOptions:["Rickets","Scurvy","Beriberi","Night blindness"],answer:1,why:"विटामिन C की कमी से स्कर्वी होता है।"},
  {hi:"विटामिन D की कमी से बच्चों में कौन-सा रोग होता है?",en:"Vitamin D deficiency causes which disease in children?",hiOptions:["स्कर्वी","रिकेट्स","एनीमिया","घेंघा"],enOptions:["Scurvy","Rickets","Anaemia","Goitre"],answer:1,why:"विटामिन D की कमी से बच्चों में रिकेट्स होता है।"},
  {hi:"मानव शरीर में सामान्यतः कितनी हड्डियाँ होती हैं?",en:"How many bones are there in an adult human body?",hiOptions:["206","208","210","212"],enOptions:["206","208","210","212"],answer:0,why:"वयस्क मानव शरीर में सामान्यतः 206 हड्डियाँ होती हैं।"},
  {hi:"प्रकाश संश्लेषण में पौधे कौन-सी गैस लेते हैं?",en:"Which gas do plants take in during photosynthesis?",hiOptions:["ऑक्सीजन","नाइट्रोजन","कार्बन डाइऑक्साइड","हाइड्रोजन"],enOptions:["Oxygen","Nitrogen","Carbon dioxide","Hydrogen"],answer:2,why:"प्रकाश संश्लेषण में पौधे कार्बन डाइऑक्साइड लेते हैं।"},
  {hi:"पानी का रासायनिक सूत्र क्या है?",en:"What is the chemical formula of water?",hiOptions:["CO₂","H₂O","O₂","H₂O₂"],enOptions:["CO₂","H₂O","O₂","H₂O₂"],answer:1,why:"पानी के एक अणु में दो हाइड्रोजन और एक ऑक्सीजन परमाणु होते हैं।"},
  {hi:"शुद्ध जल का pH लगभग कितना होता है?",en:"What is the approximate pH of pure water?",hiOptions:["2","5","7","10"],enOptions:["2","5","7","10"],answer:2,why:"25°C पर शुद्ध जल का pH लगभग 7 होता है।"},
  {hi:"बल की SI इकाई क्या है?",en:"What is the SI unit of force?",hiOptions:["जूल","न्यूटन","वाट","पास्कल"],enOptions:["Joule","Newton","Watt","Pascal"],answer:1,why:"बल की SI इकाई न्यूटन है।"},
  {hi:"विद्युत धारा की SI इकाई क्या है?",en:"What is the SI unit of electric current?",hiOptions:["वोल्ट","ओम","एम्पियर","कूलॉम"],enOptions:["Volt","Ohm","Ampere","Coulomb"],answer:2,why:"विद्युत धारा की SI इकाई एम्पियर है।"},
  {hi:"ध्वनि किस माध्यम में यात्रा नहीं कर सकती?",en:"In which medium can sound not travel?",hiOptions:["ठोस","द्रव","गैस","निर्वात"],enOptions:["Solid","Liquid","Gas","Vacuum"],answer:3,why:"ध्वनि को संचरण के लिए माध्यम चाहिए, इसलिए निर्वात में नहीं चलती।"},
  {hi:"सामान्य वायुदाब पर पानी का क्वथनांक कितना है?",en:"What is the boiling point of water at normal atmospheric pressure?",hiOptions:["0°C","50°C","100°C","150°C"],enOptions:["0°C","50°C","100°C","150°C"],answer:2,why:"सामान्य वायुदाब पर पानी 100°C पर उबलता है।"},
  {hi:"मानव शरीर में रक्त को छानने का मुख्य कार्य कौन करता है?",en:"Which organs mainly filter blood in the human body?",hiOptions:["फेफड़े","गुर्दे","हृदय","आमाशय"],enOptions:["Lungs","Kidneys","Heart","Stomach"],answer:1,why:"गुर्दे रक्त से अपशिष्ट पदार्थ छानकर मूत्र बनाते हैं।"},
  {hi:"इंसुलिन हार्मोन किस अंग से निकलता है?",en:"Insulin is secreted by which organ?",hiOptions:["यकृत","अग्न्याशय","हृदय","फेफड़े"],enOptions:["Liver","Pancreas","Heart","Lungs"],answer:1,why:"अग्न्याशय की बीटा कोशिकाएँ इंसुलिन बनाती हैं।"}
]);

console.log("Police GK:", getQuestionCount("Police", "General Knowledge"));
console.log("Police History:", getQuestionCount("Police", "History"));
console.log("Police Geography:", getQuestionCount("Police", "Geography"));
console.log("Police Mathematics:", getQuestionCount("Police", "Mathematics"));
console.log("Police Reasoning:", getQuestionCount("Police", "Reasoning"));
console.log("Police General Science:", getQuestionCount("Police", "General Science"));

console.log(
  "TOTAL POLICE QUESTIONS:",
  QUESTION_BANK.filter(q => q.exam === "Police").length
);

addQuestions("Banking", "Reasoning", [
{hi:"श्रृंखला पूरी करें: 2, 5, 8, 11, ?",en:"Complete the series: 2, 5, 8, 11, ?",hiOptions:["12","13","14","15"],enOptions:["12","13","14","15"],answer:2,why:"हर बार 3 जोड़ा जा रहा है।"},
{hi:"श्रृंखला पूरी करें: 3, 6, 12, 24, ?",en:"Complete the series: 3, 6, 12, 24, ?",hiOptions:["36","42","48","50"],enOptions:["36","42","48","50"],answer:2,why:"हर संख्या को 2 से गुणा किया गया है।"},
{hi:"यदि CAT को DBU लिखा जाता है, तो DOG कैसे लिखा जाएगा?",en:"If CAT is coded as DBU, how is DOG coded?",hiOptions:["EPH","FPI","EOG","DPH"],enOptions:["EPH","FPI","EOG","DPH"],answer:0,why:"हर अक्षर के बाद वाला अक्षर लिया गया है।"},
{hi:"विषम चुनें: सोमवार, मंगलवार, जनवरी, बुधवार",en:"Find the odd one: Monday, Tuesday, January, Wednesday.",hiOptions:["सोमवार","मंगलवार","जनवरी","बुधवार"],enOptions:["Monday","Tuesday","January","Wednesday"],answer:2,why:"जनवरी महीना है, बाकी सप्ताह के दिन हैं।"},
{hi:"A, B का भाई है और B, C की बहन है। A का C से संबंध?",en:"A is B's brother and B is C's sister. How is A related to C?",hiOptions:["भाई","बहन","पिता","माता"],enOptions:["Brother","Sister","Father","Mother"],answer:0,why:"A, C का भाई है।"},
{hi:"अंग्रेजी वर्णमाला में Z का स्थान क्या है?",en:"What is the position of Z in the English alphabet?",hiOptions:["24","25","26","27"],enOptions:["24","25","26","27"],answer:2,why:"Z अंग्रेजी वर्णमाला का 26वाँ अक्षर है।"},
{hi:"यदि आज सोमवार है, तो 15 दिन बाद कौन-सा दिन होगा?",en:"If today is Monday, what day will it be after 15 days?",hiOptions:["सोमवार","मंगलवार","बुधवार","गुरुवार"],enOptions:["Monday","Tuesday","Wednesday","Thursday"],answer:1,why:"15 को 7 से भाग देने पर शेष 1 है।"},
{hi:"श्रृंखला: 1, 4, 9, 16, ?",en:"Complete the series: 1, 4, 9, 16, ?",hiOptions:["20","25","30","36"],enOptions:["20","25","30","36"],answer:1,why:"ये क्रमशः 1², 2², 3², 4² और 5² हैं।"},
{hi:"यदि SOUTH को HTUOS लिखा जाए, तो NORTH कैसे लिखा जाएगा?",en:"If SOUTH is written as HTUOS, how is NORTH written?",hiOptions:["HTRON","HRTON","NHTRO","HTNOR"],enOptions:["HTRON","HRTON","NHTRO","HTNOR"],answer:0,why:"शब्द को उल्टा लिखा गया है।"},
{hi:"किताब : पढ़ना :: भोजन : ?",en:"Book : Reading :: Food : ?",hiOptions:["सोना","खाना","लिखना","चलना"],enOptions:["Sleeping","Eating","Writing","Walking"],answer:1,why:"किताब पढ़ी जाती है और भोजन खाया जाता है।"},
{hi:"5, 10, 20, 40, ?",en:"Complete the series: 5, 10, 20, 40, ?",hiOptions:["50","60","80","100"],enOptions:["50","60","80","100"],answer:2,why:"हर बार संख्या दोगुनी हो रही है।"},
{hi:"एक पंक्ति में रवि बाएँ से 8वें और दाएँ से 12वें स्थान पर है। कुल कितने व्यक्ति हैं?",en:"Ravi is 8th from the left and 12th from the right. How many people are there?",hiOptions:["18","19","20","21"],enOptions:["18","19","20","21"],answer:1,why:"8 + 12 - 1 = 19."},
{hi:"यदि 4 = 16 और 7 = 49, तो 9 = ?",en:"If 4 = 16 and 7 = 49, then 9 = ?",hiOptions:["18","72","81","90"],enOptions:["18","72","81","90"],answer:2,why:"संख्या का वर्ग लिया गया है।"},
{hi:"घड़ी में 6 बजे दोनों सुइयों के बीच कोण कितना होता है?",en:"What is the angle between clock hands at 6 o'clock?",hiOptions:["90°","120°","180°","360°"],enOptions:["90°","120°","180°","360°"],answer:2,why:"6 बजे दोनों सुइयाँ एक सीधी रेखा बनाती हैं।"},
{hi:"विषम चुनें: 2, 3, 5, 9, 11",en:"Find the odd one: 2, 3, 5, 9, 11.",hiOptions:["2","5","9","11"],enOptions:["2","5","9","11"],answer:2,why:"9 अभाज्य संख्या नहीं है।"},
{hi:"यदि सभी पेन स्टेशनरी हैं और सभी स्टेशनरी उपयोगी हैं, तो सही निष्कर्ष क्या है?",en:"All pens are stationery and all stationery are useful. What follows?",hiOptions:["सभी पेन उपयोगी हैं","सभी उपयोगी पेन हैं","कोई पेन उपयोगी नहीं","कोई निष्कर्ष नहीं"],enOptions:["All pens are useful","All useful things are pens","No pen is useful","No conclusion"],answer:0,why:"पेन स्टेशनरी हैं और स्टेशनरी उपयोगी है।"},
{hi:"श्रृंखला: B, D, F, H, ?",en:"Complete the series: B, D, F, H, ?",hiOptions:["I","J","K","L"],enOptions:["I","J","K","L"],answer:1,why:"एक अक्षर छोड़कर अगला अक्षर लिया गया है।"},
{hi:"राम उत्तर की ओर चलता है और बाएँ मुड़ता है। अब वह किस दिशा में है?",en:"Ram walks north and turns left. Which direction is he facing?",hiOptions:["पूर्व","पश्चिम","दक्षिण","उत्तर"],enOptions:["East","West","South","North"],answer:1,why:"उत्तर की बाईं दिशा पश्चिम है।"},
{hi:"यदि 12 का संबंध 144 से है, तो 15 का संबंध किससे होगा?",en:"If 12 is related to 144, then 15 is related to:",hiOptions:["125","200","225","250"],enOptions:["125","200","225","250"],answer:2,why:"12² = 144 और 15² = 225."},
{hi:"विषम चुनें: त्रिभुज, वर्ग, वृत्त, मेज",en:"Find the odd one: Triangle, Square, Circle, Table.",hiOptions:["त्रिभुज","वर्ग","वृत्त","मेज"],enOptions:["Triangle","Square","Circle","Table"],answer:3,why:"मेज एक वस्तु है, बाकी ज्यामितीय आकृतियाँ हैं।"}
]);

addQuestions("Banking", "Quantitative Aptitude", [
{hi:"400 का 25% कितना है?",en:"What is 25% of 400?",hiOptions:["50","75","100","125"],enOptions:["50","75","100","125"],answer:2,why:"400 × 25/100 = 100."},
{hi:"800 का 15% कितना है?",en:"What is 15% of 800?",hiOptions:["100","110","120","140"],enOptions:["100","110","120","140"],answer:2,why:"800 × 15/100 = 120."},
{hi:"12 और 18 का HCF कितना है?",en:"Find the HCF of 12 and 18.",hiOptions:["3","6","9","12"],enOptions:["3","6","9","12"],answer:1,why:"HCF = 6."},
{hi:"8 और 12 का LCM कितना है?",en:"Find the LCM of 8 and 12.",hiOptions:["16","20","24","36"],enOptions:["16","20","24","36"],answer:2,why:"LCM = 24."},
{hi:"5 संख्याओं का औसत 20 है। योग कितना है?",en:"The average of 5 numbers is 20. Find their sum.",hiOptions:["80","90","100","120"],enOptions:["80","90","100","120"],answer:2,why:"योग = 20 × 5 = 100."},
{hi:"₹1000 पर 10% वार्षिक दर से 2 वर्ष का साधारण ब्याज कितना होगा?",en:"Find simple interest on ₹1000 at 10% for 2 years.",hiOptions:["100","150","200","250"],enOptions:["100","150","200","250"],answer:2,why:"SI = PRT/100 = 200."},
{hi:"एक वस्तु ₹500 में खरीदी और ₹600 में बेची। लाभ प्रतिशत कितना है?",en:"An item is bought for ₹500 and sold for ₹600. Find profit percentage.",hiOptions:["10%","15%","20%","25%"],enOptions:["10%","15%","20%","25%"],answer:2,why:"लाभ 100 रुपये है। 100/500 × 100 = 20%."},
{hi:"60 km/h की गति से 3 घंटे में कितनी दूरी होगी?",en:"Find distance travelled at 60 km/h in 3 hours.",hiOptions:["120 km","150 km","180 km","200 km"],enOptions:["120 km","150 km","180 km","200 km"],answer:2,why:"दूरी = गति × समय = 180 km."},
{hi:"एक काम 10 दिन में होता है। एक दिन का काम कितना है?",en:"A job is completed in 10 days. What is one day's work?",hiOptions:["1/5","1/10","1/15","1/20"],enOptions:["1/5","1/10","1/15","1/20"],answer:1,why:"एक दिन का काम 1/10 है।"},
{hi:"3:5 के अनुपात में 40 बाँटने पर पहला भाग कितना होगा?",en:"Divide 40 in the ratio 3:5. Find the first part.",hiOptions:["10","15","20","25"],enOptions:["10","15","20","25"],answer:1,why:"40 × 3/8 = 15."},
{hi:"यदि x + 5 = 12, तो x कितना है?",en:"If x + 5 = 12, find x.",hiOptions:["5","6","7","8"],enOptions:["5","6","7","8"],answer:2,why:"x = 12 - 5 = 7."},
{hi:"√225 का मान क्या है?",en:"Find √225.",hiOptions:["12","13","14","15"],enOptions:["12","13","14","15"],answer:3,why:"15 × 15 = 225."},
{hi:"एक वर्ग की भुजा 8 cm है। क्षेत्रफल कितना है?",en:"A square has side 8 cm. Find its area.",hiOptions:["32","48","64","72"],enOptions:["32","48","64","72"],answer:2,why:"क्षेत्रफल = 8 × 8 = 64 cm²."},
{hi:"एक आयत की लंबाई 12 cm और चौड़ाई 5 cm है। परिमाप कितना है?",en:"A rectangle has length 12 cm and width 5 cm. Find its perimeter.",hiOptions:["17","24","34","60"],enOptions:["17","24","34","60"],answer:2,why:"2 × (12 + 5) = 34 cm."},
{hi:"₹2000 पर 5% वार्षिक दर से 3 वर्ष का साधारण ब्याज कितना होगा?",en:"Find simple interest on ₹2000 at 5% for 3 years.",hiOptions:["200","250","300","350"],enOptions:["200","250","300","350"],answer:2,why:"SI = 2000 × 5 × 3 / 100 = ₹300."},
{hi:"एक संख्या 20% बढ़कर 120 हो जाती है। मूल संख्या क्या थी?",en:"A number increases by 20% to become 120. Find the original number.",hiOptions:["90","100","110","115"],enOptions:["90","100","110","115"],answer:1,why:"मूल संख्या = 120/1.2 = 100."},
{hi:"दो संख्याओं का अनुपात 2:3 है और योग 50 है। बड़ी संख्या क्या है?",en:"Two numbers are in the ratio 2:3 and their sum is 50. Find the larger number.",hiOptions:["20","25","30","35"],enOptions:["20","25","30","35"],answer:2,why:"50 × 3/5 = 30."},
{hi:"एक ट्रेन 60 km/h की गति से 30 मिनट चलती है। दूरी कितनी होगी?",en:"A train travels at 60 km/h for 30 minutes. Find the distance.",hiOptions:["15 km","20 km","30 km","60 km"],enOptions:["15 km","20 km","30 km","60 km"],answer:2,why:"30 मिनट = 0.5 घंटा। दूरी = 60 × 0.5 = 30 km."},
{hi:"यदि 10 मजदूर काम 6 दिन में करते हैं, तो समान गति से 5 मजदूर कितने दिन लेंगे?",en:"10 workers finish a job in 6 days. How many days will 5 workers take?",hiOptions:["3","6","9","12"],enOptions:["3","6","9","12"],answer:3,why:"मजदूर आधे होने पर समय दोगुना होगा: 12 दिन।"},
{hi:"किसी संख्या का 3/4 भाग 60 है। संख्या क्या है?",en:"Three-fourths of a number is 60. Find the number.",hiOptions:["70","75","80","90"],enOptions:["70","75","80","90"],answer:2,why:"संख्या = 60 × 4/3 = 80."}
]);

addQuestions("Banking", "English", [
{hi:"Choose the synonym of 'Happy'.",en:"Choose the synonym of 'Happy'.",hiOptions:["Sad","Joyful","Angry","Weak"],enOptions:["Sad","Joyful","Angry","Weak"],answer:1,why:"Joyful का अर्थ प्रसन्न होता है।"},
{hi:"Choose the antonym of 'Ancient'.",en:"Choose the antonym of 'Ancient'.",hiOptions:["Old","Modern","Historic","Past"],enOptions:["Old","Modern","Historic","Past"],answer:1,why:"Ancient का विलोम Modern है।"},
{hi:"Fill in the blank: She ___ to school every day.",en:"Fill in the blank: She ___ to school every day.",hiOptions:["go","goes","going","gone"],enOptions:["go","goes","going","gone"],answer:1,why:"She के साथ simple present में goes आता है।"},
{hi:"Choose the correct spelling.",en:"Choose the correct spelling.",hiOptions:["Recieve","Receive","Receeve","Receve"],enOptions:["Recieve","Receive","Receeve","Receve"],answer:1,why:"सही spelling Receive है।"},
{hi:"Choose the plural of 'Child'.",en:"Choose the plural of 'Child'.",hiOptions:["Childs","Childes","Children","Childrens"],enOptions:["Childs","Childes","Children","Childrens"],answer:2,why:"Child का plural Children है।"},
{hi:"Fill in the blank: He is ___ honest man.",en:"Fill in the blank: He is ___ honest man.",hiOptions:["a","an","the","no article"],enOptions:["a","an","the","no article"],answer:1,why:"Honest में h silent है, इसलिए an आता है।"},
{hi:"Choose the antonym of 'Expand'.",en:"Choose the antonym of 'Expand'.",hiOptions:["Increase","Extend","Contract","Enlarge"],enOptions:["Increase","Extend","Contract","Enlarge"],answer:2,why:"Expand का विलोम Contract है।"},
{hi:"Choose the synonym of 'Rapid'.",en:"Choose the synonym of 'Rapid'.",hiOptions:["Slow","Fast","Weak","Late"],enOptions:["Slow","Fast","Weak","Late"],answer:1,why:"Rapid का अर्थ तेज होता है।"},
{hi:"Fill in the blank: They ___ playing cricket.",en:"Fill in the blank: They ___ playing cricket.",hiOptions:["is","am","are","was"],enOptions:["is","am","are","was"],answer:2,why:"They के साथ are का प्रयोग होता है।"},
{hi:"Choose the correct past tense of 'Go'.",en:"Choose the correct past tense of 'Go'.",hiOptions:["Goed","Gone","Went","Going"],enOptions:["Goed","Gone","Went","Going"],answer:2,why:"Go का past tense Went है।"},
{hi:"Choose the correct preposition: He is good ___ mathematics.",en:"Choose the correct preposition: He is good ___ mathematics.",hiOptions:["in","at","on","for"],enOptions:["in","at","on","for"],answer:1,why:"Good at का प्रयोग किया जाता है।"},
{hi:"Choose the antonym of 'Victory'.",en:"Choose the antonym of 'Victory'.",hiOptions:["Success","Win","Defeat","Achievement"],enOptions:["Success","Win","Defeat","Achievement"],answer:2,why:"Victory का विलोम Defeat है।"},
{hi:"Choose the synonym of 'Begin'.",en:"Choose the synonym of 'Begin'.",hiOptions:["End","Start","Stop","Close"],enOptions:["End","Start","Stop","Close"],answer:1,why:"Begin का अर्थ Start है।"},
{hi:"Fill in the blank: I have lived here ___ 2020.",en:"Fill in the blank: I have lived here ___ 2020.",hiOptions:["for","since","from","by"],enOptions:["for","since","from","by"],answer:1,why:"किसी निश्चित समय के लिए Since प्रयोग होता है।"},
{hi:"Identify the noun in: 'The boy runs fast.'",en:"Identify the noun in: 'The boy runs fast.'",hiOptions:["The","Boy","Runs","Fast"],enOptions:["The","Boy","Runs","Fast"],answer:1,why:"Boy एक व्यक्ति का नाम/संज्ञा है।"},
{hi:"Choose the correct passive voice: Ram writes a letter.",en:"Choose the correct passive voice: Ram writes a letter.",hiOptions:["A letter is written by Ram.","A letter was written by Ram.","Ram is written a letter.","A letter has written Ram."],enOptions:["A letter is written by Ram.","A letter was written by Ram.","Ram is written a letter.","A letter has written Ram."],answer:0,why:"Simple present passive: is/am/are + V3."},
{hi:"Choose the correct sentence.",en:"Choose the correct sentence.",hiOptions:["He do not know.","He does not knows.","He does not know.","He don't knows."],enOptions:["He do not know.","He does not knows.","He does not know.","He don't knows."],answer:2,why:"Does के बाद verb की first form आती है।"},
{hi:"Choose the antonym of 'Generous'.",en:"Choose the antonym of 'Generous'.",hiOptions:["Kind","Helpful","Stingy","Noble"],enOptions:["Kind","Helpful","Stingy","Noble"],answer:2,why:"Generous का विलोम Stingy है।"},
{hi:"Choose the synonym of 'Accurate'.",en:"Choose the synonym of 'Accurate'.",hiOptions:["Wrong","Correct","False","Unclear"],enOptions:["Wrong","Correct","False","Unclear"],answer:1,why:"Accurate का अर्थ सही या सटीक है।"},
{hi:"Fill in the blank: Neither Ram nor Shyam ___ present.",en:"Fill in the blank: Neither Ram nor Shyam ___ present.",hiOptions:["are","were","is","have"],enOptions:["are","were","is","have"],answer:2,why:"Neither...nor में निकटतम subject Shyam singular है, इसलिए is आएगा।"}
]);

addQuestions("Banking", "Banking Awareness", [
{hi:"RBI की स्थापना किस वर्ष हुई?",en:"In which year was RBI established?",hiOptions:["1930","1935","1947","1950"],enOptions:["1930","1935","1947","1950"],answer:1,why:"RBI की स्थापना 1 अप्रैल 1935 को हुई।"},
{hi:"RBI का मुख्यालय कहाँ है?",en:"Where is the headquarters of RBI?",hiOptions:["नई दिल्ली","मुंबई","कोलकाता","चेन्नई"],enOptions:["New Delhi","Mumbai","Kolkata","Chennai"],answer:1,why:"RBI का मुख्यालय मुंबई में है।"},
{hi:"भारत में अधिकांश बैंक नोट कौन जारी करता है?",en:"Who issues most banknotes in India?",hiOptions:["SBI","RBI","SEBI","NABARD"],enOptions:["SBI","RBI","SEBI","NABARD"],answer:1,why:"एक रुपये के नोट को छोड़कर अधिकांश बैंक नोट RBI जारी करता है।"},
{hi:"भारत में एक रुपये का नोट कौन जारी करता है?",en:"Who issues the one-rupee note in India?",hiOptions:["RBI","वित्त मंत्रालय","SBI","SEBI"],enOptions:["RBI","Ministry of Finance","SBI","SEBI"],answer:1,why:"एक रुपये का नोट भारत सरकार के वित्त मंत्रालय द्वारा जारी किया जाता है।"},
{hi:"SBI की स्थापना किस वर्ष हुई?",en:"In which year was SBI established in its present form?",hiOptions:["1935","1947","1955","1969"],enOptions:["1935","1947","1955","1969"],answer:2,why:"State Bank of India का गठन 1955 में हुआ।"},
{hi:"भारत में बैंकों का राष्ट्रीयकरण पहली बार बड़े स्तर पर कब हुआ?",en:"When did the first major nationalisation of banks take place in India?",hiOptions:["1955","1969","1980","1991"],enOptions:["1955","1969","1980","1991"],answer:1,why:"14 प्रमुख बैंकों का राष्ट्रीयकरण 1969 में हुआ।"},
{hi:"NEFT का पूरा नाम क्या है?",en:"What is the full form of NEFT?",hiOptions:["National Electronic Funds Transfer","National Easy Finance Transfer","New Electronic Fund Technology","National Exchange Fund Transfer"],enOptions:["National Electronic Funds Transfer","National Easy Finance Transfer","New Electronic Fund Technology","National Exchange Fund Transfer"],answer:0,why:"NEFT का पूरा नाम National Electronic Funds Transfer है।"},
{hi:"RTGS का पूरा नाम क्या है?",en:"What is the full form of RTGS?",hiOptions:["Real Time Gross Settlement","Rapid Transfer General System","Real Transfer Government Service","Reserve Time Gross System"],enOptions:["Real Time Gross Settlement","Rapid Transfer General System","Real Transfer Government Service","Reserve Time Gross System"],answer:0,why:"RTGS का पूरा नाम Real Time Gross Settlement है।"},
{hi:"UPI का पूरा नाम क्या है?",en:"What is the full form of UPI?",hiOptions:["Unified Payments Interface","Universal Payment India","United Payment Internet","Unique Payment Interface"],enOptions:["Unified Payments Interface","Universal Payment India","United Payment Internet","Unique Payment Interface"],answer:0,why:"UPI का पूरा नाम Unified Payments Interface है।"},
{hi:"भारत में UPI किस संस्था ने विकसित किया?",en:"Which organisation developed UPI in India?",hiOptions:["RBI","NPCI","SBI","SEBI"],enOptions:["RBI","NPCI","SBI","SEBI"],answer:1,why:"UPI को NPCI ने विकसित किया।"},
{hi:"ATM का पूरा नाम क्या है?",en:"What is the full form of ATM?",hiOptions:["Automated Teller Machine","Automatic Transfer Money","Any Time Money","Advanced Teller Method"],enOptions:["Automated Teller Machine","Automatic Transfer Money","Any Time Money","Advanced Teller Method"],answer:0,why:"ATM का पूरा नाम Automated Teller Machine है।"},
{hi:"KYC का पूरा नाम क्या है?",en:"What is the full form of KYC?",hiOptions:["Know Your Customer","Keep Your Cash","Know Your Credit","Keep Your Customer"],enOptions:["Know Your Customer","Keep Your Cash","Know Your Credit","Keep Your Customer"],answer:0,why:"KYC का अर्थ Know Your Customer है।"},
{hi:"बैंकों में CRR का पूरा नाम क्या है?",en:"What is the full form of CRR in banking?",hiOptions:["Cash Reserve Ratio","Credit Reserve Rate","Cash Return Ratio","Customer Reserve Ratio"],enOptions:["Cash Reserve Ratio","Credit Reserve Rate","Cash Return Ratio","Customer Reserve Ratio"],answer:0,why:"CRR का पूरा नाम Cash Reserve Ratio है।"},
{hi:"बैंकिंग में SLR का पूरा नाम क्या है?",en:"What is the full form of SLR in banking?",hiOptions:["Statutory Liquidity Ratio","Special Lending Rate","State Liquidity Reserve","Standard Loan Ratio"],enOptions:["Statutory Liquidity Ratio","Special Lending Rate","State Liquidity Reserve","Standard Loan Ratio"],answer:0,why:"SLR का पूरा नाम Statutory Liquidity Ratio है।"},
{hi:"NABARD मुख्य रूप से किस क्षेत्र से संबंधित है?",en:"NABARD is primarily associated with which sector?",hiOptions:["शेयर बाजार","कृषि और ग्रामीण विकास","बीमा","विदेश व्यापार"],enOptions:["Stock market","Agriculture and rural development","Insurance","Foreign trade"],answer:1,why:"NABARD कृषि और ग्रामीण विकास के लिए प्रमुख वित्तीय संस्था है।"},
{hi:"भारत में बैंक जमा पर बीमा की अधिकतम सीमा सामान्यतः कितनी है?",en:"What is the maximum deposit insurance cover in India per depositor per bank?",hiOptions:["₹1 लाख","₹2 लाख","₹5 लाख","₹10 लाख"],enOptions:["₹1 lakh","₹2 lakh","₹5 lakh","₹10 lakh"],answer:2,why:"DICGC बीमा सीमा प्रति जमाकर्ता प्रति बैंक ₹5 लाख है।"},
{hi:"बैंक में बचत खाता किसके लिए उपयोगी है?",en:"A savings account is primarily used for:",hiOptions:["बचत और दैनिक लेन-देन","केवल शेयर खरीदने","केवल कर भुगतान","केवल विदेशी व्यापार"],enOptions:["Savings and everyday transactions","Only buying shares","Only paying taxes","Only foreign trade"],answer:0,why:"बचत खाता पैसे सुरक्षित रखने और लेन-देन के लिए उपयोगी है।"},
{hi:"भारत में मौद्रिक नीति कौन निर्धारित करता है?",en:"Who determines monetary policy in India?",hiOptions:["SEBI","RBI की मौद्रिक नीति समिति","SBI","वित्त आयोग"],enOptions:["SEBI","RBI's Monetary Policy Committee","SBI","Finance Commission"],answer:1,why:"RBI की मौद्रिक नीति समिति नीतिगत ब्याज दर तय करती है।"},
{hi:"बैंक द्वारा दिए गए ऋण पर लिया जाने वाला अतिरिक्त पैसा क्या कहलाता है?",en:"What is the additional amount charged on a loan called?",hiOptions:["लाभांश","ब्याज","पूँजी","कर"],enOptions:["Dividend","Interest","Capital","Tax"],answer:1,why:"ऋण पर लिया जाने वाला अतिरिक्त पैसा ब्याज कहलाता है।"},
{hi:"भारत में वित्तीय समावेशन का उद्देश्य क्या है?",en:"What is the objective of financial inclusion in India?",hiOptions:["सभी को वित्तीय सेवाओं तक पहुँच देना","केवल बड़े उद्योगों को ऋण देना","केवल नकद लेन-देन बढ़ाना","बैंक बंद करना"],enOptions:["Provide access to financial services to all","Lend only to large industries","Increase only cash transactions","Close banks"],answer:0,why:"वित्तीय समावेशन का लक्ष्य सभी वर्गों तक उपयोगी वित्तीय सेवाएँ पहुँचाना है।"}
]);

addQuestions("Banking", "Computer Knowledge", [
{hi:"कंप्यूटर का मस्तिष्क किसे कहा जाता है?",en:"Which part is called the brain of a computer?",hiOptions:["RAM","CPU","Monitor","Keyboard"],enOptions:["RAM","CPU","Monitor","Keyboard"],answer:1,why:"CPU निर्देशों को प्रोसेस करता है।"},
{hi:"CPU का पूरा नाम क्या है?",en:"What is the full form of CPU?",hiOptions:["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing User"],enOptions:["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing User"],answer:0,why:"CPU का पूरा नाम Central Processing Unit है।"},
{hi:"RAM किस प्रकार की मेमोरी है?",en:"What type of memory is RAM?",hiOptions:["स्थायी","अस्थायी","केवल पढ़ने योग्य","ऑप्टिकल"],enOptions:["Permanent","Volatile","Read-only","Optical"],answer:1,why:"RAM में बिजली बंद होने पर डेटा सामान्यतः मिट जाता है।"},
{hi:"ROM का पूरा नाम क्या है?",en:"What is the full form of ROM?",hiOptions:["Read Only Memory","Random Only Memory","Read Open Memory","Run Only Machine"],enOptions:["Read Only Memory","Random Only Memory","Read Open Memory","Run Only Machine"],answer:0,why:"ROM का पूरा नाम Read Only Memory है।"},
{hi:"कंप्यूटर में डेटा की सबसे छोटी इकाई क्या है?",en:"What is the smallest unit of data in a computer?",hiOptions:["Byte","Bit","KB","MB"],enOptions:["Byte","Bit","KB","MB"],answer:1,why:"Bit सबसे छोटी डेटा इकाई है।"},
{hi:"1 Byte में कितने Bits होते हैं?",en:"How many bits are there in one byte?",hiOptions:["4","8","16","32"],enOptions:["4","8","16","32"],answer:1,why:"1 Byte = 8 Bits."},
{hi:"WWW का पूरा नाम क्या है?",en:"What is the full form of WWW?",hiOptions:["World Wide Web","World Web Window","Wide World Website","Web World Wide"],enOptions:["World Wide Web","World Web Window","Wide World Website","Web World Wide"],answer:0,why:"WWW का अर्थ World Wide Web है।"},
{hi:"ई-मेल का पूरा नाम क्या है?",en:"What is the full form of E-mail?",hiOptions:["Electronic Mail","Easy Mail","Express Mail","External Mail"],enOptions:["Electronic Mail","Easy Mail","Express Mail","External Mail"],answer:0,why:"E-mail का पूरा नाम Electronic Mail है।"},
{hi:"कंप्यूटर में Copy करने की शॉर्टकट कुंजी क्या है?",en:"What is the keyboard shortcut for Copy?",hiOptions:["Ctrl + X","Ctrl + C","Ctrl + V","Ctrl + Z"],enOptions:["Ctrl + X","Ctrl + C","Ctrl + V","Ctrl + Z"],answer:1,why:"Ctrl + C से कॉपी किया जाता है।"},
{hi:"कंप्यूटर में Paste की शॉर्टकट कुंजी क्या है?",en:"What is the keyboard shortcut for Paste?",hiOptions:["Ctrl + A","Ctrl + P","Ctrl + V","Ctrl + S"],enOptions:["Ctrl + A","Ctrl + P","Ctrl + V","Ctrl + S"],answer:2,why:"Ctrl + V से पेस्ट किया जाता है।"},
{hi:"कंप्यूटर में Save की शॉर्टकट कुंजी क्या है?",en:"What is the keyboard shortcut for Save?",hiOptions:["Ctrl + S","Ctrl + D","Ctrl + E","Ctrl + F"],enOptions:["Ctrl + S","Ctrl + D","Ctrl + E","Ctrl + F"],answer:0,why:"Ctrl + S से फाइल सेव होती है।"},
{hi:"इनमें से कौन-सा Operating System है?",en:"Which of the following is an operating system?",hiOptions:["MS Word","Windows","Google Chrome","Excel"],enOptions:["MS Word","Windows","Google Chrome","Excel"],answer:1,why:"Windows एक ऑपरेटिंग सिस्टम है।"},
{hi:"इनमें से कौन-सा वेब ब्राउज़र है?",en:"Which of the following is a web browser?",hiOptions:["Google Chrome","MS Excel","Windows","Paint"],enOptions:["Google Chrome","MS Excel","Windows","Paint"],answer:0,why:"Google Chrome एक वेब ब्राउज़र है।"},
{hi:"कंप्यूटर वायरस क्या है?",en:"What is a computer virus?",hiOptions:["हार्डवेयर","हानिकारक प्रोग्राम","इनपुट डिवाइस","ऑपरेटिंग सिस्टम"],enOptions:["Hardware","Malicious program","Input device","Operating system"],answer:1,why:"कंप्यूटर वायरस नुकसान पहुँचाने वाला प्रोग्राम है।"},
{hi:"फिशिंग का उद्देश्य सामान्यतः क्या होता है?",en:"What is the usual purpose of phishing?",hiOptions:["गति बढ़ाना","गोपनीय जानकारी चुराना","प्रिंट करना","फाइल सेव करना"],enOptions:["Increase speed","Steal sensitive information","Print","Save files"],answer:1,why:"फिशिंग में धोखे से पासवर्ड या बैंकिंग जानकारी हासिल की जाती है।"},
{hi:"इनमें से कौन-सा Input Device है?",en:"Which of these is an input device?",hiOptions:["Monitor","Printer","Keyboard","Speaker"],enOptions:["Monitor","Printer","Keyboard","Speaker"],answer:2,why:"Keyboard से कंप्यूटर में डेटा दिया जाता है।"},
{hi:"इनमें से कौन-सा Output Device है?",en:"Which of these is an output device?",hiOptions:["Mouse","Keyboard","Scanner","Monitor"],enOptions:["Mouse","Keyboard","Scanner","Monitor"],answer:3,why:"Monitor परिणाम दिखाता है।"},
{hi:"MS Excel का उपयोग मुख्यतः किसलिए किया जाता है?",en:"MS Excel is mainly used for:",hiOptions:["स्प्रेडशीट और गणना","वीडियो एडिटिंग","वेब ब्राउजिंग","ऑपरेटिंग सिस्टम"],enOptions:["Spreadsheets and calculations","Video editing","Web browsing","Operating system"],answer:0,why:"Excel में डेटा, तालिकाएँ और गणनाएँ की जाती हैं।"},
{hi:"PDF का पूरा नाम क्या है?",en:"What is the full form of PDF?",hiOptions:["Portable Document Format","Personal Data File","Printed Document Form","Public Digital File"],enOptions:["Portable Document Format","Personal Data File","Printed Document Form","Public Digital File"],answer:0,why:"PDF का पूरा नाम Portable Document Format है।"},
{hi:"इंटरनेट पर सुरक्षित पासवर्ड कैसा होना चाहिए?",en:"What should a secure password be like?",hiOptions:["केवल नाम","123456","लंबा और अक्षर-अंक-चिह्नों का मिश्रण","जन्मतिथि"],enOptions:["Only a name","123456","Long and a mix of letters, numbers and symbols","Date of birth"],answer:2,why:"लंबा और अनोखा पासवर्ड अकाउंट की सुरक्षा बेहतर करता है।"}
]);

console.log("Banking Reasoning:", getQuestionCount("Banking", "Reasoning"));
console.log("Banking Maths:", getQuestionCount("Banking", "Quantitative Aptitude"));
console.log("Banking English:", getQuestionCount("Banking", "English"));
console.log("Banking Awareness:", getQuestionCount("Banking", "Banking Awareness"));
console.log("Banking Computer:", getQuestionCount("Banking", "Computer Knowledge"));
console.log("TOTAL BANKING QUESTIONS:", QUESTION_BANK.filter(q => q.exam === "Banking").length);

addQuestions("UPSC", "History", [
{hi:"सिंधु घाटी सभ्यता का प्रसिद्ध बंदरगाह कौन-सा था?",en:"Which was a famous port of the Indus Valley Civilization?",hiOptions:["हड़प्पा","लोथल","कालीबंगा","रोपड़"],enOptions:["Harappa","Lothal","Kalibangan","Ropar"],answer:1,why:"लोथल गुजरात में स्थित एक प्रमुख हड़प्पाई बंदरगाह था।"},
{hi:"सबसे प्राचीन वेद कौन-सा है?",en:"Which is the oldest Veda?",hiOptions:["सामवेद","यजुर्वेद","ऋग्वेद","अथर्ववेद"],enOptions:["Samaveda","Yajurveda","Rigveda","Atharvaveda"],answer:2,why:"ऋग्वेद सबसे प्राचीन वेद माना जाता है।"},
{hi:"गौतम बुद्ध को ज्ञान की प्राप्ति कहाँ हुई थी?",en:"Where did Gautama Buddha attain enlightenment?",hiOptions:["लुंबिनी","बोधगया","सारनाथ","कुशीनगर"],enOptions:["Lumbini","Bodh Gaya","Sarnath","Kushinagar"],answer:1,why:"बुद्ध को बोधगया में बोधिवृक्ष के नीचे ज्ञान प्राप्त हुआ।"},
{hi:"जैन धर्म के 24वें तीर्थंकर कौन थे?",en:"Who was the 24th Tirthankara of Jainism?",hiOptions:["ऋषभदेव","पार्श्वनाथ","महावीर","नेमिनाथ"],enOptions:["Rishabhanatha","Parshvanatha","Mahavira","Neminatha"],answer:2,why:"महावीर जैन धर्म के 24वें तीर्थंकर थे।"},
{hi:"मौर्य साम्राज्य की स्थापना किसने की?",en:"Who founded the Maurya Empire?",hiOptions:["अशोक","चंद्रगुप्त मौर्य","बिंदुसार","कनिष्क"],enOptions:["Ashoka","Chandragupta Maurya","Bindusara","Kanishka"],answer:1,why:"चंद्रगुप्त मौर्य ने चाणक्य की सहायता से मौर्य साम्राज्य स्थापित किया।"},
{hi:"अशोक के अधिकांश अभिलेख किस भाषा में हैं?",en:"Most of Ashoka's inscriptions were written in which language?",hiOptions:["संस्कृत","प्राकृत","पाली","तमिल"],enOptions:["Sanskrit","Prakrit","Pali","Tamil"],answer:1,why:"अशोक के अधिकांश अभिलेख प्राकृत भाषा में हैं।"},
{hi:"गुप्त काल को सामान्यतः किस नाम से जाना जाता है?",en:"The Gupta period is commonly known as which age?",hiOptions:["अंधकार युग","स्वर्ण युग","लौह युग","वैदिक युग"],enOptions:["Dark Age","Golden Age","Iron Age","Vedic Age"],answer:1,why:"कला, साहित्य और विज्ञान की उन्नति के कारण इसे स्वर्ण युग कहा जाता है।"},
{hi:"नालंदा विश्वविद्यालय की स्थापना परंपरागत रूप से किस गुप्त शासक से जोड़ी जाती है?",en:"Nalanda University is traditionally associated with which Gupta ruler's foundation?",hiOptions:["समुद्रगुप्त","कुमारगुप्त प्रथम","स्कंदगुप्त","चंद्रगुप्त द्वितीय"],enOptions:["Samudragupta","Kumaragupta I","Skandagupta","Chandragupta II"],answer:1,why:"नालंदा की स्थापना सामान्यतः कुमारगुप्त प्रथम से जोड़ी जाती है।"},
{hi:"दिल्ली सल्तनत का पहला शासक कौन था?",en:"Who was the first ruler of the Delhi Sultanate?",hiOptions:["इल्तुतमिश","कुतुबुद्दीन ऐबक","बलबन","अलाउद्दीन खिलजी"],enOptions:["Iltutmish","Qutb-ud-din Aibak","Balban","Alauddin Khalji"],answer:1,why:"कुतुबुद्दीन ऐबक ने गुलाम वंश की स्थापना की।"},
{hi:"बाजार नियंत्रण नीति किस सुल्तान से संबंधित है?",en:"Market control policy is associated with which Sultan?",hiOptions:["बलबन","अलाउद्दीन खिलजी","फिरोज शाह तुगलक","इब्राहिम लोदी"],enOptions:["Balban","Alauddin Khalji","Firoz Shah Tughlaq","Ibrahim Lodi"],answer:1,why:"अलाउद्दीन खिलजी ने कीमतों और बाजार पर नियंत्रण की नीति अपनाई।"},
{hi:"मुगल साम्राज्य की स्थापना किस युद्ध के बाद हुई?",en:"The Mughal Empire was established after which battle?",hiOptions:["पानीपत का प्रथम युद्ध","प्लासी का युद्ध","बक्सर का युद्ध","खानवा का युद्ध"],enOptions:["First Battle of Panipat","Battle of Plassey","Battle of Buxar","Battle of Khanwa"],answer:0,why:"1526 में बाबर ने इब्राहिम लोदी को हराया।"},
{hi:"दीन-ए-इलाही किसने शुरू किया?",en:"Who introduced Din-i Ilahi?",hiOptions:["बाबर","अकबर","जहाँगीर","शाहजहाँ"],enOptions:["Babur","Akbar","Jahangir","Shah Jahan"],answer:1,why:"अकबर ने 1582 में दीन-ए-इलाही की शुरुआत की।"},
{hi:"स्थायी बंदोबस्त किसने लागू किया?",en:"Who introduced the Permanent Settlement?",hiOptions:["लॉर्ड डलहौजी","लॉर्ड कॉर्नवालिस","लॉर्ड कर्जन","लॉर्ड वेलेजली"],enOptions:["Lord Dalhousie","Lord Cornwallis","Lord Curzon","Lord Wellesley"],answer:1,why:"1793 में लॉर्ड कॉर्नवालिस ने स्थायी बंदोबस्त लागू किया।"},
{hi:"1857 का विद्रोह सबसे पहले कहाँ शुरू हुआ?",en:"Where did the Revolt of 1857 begin?",hiOptions:["दिल्ली","मेरठ","कानपुर","झाँसी"],enOptions:["Delhi","Meerut","Kanpur","Jhansi"],answer:1,why:"10 मई 1857 को मेरठ में सैनिक विद्रोह शुरू हुआ।"},
{hi:"भारतीय राष्ट्रीय कांग्रेस की स्थापना कब हुई?",en:"When was the Indian National Congress founded?",hiOptions:["1885","1905","1919","1920"],enOptions:["1885","1905","1919","1920"],answer:0,why:"कांग्रेस की स्थापना 1885 में हुई थी।"},
{hi:"बंगाल विभाजन किस वर्ष हुआ?",en:"In which year was Bengal partitioned?",hiOptions:["1905","1909","1911","1919"],enOptions:["1905","1909","1911","1919"],answer:0,why:"लॉर्ड कर्जन ने 1905 में बंगाल का विभाजन किया।"},
{hi:"जलियाँवाला बाग हत्याकांड कब हुआ?",en:"When did the Jallianwala Bagh massacre occur?",hiOptions:["1917","1919","1920","1922"],enOptions:["1917","1919","1920","1922"],answer:1,why:"13 अप्रैल 1919 को अमृतसर में यह घटना हुई।"},
{hi:"दांडी मार्च किस आंदोलन से संबंधित था?",en:"The Dandi March was associated with which movement?",hiOptions:["असहयोग आंदोलन","सविनय अवज्ञा आंदोलन","भारत छोड़ो आंदोलन","खिलाफत आंदोलन"],enOptions:["Non-Cooperation Movement","Civil Disobedience Movement","Quit India Movement","Khilafat Movement"],answer:1,why:"1930 में नमक कानून तोड़कर सविनय अवज्ञा आंदोलन शुरू हुआ।"},
{hi:"भारत छोड़ो आंदोलन कब शुरू हुआ?",en:"When did the Quit India Movement begin?",hiOptions:["1930","1935","1942","1946"],enOptions:["1930","1935","1942","1946"],answer:2,why:"अगस्त 1942 में भारत छोड़ो आंदोलन शुरू हुआ।"},
{hi:"संविधान सभा की पहली बैठक कब हुई?",en:"When was the first meeting of the Constituent Assembly held?",hiOptions:["9 दिसंबर 1946","15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950"],enOptions:["9 December 1946","15 August 1947","26 November 1949","26 January 1950"],answer:0,why:"संविधान सभा की पहली बैठक 9 दिसंबर 1946 को हुई।"}
]);

addQuestions("UPSC", "Geography", [
{hi:"पृथ्वी का वास्तविक आकार किसके सबसे निकट है?",en:"The actual shape of Earth is closest to:",hiOptions:["पूर्ण गोला","चपटा गोलाभ","घन","बेलन"],enOptions:["Perfect sphere","Oblate spheroid","Cube","Cylinder"],answer:1,why:"पृथ्वी ध्रुवों पर थोड़ी चपटी और विषुवत रेखा पर उभरी है।"},
{hi:"पृथ्वी अपनी धुरी पर एक चक्कर लगभग कितने समय में लगाती है?",en:"Approximately how long does Earth take to rotate once on its axis?",hiOptions:["12 घंटे","24 घंटे","30 दिन","365 दिन"],enOptions:["12 hours","24 hours","30 days","365 days"],answer:1,why:"सौर दिन लगभग 24 घंटे का होता है।"},
{hi:"ऋतुओं के परिवर्तन का प्रमुख कारण क्या है?",en:"What is the main cause of seasons?",hiOptions:["पृथ्वी की दैनिक गति","अक्षीय झुकाव और सूर्य के चारों ओर परिक्रमा","चंद्रमा की गति","सूर्य का आकार"],enOptions:["Daily rotation","Axial tilt and revolution around the Sun","Moon's motion","Size of the Sun"],answer:1,why:"पृथ्वी का लगभग 23.5° अक्षीय झुकाव और परिक्रमण ऋतुओं का कारण है।"},
{hi:"विश्व की सबसे लंबी पर्वत श्रृंखला कौन-सी है?",en:"Which is the world's longest continental mountain range?",hiOptions:["हिमालय","एंडीज","आल्प्स","रॉकी"],enOptions:["Himalayas","Andes","Alps","Rockies"],answer:1,why:"दक्षिण अमेरिका की एंडीज सबसे लंबी महाद्वीपीय पर्वत श्रृंखला है।"},
{hi:"विश्व का सबसे बड़ा महासागर कौन-सा है?",en:"Which is the largest ocean in the world?",hiOptions:["अटलांटिक","हिंद","प्रशांत","आर्कटिक"],enOptions:["Atlantic","Indian","Pacific","Arctic"],answer:2,why:"प्रशांत महासागर क्षेत्रफल में सबसे बड़ा है।"},
{hi:"भारत की सबसे लंबी नदी जो पूरी तरह भारत में बहती है, कौन-सी है?",en:"Which is the longest river flowing entirely within India?",hiOptions:["गंगा","गोदावरी","ब्रह्मपुत्र","सिंधु"],enOptions:["Ganga","Godavari","Brahmaputra","Indus"],answer:1,why:"गोदावरी को प्रायद्वीपीय भारत की सबसे लंबी नदी कहा जाता है।"},
{hi:"नर्मदा नदी किस दिशा में बहती है?",en:"In which direction does the Narmada River flow?",hiOptions:["पूर्व","पश्चिम","उत्तर","दक्षिण"],enOptions:["East","West","North","South"],answer:1,why:"नर्मदा पश्चिम की ओर बहकर अरब सागर में गिरती है।"},
{hi:"भारत में काली मिट्टी मुख्यतः किस चट्टान से बनी है?",en:"Black soil in India is mainly derived from which rock?",hiOptions:["ग्रेनाइट","बेसाल्ट","चूना पत्थर","बलुआ पत्थर"],enOptions:["Granite","Basalt","Limestone","Sandstone"],answer:1,why:"दक्कन ट्रैप की बेसाल्ट चट्टानों के अपक्षय से काली मिट्टी विकसित हुई।"},
{hi:"भारत में दक्षिण-पश्चिम मानसून सामान्यतः किस महीने में केरल पहुँचता है?",en:"In which month does the southwest monsoon generally reach Kerala?",hiOptions:["अप्रैल","मई के अंत या जून की शुरुआत","जुलाई के अंत","सितंबर"],enOptions:["April","Late May or early June","Late July","September"],answer:1,why:"मानसून सामान्यतः जून की शुरुआत में केरल पहुँचता है; तिथि में सालाना बदलाव होता है।"},
{hi:"सुंदरबन डेल्टा किन नदियों से बना है?",en:"Which river systems form the Sundarbans delta?",hiOptions:["गंगा-ब्रह्मपुत्र-मेघना","नर्मदा-ताप्ती","गोदावरी-कृष्णा","महानदी-कावेरी"],enOptions:["Ganga-Brahmaputra-Meghna","Narmada-Tapi","Godavari-Krishna","Mahanadi-Kaveri"],answer:0,why:"गंगा-ब्रह्मपुत्र-मेघना नदी तंत्र इस डेल्टा का निर्माण करता है।"},
{hi:"भारत का मानक समय किस देशांतर पर आधारित है?",en:"Indian Standard Time is based on which longitude?",hiOptions:["75° पूर्व","82°30′ पूर्व","90° पूर्व","68° पूर्व"],enOptions:["75° East","82°30′ East","90° East","68° East"],answer:1,why:"82°30′ पूर्व देशांतर भारतीय मानक समय का आधार है।"},
{hi:"कर्क रेखा भारत के कितने राज्यों से गुजरती है?",en:"Through how many Indian states does the Tropic of Cancer pass?",hiOptions:["6","7","8","9"],enOptions:["6","7","8","9"],answer:2,why:"कर्क रेखा भारत के 8 राज्यों से गुजरती है।"},
{hi:"चिल्का झील किस राज्य में है?",en:"Chilika Lake is located in which state?",hiOptions:["ओडिशा","केरल","गुजरात","मणिपुर"],enOptions:["Odisha","Kerala","Gujarat","Manipur"],answer:0,why:"चिल्का झील ओडिशा में स्थित एक खारे पानी की लैगून है।"},
{hi:"लोकटक झील किस राज्य में स्थित है?",en:"Loktak Lake is located in which state?",hiOptions:["असम","मणिपुर","मेघालय","त्रिपुरा"],enOptions:["Assam","Manipur","Meghalaya","Tripura"],answer:1,why:"लोकटक झील मणिपुर में है।"},
{hi:"पश्चिमी घाट की तुलना में पूर्वी घाट की कौन-सी विशेषता सही है?",en:"Which statement about the Eastern Ghats compared with the Western Ghats is correct?",hiOptions:["अधिक सतत हैं","कम सतत और नदियों द्वारा कटे हुए हैं","हमेशा अधिक ऊँचे हैं","हिमाच्छादित हैं"],enOptions:["More continuous","Less continuous and dissected by rivers","Always higher","Snow-covered"],answer:1,why:"पूर्वी घाट नदियों द्वारा कई स्थानों पर कटे हुए हैं।"}
]);

addQuestions("UPSC", "Polity", [
{hi:"भारतीय संविधान कब अंगीकृत किया गया?",en:"When was the Indian Constitution adopted?",hiOptions:["15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950","2 अक्टूबर 1950"],enOptions:["15 August 1947","26 November 1949","26 January 1950","2 October 1950"],answer:1,why:"संविधान सभा ने 26 नवंबर 1949 को संविधान अंगीकृत किया।"},
{hi:"भारतीय संविधान कब लागू हुआ?",en:"When did the Indian Constitution come into force?",hiOptions:["15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950","1 जनवरी 1950"],enOptions:["15 August 1947","26 November 1949","26 January 1950","1 January 1950"],answer:2,why:"संविधान 26 जनवरी 1950 को लागू हुआ।"},
{hi:"संविधान की प्रस्तावना में भारत को क्या कहा गया है?",en:"How is India described in the Preamble?",hiOptions:["राजतंत्र","संप्रभु समाजवादी पंथनिरपेक्ष लोकतंत्रात्मक गणराज्य","सैन्य राज्य","औपनिवेशिक राज्य"],enOptions:["Monarchy","Sovereign Socialist Secular Democratic Republic","Military state","Colonial state"],answer:1,why:"प्रस्तावना भारत को संप्रभु, समाजवादी, पंथनिरपेक्ष, लोकतंत्रात्मक गणराज्य घोषित करती है।"},
{hi:"मौलिक अधिकार संविधान के किस भाग में हैं?",en:"Fundamental Rights are contained in which Part of the Constitution?",hiOptions:["भाग II","भाग III","भाग IV","भाग IVA"],enOptions:["Part II","Part III","Part IV","Part IVA"],answer:1,why:"मौलिक अधिकार भाग III में अनुच्छेद 12 से 35 तक हैं।"},
{hi:"राज्य के नीति निदेशक तत्व किस भाग में हैं?",en:"Directive Principles of State Policy are in which Part?",hiOptions:["भाग III","भाग IV","भाग V","भाग VI"],enOptions:["Part III","Part IV","Part V","Part VI"],answer:1,why:"नीति निदेशक तत्व भाग IV में दिए गए हैं।"},
{hi:"मौलिक कर्तव्य किस अनुच्छेद में दिए गए हैं?",en:"Fundamental Duties are listed under which Article?",hiOptions:["अनुच्छेद 14","अनुच्छेद 21","अनुच्छेद 51A","अनुच्छेद 32"],enOptions:["Article 14","Article 21","Article 51A","Article 32"],answer:2,why:"मौलिक कर्तव्य अनुच्छेद 51A में हैं।"},
{hi:"संविधान संशोधन की प्रक्रिया किस अनुच्छेद में है?",en:"Which Article deals with the amendment of the Constitution?",hiOptions:["अनुच्छेद 32","अनुच्छेद 226","अनुच्छेद 368","अनुच्छेद 356"],enOptions:["Article 32","Article 226","Article 368","Article 356"],answer:2,why:"अनुच्छेद 368 संविधान संशोधन की प्रक्रिया बताता है।"},
{hi:"भारत के राष्ट्रपति का चुनाव कौन करता है?",en:"Who elects the President of India?",hiOptions:["केवल लोकसभा","निर्वाचक मंडल","केवल राज्यसभा","सभी नागरिक सीधे"],enOptions:["Lok Sabha only","Electoral College","Rajya Sabha only","All citizens directly"],answer:1,why:"निर्वाचक मंडल में संसद के निर्वाचित सदस्य और राज्यों तथा निर्दिष्ट केंद्रशासित प्रदेशों की विधानसभाओं के निर्वाचित सदस्य शामिल होते हैं।"},
{hi:"राष्ट्रपति का कार्यकाल कितने वर्ष का होता है?",en:"What is the term of the President of India?",hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","7 वर्ष"],enOptions:["4 years","5 years","6 years","7 years"],answer:1,why:"राष्ट्रपति का कार्यकाल 5 वर्ष है।"},
{hi:"भारत का वास्तविक कार्यपालिका प्रमुख कौन होता है?",en:"Who is the real executive head of the Union government?",hiOptions:["राष्ट्रपति","प्रधानमंत्री","लोकसभा अध्यक्ष","मुख्य न्यायाधीश"],enOptions:["President","Prime Minister","Speaker","Chief Justice"],answer:1,why:"संसदीय शासन व्यवस्था में प्रधानमंत्री और मंत्रिपरिषद वास्तविक कार्यपालिका हैं।"},
{hi:"लोकसभा का सामान्य कार्यकाल कितना है?",en:"What is the normal term of the Lok Sabha?",hiOptions:["4 वर्ष","5 वर्ष","6 वर्ष","स्थायी"],enOptions:["4 years","5 years","6 years","Permanent"],answer:1,why:"लोकसभा का सामान्य कार्यकाल 5 वर्ष है, जब तक पहले भंग न हो।"},
{hi:"राज्यसभा कैसी सभा है?",en:"What kind of house is the Rajya Sabha?",hiOptions:["अस्थायी","स्थायी","हर 5 वर्ष में भंग","केवल नाममात्र"],enOptions:["Temporary","Permanent","Dissolved every 5 years","Nominal only"],answer:1,why:"राज्यसभा स्थायी सदन है; इसके एक-तिहाई सदस्य हर दो वर्ष में सेवानिवृत्त होते हैं।"},
{hi:"धन विधेयक किस सदन में प्रस्तुत किया जा सकता है?",en:"In which House can a Money Bill be introduced?",hiOptions:["केवल लोकसभा","केवल राज्यसभा","किसी भी सदन में","सर्वोच्च न्यायालय में"],enOptions:["Lok Sabha only","Rajya Sabha only","Either House","Supreme Court"],answer:0,why:"धन विधेयक केवल लोकसभा में राष्ट्रपति की सिफारिश पर प्रस्तुत होता है।"},
{hi:"धन विधेयक है या नहीं, इसका अंतिम निर्णय कौन करता है?",en:"Who has the final authority to certify whether a Bill is a Money Bill?",hiOptions:["राष्ट्रपति","लोकसभा अध्यक्ष","प्रधानमंत्री","राज्यसभा सभापति"],enOptions:["President","Speaker of Lok Sabha","Prime Minister","Chairman of Rajya Sabha"],answer:1,why:"लोकसभा अध्यक्ष धन विधेयक के रूप में प्रमाणित करते हैं।"},
{hi:"भारत के सर्वोच्च न्यायालय की स्थापना किस अनुच्छेद में वर्णित है?",en:"Which Article provides for the Supreme Court of India?",hiOptions:["अनुच्छेद 124","अनुच्छेद 148","अनुच्छेद 280","अनुच्छेद 324"],enOptions:["Article 124","Article 148","Article 280","Article 324"],answer:0,why:"अनुच्छेद 124 सर्वोच्च न्यायालय की स्थापना और गठन से संबंधित है।"},
{hi:"संवैधानिक उपचारों का अधिकार किस अनुच्छेद में है?",en:"Which Article guarantees the Right to Constitutional Remedies?",hiOptions:["अनुच्छेद 19","अनुच्छेद 21","अनुच्छेद 32","अनुच्छेद 44"],enOptions:["Article 19","Article 21","Article 32","Article 44"],answer:2,why:"अनुच्छेद 32 मौलिक अधिकारों के प्रवर्तन के लिए सर्वोच्च न्यायालय जाने का अधिकार देता है।"},
{hi:"चुनाव आयोग का उल्लेख किस अनुच्छेद में है?",en:"Which Article provides for the Election Commission?",hiOptions:["अनुच्छेद 280","अनुच्छेद 324","अनुच्छेद 356","अनुच्छेद 368"],enOptions:["Article 280","Article 324","Article 356","Article 368"],answer:1,why:"अनुच्छेद 324 चुनाव आयोग से संबंधित है।"},
{hi:"वित्त आयोग का गठन किस अनुच्छेद के अंतर्गत होता है?",en:"Under which Article is the Finance Commission constituted?",hiOptions:["अनुच्छेद 148","अनुच्छेद 280","अनुच्छेद 324","अनुच्छेद 110"],enOptions:["Article 148","Article 280","Article 324","Article 110"],answer:1,why:"अनुच्छेद 280 वित्त आयोग से संबंधित है।"},
{hi:"भारत में राष्ट्रीय आपातकाल किस अनुच्छेद के अंतर्गत घोषित किया जाता है?",en:"Under which Article can a National Emergency be proclaimed?",hiOptions:["352","356","360","368"],enOptions:["352","356","360","368"],answer:0,why:"अनुच्छेद 352 राष्ट्रीय आपातकाल से संबंधित है।"},
{hi:"पंचायती राज संस्थाओं को संवैधानिक दर्जा किस संशोधन से मिला?",en:"Which Amendment gave constitutional status to Panchayati Raj institutions?",hiOptions:["42वाँ","44वाँ","73वाँ","74वाँ"],enOptions:["42nd","44th","73rd","74th"],answer:2,why:"73वें संविधान संशोधन ने पंचायती राज संस्थाओं को संवैधानिक दर्जा दिया।"}
]);

addQuestions("UPSC", "Economy", [
{hi:"GDP का पूरा नाम क्या है?",en:"What is the full form of GDP?",hiOptions:["Gross Domestic Product","General Domestic Price","Gross Development Plan","General Development Product"],enOptions:["Gross Domestic Product","General Domestic Price","Gross Development Plan","General Development Product"],answer:0,why:"GDP का अर्थ Gross Domestic Product है।"},
{hi:"भारत में मौद्रिक नीति कौन संचालित करता है?",en:"Who conducts monetary policy in India?",hiOptions:["वित्त आयोग","RBI","नीति आयोग","SEBI"],enOptions:["Finance Commission","RBI","NITI Aayog","SEBI"],answer:1,why:"भारतीय रिजर्व बैंक मौद्रिक नीति संचालित करता है।"},
{hi:"भारत में केंद्रीय बजट सामान्यतः कौन प्रस्तुत करता है?",en:"Who generally presents the Union Budget in India?",hiOptions:["राष्ट्रपति","वित्त मंत्री","RBI गवर्नर","लोकसभा अध्यक्ष"],enOptions:["President","Finance Minister","RBI Governor","Lok Sabha Speaker"],answer:1,why:"केंद्रीय वित्त मंत्री संसद में बजट प्रस्तुत करते हैं।"},
{hi:"मुद्रास्फीति का अर्थ क्या है?",en:"What does inflation mean?",hiOptions:["सामान्य मूल्य स्तर में वृद्धि","मूल्य स्तर में गिरावट","बेरोजगारी में कमी","उत्पादन का बंद होना"],enOptions:["Rise in general price level","Fall in price level","Fall in unemployment","End of production"],answer:0,why:"मुद्रास्फीति सामान्य मूल्य स्तर में लगातार वृद्धि है।"},
{hi:"रेपो दर क्या है?",en:"What is the repo rate?",hiOptions:["जिस दर पर RBI बैंकों को अल्पकालिक धन उधार देता है","जिस दर पर बैंक जनता को जमा पर ब्याज देते हैं","आयकर दर","विदेशी मुद्रा दर"],enOptions:["Rate at which RBI lends short-term funds to banks","Rate banks pay on public deposits","Income tax rate","Foreign exchange rate"],answer:0,why:"रेपो दर RBI द्वारा पात्र प्रतिभूतियों के बदले बैंकों को धन देने की दर है।"},
{hi:"राजकोषीय घाटा किसे कहते हैं?",en:"What is fiscal deficit?",hiOptions:["कुल व्यय और उधार को छोड़कर कुल प्राप्तियों का अंतर","केवल करों का योग","केवल निर्यात का अंतर","बैंक का लाभ"],enOptions:["Difference between total expenditure and total receipts excluding borrowings","Total taxes only","Export difference only","Bank profit"],answer:0,why:"राजकोषीय घाटा सरकार की उधार आवश्यकताओं का प्रमुख संकेतक है।"},
{hi:"प्रत्यक्ष कर का उदाहरण कौन-सा है?",en:"Which is an example of a direct tax?",hiOptions:["GST","आयकर","सीमा शुल्क","उत्पाद शुल्क"],enOptions:["GST","Income tax","Customs duty","Excise duty"],answer:1,why:"आयकर सीधे आय अर्जित करने वाले व्यक्ति या संस्था पर लगाया जाता है।"},
{hi:"GST भारत में कब लागू हुआ?",en:"When was GST implemented in India?",hiOptions:["1 जनवरी 2016","1 जुलाई 2017","1 अप्रैल 2018","1 जनवरी 2019"],enOptions:["1 January 2016","1 July 2017","1 April 2018","1 January 2019"],answer:1,why:"GST 1 जुलाई 2017 से लागू हुआ।"},
{hi:"नीति आयोग की स्थापना कब हुई?",en:"When was NITI Aayog established?",hiOptions:["2012","2014","2015","2017"],enOptions:["2012","2014","2015","2017"],answer:2,why:"नीति आयोग की स्थापना 1 जनवरी 2015 को हुई।"},
{hi:"भारत में हरित क्रांति मुख्यतः किससे संबंधित है?",en:"The Green Revolution in India was mainly related to:",hiOptions:["दूध","खाद्यान्न उत्पादन","मछली","रेशम"],enOptions:["Milk","Food grain production","Fish","Silk"],answer:1,why:"हरित क्रांति ने विशेषकर गेहूँ और चावल के उत्पादन को बढ़ाया।"},
{hi:"श्वेत क्रांति किससे संबंधित है?",en:"The White Revolution is associated with:",hiOptions:["दूध उत्पादन","मछली उत्पादन","तेल उत्पादन","गेहूँ उत्पादन"],enOptions:["Milk production","Fish production","Oil production","Wheat production"],answer:0,why:"श्वेत क्रांति का संबंध दूध उत्पादन से है।"},
{hi:"भारत में राष्ट्रीय आय का अनुमान कौन तैयार करता है?",en:"Which agency compiles national income estimates in India?",hiOptions:["RBI","राष्ट्रीय सांख्यिकी कार्यालय (NSO)","SEBI","NABARD"],enOptions:["RBI","National Statistical Office (NSO)","SEBI","NABARD"],answer:1,why:"NSO राष्ट्रीय आय के आधिकारिक अनुमान तैयार करता है।"},
{hi:"मानव विकास सूचकांक कौन जारी करता है?",en:"Who publishes the Human Development Index?",hiOptions:["विश्व बैंक","UNDP","IMF","WTO"],enOptions:["World Bank","UNDP","IMF","WTO"],answer:1,why:"संयुक्त राष्ट्र विकास कार्यक्रम (UNDP) मानव विकास रिपोर्ट जारी करता है।"},
{hi:"भुगतान संतुलन किसका रिकॉर्ड है?",en:"What does the balance of payments record?",hiOptions:["देश के निवासियों और शेष विश्व के बीच आर्थिक लेन-देन","केवल सरकारी खर्च","केवल घरेलू बचत","केवल कृषि उत्पादन"],enOptions:["Economic transactions between residents and the rest of the world","Government spending only","Domestic savings only","Agricultural output only"],answer:0,why:"भुगतान संतुलन एक अवधि में देश और शेष विश्व के बीच आर्थिक लेन-देन दर्ज करता है।"},
{hi:"भारत में कृषि क्षेत्र किस प्रकार के रोजगार का बड़ा स्रोत है?",en:"Agriculture is a major source of which type of employment in India?",hiOptions:["केवल शहरी रोजगार","ग्रामीण रोजगार","केवल विदेशी रोजगार","केवल सरकारी रोजगार"],enOptions:["Urban employment only","Rural employment","Foreign employment only","Government employment only"],answer:1,why:"कृषि ग्रामीण भारत में आजीविका और रोजगार का प्रमुख स्रोत है।"}
]);

addQuestions("UPSC", "Environment", [
{hi:"जैव विविधता का अर्थ क्या है?",en:"What does biodiversity mean?",hiOptions:["केवल पेड़ों की संख्या","जीवों में विविधता","केवल मौसम","केवल मिट्टी"],enOptions:["Number of trees only","Variety of living organisms","Weather only","Soil only"],answer:1,why:"जैव विविधता में आनुवंशिक, प्रजातीय और पारिस्थितिकी तंत्र की विविधता शामिल है।"},
{hi:"ओजोन परत मुख्यतः वायुमंडल की किस परत में है?",en:"The ozone layer is mainly located in which atmospheric layer?",hiOptions:["क्षोभमंडल","समतापमंडल","मध्यमंडल","बहिर्मंडल"],enOptions:["Troposphere","Stratosphere","Mesosphere","Exosphere"],answer:1,why:"ओजोन परत का अधिकांश भाग समतापमंडल में है।"},
{hi:"ओजोन परत के क्षय का प्रमुख कारण कौन-सा रसायन समूह है?",en:"Which group of chemicals is a major cause of ozone depletion?",hiOptions:["CFCs","ऑक्सीजन","नाइट्रोजन","हीलियम"],enOptions:["CFCs","Oxygen","Nitrogen","Helium"],answer:0,why:"क्लोरोफ्लोरोकार्बन ओजोन के क्षय में योगदान करते हैं।"},
{hi:"ग्रीनहाउस गैस का उदाहरण कौन-सा है?",en:"Which is an example of a greenhouse gas?",hiOptions:["ऑक्सीजन","कार्बन डाइऑक्साइड","आर्गन","हीलियम"],enOptions:["Oxygen","Carbon dioxide","Argon","Helium"],answer:1,why:"कार्बन डाइऑक्साइड एक प्रमुख ग्रीनहाउस गैस है।"},
{hi:"रामसर सम्मेलन किससे संबंधित है?",en:"The Ramsar Convention is related to:",hiOptions:["रेगिस्तान","आर्द्रभूमि","पर्वत","समुद्री जहाज"],enOptions:["Deserts","Wetlands","Mountains","Ships"],answer:1,why:"रामसर सम्मेलन आर्द्रभूमियों के संरक्षण और विवेकपूर्ण उपयोग से संबंधित है।"},
{hi:"प्रोजेक्ट टाइगर भारत में कब शुरू हुआ?",en:"When was Project Tiger launched in India?",hiOptions:["1969","1973","1980","1985"],enOptions:["1969","1973","1980","1985"],answer:1,why:"प्रोजेक्ट टाइगर 1973 में शुरू किया गया।"},
{hi:"IUCN का मुख्य कार्य किससे संबंधित है?",en:"IUCN is mainly associated with:",hiOptions:["अंतरिक्ष अनुसंधान","प्रकृति संरक्षण","बैंकिंग","व्यापार"],enOptions:["Space research","Nature conservation","Banking","Trade"],answer:1,why:"IUCN प्रकृति संरक्षण और प्रजातियों की स्थिति के आकलन में कार्य करता है।"},
{hi:"खाद्य श्रृंखला में उत्पादक सामान्यतः कौन होते हैं?",en:"Who are generally the producers in a food chain?",hiOptions:["मांसाहारी","हरे पौधे","अपघटक","शाकाहारी"],enOptions:["Carnivores","Green plants","Decomposers","Herbivores"],answer:1,why:"हरे पौधे प्रकाश संश्लेषण द्वारा भोजन बनाते हैं।"},
{hi:"पारिस्थितिकी तंत्र में ऊर्जा का मुख्य स्रोत क्या है?",en:"What is the main source of energy in most ecosystems?",hiOptions:["चंद्रमा","सूर्य","मिट्टी","हवा"],enOptions:["Moon","Sun","Soil","Wind"],answer:1,why:"अधिकांश पारिस्थितिकी तंत्रों में ऊर्जा का मूल स्रोत सूर्य है।"},
{hi:"जैव आवर्धन किसे कहते हैं?",en:"What is biomagnification?",hiOptions:["खाद्य श्रृंखला में प्रदूषकों की सांद्रता बढ़ना","पेड़ों की ऊँचाई बढ़ना","जल का वाष्पीकरण","मिट्टी का निर्माण"],enOptions:["Increase in pollutant concentration along a food chain","Increase in tree height","Evaporation of water","Soil formation"],answer:0,why:"कुछ स्थायी प्रदूषकों की सांद्रता उच्च पोषण स्तरों पर बढ़ती है।"},
{hi:"भारत का पहला राष्ट्रीय उद्यान कौन-सा है?",en:"Which was India's first national park?",hiOptions:["काजीरंगा","जिम कॉर्बेट","गिर","रणथंभौर"],enOptions:["Kaziranga","Jim Corbett","Gir","Ranthambore"],answer:1,why:"जिम कॉर्बेट राष्ट्रीय उद्यान 1936 में स्थापित हुआ था; पहले इसका नाम हेली नेशनल पार्क था।"},
{hi:"भारत में जैव विविधता हॉटस्पॉट की संख्या कितनी है?",en:"How many global biodiversity hotspots include parts of India?",hiOptions:["2","3","4","5"],enOptions:["2","3","4","5"],answer:2,why:"भारत के हिस्से चार हॉटस्पॉट में आते हैं।"},
{hi:"मॉन्ट्रियल प्रोटोकॉल किससे संबंधित है?",en:"The Montreal Protocol is related to:",hiOptions:["ओजोन परत की रक्षा","समुद्री प्रदूषण","वन कटाई","जलवायु वित्त"],enOptions:["Protection of the ozone layer","Marine pollution","Deforestation","Climate finance"],answer:0,why:"यह ओजोन-क्षयकारी पदार्थों को नियंत्रित करने का अंतरराष्ट्रीय समझौता है।"},
{hi:"पेरिस समझौता किस वर्ष अपनाया गया?",en:"In which year was the Paris Agreement adopted?",hiOptions:["1992","1997","2015","2020"],enOptions:["1992","1997","2015","2020"],answer:2,why:"पेरिस समझौता 2015 में अपनाया गया।"},
{hi:"यूट्रोफिकेशन मुख्यतः किसके कारण होता है?",en:"Eutrophication is mainly caused by:",hiOptions:["जल में पोषक तत्वों की अधिकता","जल में ऑक्सीजन की अधिकता","मिट्टी की कमी","वायु का दबाव"],enOptions:["Excess nutrients in water","Excess oxygen in water","Lack of soil","Air pressure"],answer:0,why:"नाइट्रोजन और फॉस्फोरस जैसे पोषक तत्वों की अधिकता से शैवाल की वृद्धि बढ़ती है।"}
]);

addQuestions("UPSC", "Science", [
{hi:"DNA का पूरा नाम क्या है?",en:"What is the full form of DNA?",hiOptions:["Deoxyribonucleic Acid","Ribonucleic Acid","Deoxyribose Nitrogen Atom","Dynamic Nuclear Acid"],enOptions:["Deoxyribonucleic Acid","Ribonucleic Acid","Deoxyribose Nitrogen Atom","Dynamic Nuclear Acid"],answer:0,why:"DNA का पूरा नाम Deoxyribonucleic Acid है।"},
{hi:"मानव शरीर में रक्त का लाल रंग किसके कारण होता है?",en:"What gives human blood its red colour?",hiOptions:["प्लाज्मा","हीमोग्लोबिन","प्लेटलेट्स","श्वेत रक्त कोशिकाएँ"],enOptions:["Plasma","Haemoglobin","Platelets","White blood cells"],answer:1,why:"हीमोग्लोबिन में लौह युक्त हीम समूह होता है।"},
{hi:"मानव शरीर का सबसे बड़ा अंग कौन-सा है?",en:"What is the largest organ of the human body?",hiOptions:["हृदय","यकृत","त्वचा","फेफड़ा"],enOptions:["Heart","Liver","Skin","Lung"],answer:2,why:"त्वचा मानव शरीर का सबसे बड़ा अंग है।"},
{hi:"इंसुलिन किस अंग द्वारा बनाया जाता है?",en:"Insulin is produced by which organ?",hiOptions:["यकृत","अग्न्याशय","गुर्दा","हृदय"],enOptions:["Liver","Pancreas","Kidney","Heart"],answer:1,why:"अग्न्याशय की बीटा कोशिकाएँ इंसुलिन बनाती हैं।"},
{hi:"विटामिन C की कमी से कौन-सा रोग होता है?",en:"Deficiency of vitamin C causes which disease?",hiOptions:["रिकेट्स","स्कर्वी","बेरी-बेरी","रतौंधी"],enOptions:["Rickets","Scurvy","Beriberi","Night blindness"],answer:1,why:"विटामिन C की कमी से स्कर्वी होता है।"},
{hi:"प्रकाश संश्लेषण में पौधे कौन-सी गैस लेते हैं?",en:"Which gas do plants absorb during photosynthesis?",hiOptions:["ऑक्सीजन","कार्बन डाइऑक्साइड","नाइट्रोजन","हाइड्रोजन"],enOptions:["Oxygen","Carbon dioxide","Nitrogen","Hydrogen"],answer:1,why:"प्रकाश संश्लेषण में पौधे कार्बन डाइऑक्साइड का उपयोग करते हैं।"},
{hi:"बल की SI इकाई क्या है?",en:"What is the SI unit of force?",hiOptions:["जूल","न्यूटन","वाट","पास्कल"],enOptions:["Joule","Newton","Watt","Pascal"],answer:1,why:"बल की SI इकाई न्यूटन है।"},
{hi:"विद्युत धारा की SI इकाई क्या है?",en:"What is the SI unit of electric current?",hiOptions:["वोल्ट","ओम","एम्पियर","वाट"],enOptions:["Volt","Ohm","Ampere","Watt"],answer:2,why:"विद्युत धारा की SI इकाई एम्पियर है।"},
{hi:"प्रकाश की गति निर्वात में लगभग कितनी होती है?",en:"What is the approximate speed of light in vacuum?",hiOptions:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10¹⁰ m/s","3000 m/s"],enOptions:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10¹⁰ m/s","3000 m/s"],answer:1,why:"निर्वात में प्रकाश की गति लगभग 3 × 10⁸ मीटर प्रति सेकंड है।"},
{hi:"पानी का रासायनिक सूत्र क्या है?",en:"What is the chemical formula of water?",hiOptions:["CO₂","H₂O","O₂","NaCl"],enOptions:["CO₂","H₂O","O₂","NaCl"],answer:1,why:"पानी के अणु में दो हाइड्रोजन और एक ऑक्सीजन परमाणु होते हैं।"},
{hi:"शुद्ध जल का pH मान 25°C पर लगभग कितना है?",en:"What is the approximate pH of pure water at 25°C?",hiOptions:["3","5","7","9"],enOptions:["3","5","7","9"],answer:2,why:"25°C पर शुद्ध जल का pH लगभग 7 होता है।"},
{hi:"कंप्यूटर का मस्तिष्क किसे कहा जाता है?",en:"Which component is called the brain of a computer?",hiOptions:["RAM","CPU","Monitor","Keyboard"],enOptions:["RAM","CPU","Monitor","Keyboard"],answer:1,why:"CPU निर्देशों को प्रोसेस करता है।"},
{hi:"कृत्रिम बुद्धिमत्ता का अंग्रेजी नाम क्या है?",en:"What is the English term for कृत्रिम बुद्धिमत्ता?",hiOptions:["Artificial Intelligence","Automatic Internet","Advanced Information","Applied Integration"],enOptions:["Artificial Intelligence","Automatic Internet","Advanced Information","Applied Integration"],answer:0,why:"Artificial Intelligence का संक्षिप्त रूप AI है।"},
{hi:"ISRO का मुख्यालय कहाँ है?",en:"Where is the headquarters of ISRO?",hiOptions:["नई दिल्ली","बेंगलुरु","हैदराबाद","चेन्नई"],enOptions:["New Delhi","Bengaluru","Hyderabad","Chennai"],answer:1,why:"ISRO का मुख्यालय बेंगलुरु में है।"},
{hi:"चंद्रयान-3 ने चंद्रमा पर सफल सॉफ्ट लैंडिंग कब की?",en:"When did Chandrayaan-3 successfully soft-land on the Moon?",hiOptions:["15 अगस्त 2023","23 अगस्त 2023","2 सितंबर 2023","14 जुलाई 2023"],enOptions:["15 August 2023","23 August 2023","2 September 2023","14 July 2023"],answer:1,why:"विक्रम लैंडर ने 23 अगस्त 2023 को चंद्रमा पर सफल लैंडिंग की।"}
]);

console.log("UPSC History:", getQuestionCount("UPSC", "History"));
console.log("UPSC Geography:", getQuestionCount("UPSC", "Geography"));
console.log("UPSC Polity:", getQuestionCount("UPSC", "Polity"));
console.log("UPSC Economy:", getQuestionCount("UPSC", "Economy"));
console.log("UPSC Environment:", getQuestionCount("UPSC", "Environment"));
console.log("UPSC Science:", getQuestionCount("UPSC", "Science"));
console.log("TOTAL UPSC QUESTIONS:", QUESTION_BANK.filter(q => q.exam === "UPSC").length);



addQuestions("CUET", "English", [
{hi:"Choose the synonym of 'Abundant'.",en:"Choose the synonym of 'Abundant'.",hiOptions:["Scarce","Plentiful","Empty","Little"],enOptions:["Scarce","Plentiful","Empty","Little"],answer:1,why:"Abundant का अर्थ plentiful यानी प्रचुर मात्रा में होता है।"},
{hi:"Choose the antonym of 'Ancient'.",en:"Choose the antonym of 'Ancient'.",hiOptions:["Old","Modern","Historic","Past"],enOptions:["Old","Modern","Historic","Past"],answer:1,why:"Ancient का विलोम Modern है।"},
{hi:"Fill in the blank: She ___ to school every day.",en:"Fill in the blank: She ___ to school every day.",hiOptions:["go","goes","going","gone"],enOptions:["go","goes","going","gone"],answer:1,why:"She के साथ simple present में goes आता है।"},
{hi:"Choose the correctly spelled word.",en:"Choose the correctly spelled word.",hiOptions:["Accomodation","Acommodation","Accommodation","Acomodation"],enOptions:["Accomodation","Acommodation","Accommodation","Acomodation"],answer:2,why:"Accommodation सही spelling है।"},
{hi:"Choose the synonym of 'Brave'.",en:"Choose the synonym of 'Brave'.",hiOptions:["Cowardly","Courageous","Weak","Lazy"],enOptions:["Cowardly","Courageous","Weak","Lazy"],answer:1,why:"Brave का synonym Courageous है।"},
{hi:"Choose the antonym of 'Expand'.",en:"Choose the antonym of 'Expand'.",hiOptions:["Increase","Extend","Contract","Enlarge"],enOptions:["Increase","Extend","Contract","Enlarge"],answer:2,why:"Expand का विलोम Contract है।"},
{hi:"Fill in the blank: He is good ___ mathematics.",en:"Fill in the blank: He is good ___ mathematics.",hiOptions:["in","at","on","for"],enOptions:["in","at","on","for"],answer:1,why:"Good at एक सही grammatical expression है।"},
{hi:"Choose the correct passive voice: Ram writes a letter.",en:"Choose the correct passive voice: Ram writes a letter.",hiOptions:["A letter is written by Ram.","A letter was written by Ram.","A letter has written by Ram.","Ram is written a letter."],enOptions:["A letter is written by Ram.","A letter was written by Ram.","A letter has written by Ram.","Ram is written a letter."],answer:0,why:"Simple present passive में is/am/are + past participle लगता है।"},
{hi:"Identify the noun in: Honesty is the best policy.",en:"Identify the noun in: Honesty is the best policy.",hiOptions:["Is","Best","Honesty","The"],enOptions:["Is","Best","Honesty","The"],answer:2,why:"Honesty एक abstract noun है।"},
{hi:"Choose the correct article: He is ___ honest man.",en:"Choose the correct article: He is ___ honest man.",hiOptions:["a","an","the","no article"],enOptions:["a","an","the","no article"],answer:1,why:"Honest में h silent है और शुरुआत vowel sound से होती है।"},
{hi:"Choose the synonym of 'Rapid'.",en:"Choose the synonym of 'Rapid'.",hiOptions:["Slow","Fast","Weak","Late"],enOptions:["Slow","Fast","Weak","Late"],answer:1,why:"Rapid का अर्थ Fast होता है।"},
{hi:"Choose the antonym of 'Victory'.",en:"Choose the antonym of 'Victory'.",hiOptions:["Success","Triumph","Defeat","Achievement"],enOptions:["Success","Triumph","Defeat","Achievement"],answer:2,why:"Victory का विलोम Defeat है।"},
{hi:"Fill in the blank: Neither Ram nor Shyam ___ present.",en:"Fill in the blank: Neither Ram nor Shyam ___ present.",hiOptions:["are","were","is","have"],enOptions:["are","were","is","have"],answer:2,why:"Neither...nor में निकटतम subject Shyam singular है।"},
{hi:"Choose the correct indirect speech: He said, 'I am tired.'",en:"Choose the correct indirect speech: He said, 'I am tired.'",hiOptions:["He said that he was tired.","He said that I am tired.","He says he was tired.","He told that he tired."],enOptions:["He said that he was tired.","He said that I am tired.","He says he was tired.","He told that he tired."],answer:0,why:"Reported speech में सामान्यतः am से was होता है।"},
{hi:"Choose the synonym of 'Brief'.",en:"Choose the synonym of 'Brief'.",hiOptions:["Long","Short","Detailed","Wide"],enOptions:["Long","Short","Detailed","Wide"],answer:1,why:"Brief का अर्थ Short या संक्षिप्त होता है।"},
{hi:"Choose the antonym of 'Optimistic'.",en:"Choose the antonym of 'Optimistic'.",hiOptions:["Hopeful","Positive","Pessimistic","Confident"],enOptions:["Hopeful","Positive","Pessimistic","Confident"],answer:2,why:"Optimistic का विलोम Pessimistic है।"},
{hi:"Fill in the blank: I have lived here ___ 2020.",en:"Fill in the blank: I have lived here ___ 2020.",hiOptions:["for","since","from","by"],enOptions:["for","since","from","by"],answer:1,why:"किसी निश्चित समय बिंदु के लिए Since प्रयोग होता है।"},
{hi:"Identify the adjective: She has a beautiful dress.",en:"Identify the adjective: She has a beautiful dress.",hiOptions:["She","Has","Beautiful","Dress"],enOptions:["She","Has","Beautiful","Dress"],answer:2,why:"Beautiful, dress की विशेषता बताता है।"},
{hi:"Choose the correct plural of 'Criterion'.",en:"Choose the correct plural of 'Criterion'.",hiOptions:["Criterions","Criteria","Criterias","Criterion"],enOptions:["Criterions","Criteria","Criterias","Criterion"],answer:1,why:"Criterion का plural Criteria होता है।"},
{hi:"Choose the meaning of the idiom 'Once in a blue moon'.",en:"Choose the meaning of the idiom 'Once in a blue moon'.",hiOptions:["Very often","Very rarely","Every day","At night"],enOptions:["Very often","Very rarely","Every day","At night"],answer:1,why:"इस idiom का अर्थ बहुत कम या कभी-कभार होता है।"}
]);

addQuestions("CUET", "General Knowledge", [
{hi:"भारत की राजधानी क्या है?",en:"What is the capital of India?",hiOptions:["मुंबई","नई दिल्ली","कोलकाता","चेन्नई"],enOptions:["Mumbai","New Delhi","Kolkata","Chennai"],answer:1,why:"नई दिल्ली भारत की राजधानी है।"},
{hi:"भारत का राष्ट्रीय पशु कौन है?",en:"What is the national animal of India?",hiOptions:["शेर","बाघ","हाथी","तेंदुआ"],enOptions:["Lion","Tiger","Elephant","Leopard"],answer:1,why:"बाघ भारत का राष्ट्रीय पशु है।"},
{hi:"भारत का राष्ट्रीय गीत कौन-सा है?",en:"What is the national song of India?",hiOptions:["जन गण मन","वंदे मातरम्","सारे जहाँ से अच्छा","ऐ मेरे वतन"],enOptions:["Jana Gana Mana","Vande Mataram","Sare Jahan Se Achha","Ae Mere Watan"],answer:1,why:"वंदे मातरम् भारत का राष्ट्रीय गीत है।"},
{hi:"भारत का राष्ट्रीय गान किसने लिखा?",en:"Who wrote India's national anthem?",hiOptions:["बंकिमचंद्र चट्टोपाध्याय","रवींद्रनाथ टैगोर","महात्मा गांधी","सरोजिनी नायडू"],enOptions:["Bankim Chandra Chatterjee","Rabindranath Tagore","Mahatma Gandhi","Sarojini Naidu"],answer:1,why:"जन गण मन की रचना रवींद्रनाथ टैगोर ने की।"},
{hi:"संयुक्त राष्ट्र संघ की स्थापना कब हुई?",en:"When was the United Nations founded?",hiOptions:["1919","1945","1950","1960"],enOptions:["1919","1945","1950","1960"],answer:1,why:"संयुक्त राष्ट्र संघ की स्थापना 24 अक्टूबर 1945 को हुई।"},
{hi:"विश्व स्वास्थ्य संगठन का मुख्यालय कहाँ है?",en:"Where is the headquarters of WHO?",hiOptions:["न्यूयॉर्क","जिनेवा","पेरिस","लंदन"],enOptions:["New York","Geneva","Paris","London"],answer:1,why:"WHO का मुख्यालय जिनेवा, स्विट्जरलैंड में है।"},
{hi:"भारत का सर्वोच्च नागरिक सम्मान कौन-सा है?",en:"What is India's highest civilian award?",hiOptions:["पद्मश्री","पद्मभूषण","भारत रत्न","पद्म विभूषण"],enOptions:["Padma Shri","Padma Bhushan","Bharat Ratna","Padma Vibhushan"],answer:2,why:"भारत रत्न देश का सर्वोच्च नागरिक सम्मान है।"},
{hi:"ओलंपिक खेल सामान्यतः कितने वर्ष में होते हैं?",en:"How often are the Summer Olympic Games generally held?",hiOptions:["2 वर्ष","3 वर्ष","4 वर्ष","5 वर्ष"],enOptions:["2 years","3 years","4 years","5 years"],answer:2,why:"ग्रीष्मकालीन ओलंपिक सामान्यतः हर चार वर्ष में होते हैं।"},
{hi:"भारत में हरित क्रांति के जनक किसे कहा जाता है?",en:"Who is known as the father of the Green Revolution in India?",hiOptions:["एम. एस. स्वामीनाथन","वर्गीज कुरियन","होमी भाभा","विक्रम साराभाई"],enOptions:["M. S. Swaminathan","Verghese Kurien","Homi Bhabha","Vikram Sarabhai"],answer:0,why:"एम. एस. स्वामीनाथन को भारत की हरित क्रांति का जनक कहा जाता है।"},
{hi:"भारत का पहला उपग्रह कौन-सा था?",en:"Which was India's first satellite?",hiOptions:["भास्कर","आर्यभट्ट","रोहिणी","इनसैट-1A"],enOptions:["Bhaskara","Aryabhata","Rohini","INSAT-1A"],answer:1,why:"आर्यभट्ट भारत का पहला उपग्रह था, जिसे 1975 में प्रक्षेपित किया गया।"},
{hi:"भारतीय रिजर्व बैंक की स्थापना कब हुई?",en:"When was the Reserve Bank of India established?",hiOptions:["1930","1935","1947","1950"],enOptions:["1930","1935","1947","1950"],answer:1,why:"RBI की स्थापना 1 अप्रैल 1935 को हुई।"},
{hi:"भारत का राष्ट्रीय जलीय जीव कौन है?",en:"What is India's national aquatic animal?",hiOptions:["नीली व्हेल","गंगा नदी डॉल्फिन","मगरमच्छ","कछुआ"],enOptions:["Blue whale","Ganges river dolphin","Crocodile","Turtle"],answer:1,why:"गंगा नदी डॉल्फिन भारत का राष्ट्रीय जलीय जीव है।"},
{hi:"कंप्यूटर के जनक किसे कहा जाता है?",en:"Who is known as the father of the computer?",hiOptions:["चार्ल्स बैबेज","एलन ट्यूरिंग","बिल गेट्स","टिम बर्नर्स-ली"],enOptions:["Charles Babbage","Alan Turing","Bill Gates","Tim Berners-Lee"],answer:0,why:"चार्ल्स बैबेज को कंप्यूटर का जनक कहा जाता है।"},
{hi:"भारत का सबसे बड़ा राज्य क्षेत्रफल के आधार पर कौन-सा है?",en:"Which is India's largest state by area?",hiOptions:["उत्तर प्रदेश","मध्य प्रदेश","राजस्थान","महाराष्ट्र"],enOptions:["Uttar Pradesh","Madhya Pradesh","Rajasthan","Maharashtra"],answer:2,why:"राजस्थान क्षेत्रफल के आधार पर सबसे बड़ा राज्य है।"},
{hi:"भारत में शिक्षक दिवस कब मनाया जाता है?",en:"When is Teachers' Day celebrated in India?",hiOptions:["5 सितंबर","14 नवंबर","2 अक्टूबर","15 अगस्त"],enOptions:["5 September","14 November","2 October","15 August"],answer:0,why:"5 सितंबर डॉ. सर्वपल्ली राधाकृष्णन की जयंती है।"},
{hi:"विश्व पर्यावरण दिवस कब मनाया जाता है?",en:"When is World Environment Day observed?",hiOptions:["22 अप्रैल","5 जून","16 सितंबर","21 मार्च"],enOptions:["22 April","5 June","16 September","21 March"],answer:1,why:"विश्व पर्यावरण दिवस 5 जून को मनाया जाता है।"},
{hi:"भारत का राष्ट्रीय फूल कौन-सा है?",en:"What is India's national flower?",hiOptions:["गुलाब","कमल","गेंदा","चमेली"],enOptions:["Rose","Lotus","Marigold","Jasmine"],answer:1,why:"कमल भारत का राष्ट्रीय फूल है।"},
{hi:"अंतरराष्ट्रीय योग दिवस कब मनाया जाता है?",en:"When is International Yoga Day observed?",hiOptions:["5 जून","21 जून","11 जुलाई","1 दिसंबर"],enOptions:["5 June","21 June","11 July","1 December"],answer:1,why:"अंतरराष्ट्रीय योग दिवस 21 जून को मनाया जाता है।"},
{hi:"भारत की संसद के कितने सदन हैं?",en:"How many Houses does the Indian Parliament have?",hiOptions:["एक","दो","तीन","चार"],enOptions:["One","Two","Three","Four"],answer:1,why:"संसद में राष्ट्रपति और दो सदन—लोकसभा तथा राज्यसभा—होते हैं।"},
{hi:"भारत का राष्ट्रीय वृक्ष कौन-सा है?",en:"What is India's national tree?",hiOptions:["नीम","बरगद","पीपल","आम"],enOptions:["Neem","Banyan","Peepal","Mango"],answer:1,why:"बरगद भारत का राष्ट्रीय वृक्ष है।"}
]);

addQuestions("CUET", "History", [
{hi:"हड़प्पा सभ्यता किस युग की सभ्यता थी?",en:"The Harappan Civilization belonged to which age?",hiOptions:["पाषाण युग","कांस्य युग","लौह युग","आधुनिक युग"],enOptions:["Stone Age","Bronze Age","Iron Age","Modern Age"],answer:1,why:"हड़प्पा सभ्यता कांस्य युगीन नगरीय सभ्यता थी।"},
{hi:"मोहनजोदड़ो का अर्थ क्या माना जाता है?",en:"What is the commonly accepted meaning of Mohenjo-daro?",hiOptions:["जीवितों का नगर","मृतकों का टीला","राजाओं का नगर","नदियों का नगर"],enOptions:["City of the living","Mound of the dead","City of kings","City of rivers"],answer:1,why:"मोहनजोदड़ो का सामान्य अर्थ मृतकों का टीला है।"},
{hi:"महात्मा बुद्ध का जन्म कहाँ हुआ था?",en:"Where was Gautama Buddha born?",hiOptions:["बोधगया","लुंबिनी","सारनाथ","कुशीनगर"],enOptions:["Bodh Gaya","Lumbini","Sarnath","Kushinagar"],answer:1,why:"बुद्ध का जन्म लुंबिनी में हुआ था।"},
{hi:"महावीर स्वामी का संबंध किस धर्म से था?",en:"Mahavira was associated with which religion?",hiOptions:["बौद्ध धर्म","जैन धर्म","सिख धर्म","पारसी धर्म"],enOptions:["Buddhism","Jainism","Sikhism","Zoroastrianism"],answer:1,why:"महावीर जैन धर्म के 24वें तीर्थंकर थे।"},
{hi:"कलिंग युद्ध किस शासक ने लड़ा था?",en:"Which ruler fought the Kalinga War?",hiOptions:["चंद्रगुप्त मौर्य","अशोक","समुद्रगुप्त","हर्षवर्धन"],enOptions:["Chandragupta Maurya","Ashoka","Samudragupta","Harshavardhana"],answer:1,why:"अशोक ने लगभग 261 ईसा पूर्व कलिंग युद्ध लड़ा था।"},
{hi:"अर्थशास्त्र नामक ग्रंथ के लेखक कौन माने जाते हैं?",en:"Who is traditionally regarded as the author of Arthashastra?",hiOptions:["कालिदास","कौटिल्य","बाणभट्ट","पतंजलि"],enOptions:["Kalidasa","Kautilya","Banabhatta","Patanjali"],answer:1,why:"अर्थशास्त्र परंपरागत रूप से कौटिल्य से संबंधित है।"},
{hi:"गुप्त शासक समुद्रगुप्त की उपलब्धियों का वर्णन किस अभिलेख में है?",en:"Which inscription describes the achievements of Samudragupta?",hiOptions:["प्रयाग प्रशस्ति","जूनागढ़ अभिलेख","ऐहोल अभिलेख","हाथीगुम्फा अभिलेख"],enOptions:["Prayaga Prashasti","Junagadh inscription","Aihole inscription","Hathigumpha inscription"],answer:0,why:"प्रयाग प्रशस्ति की रचना हरिषेण ने की थी।"},
{hi:"कुतुब मीनार का निर्माण किसने शुरू करवाया?",en:"Who started the construction of Qutub Minar?",hiOptions:["इल्तुतमिश","कुतुबुद्दीन ऐबक","अलाउद्दीन खिलजी","बलबन"],enOptions:["Iltutmish","Qutb-ud-din Aibak","Alauddin Khalji","Balban"],answer:1,why:"कुतुबुद्दीन ऐबक ने निर्माण शुरू कराया; इल्तुतमिश ने आगे बढ़ाया।"},
{hi:"विजयनगर साम्राज्य की स्थापना किसने की?",en:"Who founded the Vijayanagara Empire?",hiOptions:["हरिहर और बुक्का","कृष्णदेव राय","देवराय प्रथम","अशोक"],enOptions:["Harihara and Bukka","Krishnadevaraya","Devaraya I","Ashoka"],answer:0,why:"हरिहर और बुक्का ने 1336 में विजयनगर साम्राज्य स्थापित किया।"},
{hi:"पानीपत का प्रथम युद्ध कब हुआ?",en:"When was the First Battle of Panipat fought?",hiOptions:["1526","1556","1761","1576"],enOptions:["1526","1556","1761","1576"],answer:0,why:"1526 में बाबर ने इब्राहिम लोदी को हराया।"},
{hi:"अकबर के दरबार में राजस्व व्यवस्था से कौन जुड़ा था?",en:"Who was associated with Akbar's revenue administration?",hiOptions:["तानसेन","टोडरमल","बीरबल","मान सिंह"],enOptions:["Tansen","Todar Mal","Birbal","Man Singh"],answer:1,why:"राजा टोडरमल अकबर की राजस्व व्यवस्था के प्रमुख प्रशासक थे।"},
{hi:"शिवाजी का राज्याभिषेक कब हुआ?",en:"When was Shivaji crowned?",hiOptions:["1664","1674","1680","1707"],enOptions:["1664","1674","1680","1707"],answer:1,why:"शिवाजी का राज्याभिषेक 1674 में रायगढ़ में हुआ।"},
{hi:"भारतीय राष्ट्रीय कांग्रेस के प्रथम अध्यक्ष कौन थे?",en:"Who was the first president of the Indian National Congress?",hiOptions:["दादाभाई नौरोजी","डब्ल्यू. सी. बनर्जी","ए. ओ. ह्यूम","गोपाल कृष्ण गोखले"],enOptions:["Dadabhai Naoroji","W. C. Bonnerjee","A. O. Hume","Gopal Krishna Gokhale"],answer:1,why:"1885 के प्रथम अधिवेशन की अध्यक्षता डब्ल्यू. सी. बनर्जी ने की।"},
{hi:"असहयोग आंदोलन किस वर्ष शुरू हुआ?",en:"In which year did the Non-Cooperation Movement begin?",hiOptions:["1919","1920","1930","1942"],enOptions:["1919","1920","1930","1942"],answer:1,why:"असहयोग आंदोलन 1920 में शुरू हुआ।"},
{hi:"भारत कब स्वतंत्र हुआ?",en:"When did India become independent?",hiOptions:["26 जनवरी 1950","15 अगस्त 1947","9 दिसंबर 1946","26 नवंबर 1949"],enOptions:["26 January 1950","15 August 1947","9 December 1946","26 November 1949"],answer:1,why:"भारत 15 अगस्त 1947 को स्वतंत्र हुआ।"}
]);

addQuestions("CUET", "Economics", [
{hi:"अर्थशास्त्र मुख्यतः किसका अध्ययन करता है?",en:"What does economics primarily study?",hiOptions:["सीमित संसाधनों का आवंटन","केवल इतिहास","केवल राजनीति","केवल भाषा"],enOptions:["Allocation of scarce resources","History only","Politics only","Language only"],answer:0,why:"अर्थशास्त्र सीमित संसाधनों और असीमित आवश्यकताओं के बीच चुनाव का अध्ययन करता है।"},
{hi:"मांग का नियम किस संबंध को बताता है?",en:"The law of demand describes which relationship?",hiOptions:["कीमत और मांग में सीधा संबंध","कीमत और मांग में विपरीत संबंध","आय और आपूर्ति में विपरीत संबंध","लागत और लाभ में समानता"],enOptions:["Direct relation between price and demand","Inverse relation between price and demand","Inverse relation between income and supply","Equality of cost and profit"],answer:1,why:"अन्य बातें समान रहने पर कीमत बढ़ने से मांग घटती है।"},
{hi:"आपूर्ति का नियम सामान्यतः क्या बताता है?",en:"What does the law of supply generally state?",hiOptions:["कीमत बढ़ने पर आपूर्ति बढ़ती है","कीमत बढ़ने पर आपूर्ति घटती है","कीमत का प्रभाव नहीं पड़ता","आपूर्ति हमेशा स्थिर रहती है"],enOptions:["Supply rises as price rises","Supply falls as price rises","Price has no effect","Supply is always constant"],answer:0,why:"अन्य बातें समान रहने पर कीमत और आपूर्ति में सकारात्मक संबंध होता है।"},
{hi:"GDP का अर्थ क्या है?",en:"What does GDP stand for?",hiOptions:["Gross Domestic Product","General Domestic Production","Gross Development Price","Global Domestic Product"],enOptions:["Gross Domestic Product","General Domestic Production","Gross Development Price","Global Domestic Product"],answer:0,why:"GDP एक निश्चित अवधि में देश की घरेलू सीमा के भीतर उत्पादित अंतिम वस्तुओं और सेवाओं का मूल्य है।"},
{hi:"मुद्रास्फीति का अर्थ क्या है?",en:"What is inflation?",hiOptions:["सामान्य कीमतों में लगातार वृद्धि","कीमतों में लगातार गिरावट","बेरोजगारी का अंत","उत्पादन का शून्य होना"],enOptions:["Sustained rise in general prices","Sustained fall in prices","End of unemployment","Zero production"],answer:0,why:"मुद्रास्फीति सामान्य मूल्य स्तर में लगातार वृद्धि है।"},
{hi:"भारत का केंद्रीय बैंक कौन-सा है?",en:"Which is India's central bank?",hiOptions:["SBI","RBI","NABARD","SEBI"],enOptions:["SBI","RBI","NABARD","SEBI"],answer:1,why:"भारतीय रिजर्व बैंक भारत का केंद्रीय बैंक है।"},
{hi:"वस्तु एवं सेवा कर (GST) किस प्रकार का कर है?",en:"What type of tax is GST?",hiOptions:["प्रत्यक्ष कर","अप्रत्यक्ष कर","संपत्ति कर","आयकर"],enOptions:["Direct tax","Indirect tax","Property tax","Income tax"],answer:1,why:"GST वस्तुओं और सेवाओं की आपूर्ति पर लगाया जाने वाला अप्रत्यक्ष कर है।"},
{hi:"राजकोषीय नीति मुख्यतः किसके द्वारा संचालित होती है?",en:"Fiscal policy is primarily conducted by:",hiOptions:["सरकार","केवल RBI","सर्वोच्च न्यायालय","चुनाव आयोग"],enOptions:["Government","RBI alone","Supreme Court","Election Commission"],answer:0,why:"सरकार कर और सार्वजनिक व्यय के माध्यम से राजकोषीय नीति चलाती है।"},
{hi:"भारत में नीति आयोग की स्थापना किस वर्ष हुई?",en:"In which year was NITI Aayog established?",hiOptions:["2012","2015","2017","2020"],enOptions:["2012","2015","2017","2020"],answer:1,why:"नीति आयोग 1 जनवरी 2015 को स्थापित हुआ।"},
{hi:"मानव विकास सूचकांक में सामान्यतः कौन-से आयाम शामिल होते हैं?",en:"Which dimensions are included in the Human Development Index?",hiOptions:["स्वास्थ्य, शिक्षा और आय","केवल जनसंख्या","केवल निर्यात","केवल कृषि"],enOptions:["Health, education and income","Population only","Exports only","Agriculture only"],answer:0,why:"HDI स्वास्थ्य, शिक्षा और जीवन स्तर के आयामों को शामिल करता है।"},
{hi:"बाजार में पूर्ण प्रतियोगिता की प्रमुख विशेषता क्या है?",en:"What is a key feature of perfect competition?",hiOptions:["एक विक्रेता","बहुत से खरीदार और विक्रेता","केवल सरकारी विक्रेता","प्रवेश पर पूर्ण प्रतिबंध"],enOptions:["One seller","Many buyers and sellers","Government sellers only","Complete restriction on entry"],answer:1,why:"पूर्ण प्रतियोगिता में बहुत से खरीदार और विक्रेता होते हैं।"},
{hi:"अवसर लागत का अर्थ क्या है?",en:"What is opportunity cost?",hiOptions:["चुने गए विकल्प का खर्च","अगले सर्वोत्तम छोड़े गए विकल्प का मूल्य","कुल आय","केवल नकद खर्च"],enOptions:["Cost of chosen option","Value of the next best alternative forgone","Total income","Cash expense only"],answer:1,why:"अवसर लागत छोड़े गए अगले सर्वोत्तम विकल्प का मूल्य है।"},
{hi:"भारत में राष्ट्रीय आय के अनुमान कौन तैयार करता है?",en:"Which agency prepares national income estimates in India?",hiOptions:["NSO","SEBI","UPSC","ECI"],enOptions:["NSO","SEBI","UPSC","ECI"],answer:0,why:"राष्ट्रीय सांख्यिकी कार्यालय राष्ट्रीय आय के अनुमान तैयार करता है।"},
{hi:"बेरोजगारी का अर्थ क्या है?",en:"What is unemployment?",hiOptions:["काम करने की इच्छा और उपलब्धता के बावजूद काम न मिलना","काम न करने का चुनाव","केवल पढ़ाई करना","सेवानिवृत्ति"],enOptions:["Lack of work despite willingness and availability to work","Choosing not to work","Studying only","Retirement"],answer:0,why:"बेरोजगारी में व्यक्ति काम के लिए उपलब्ध और इच्छुक होता है, लेकिन काम नहीं मिलता।"},
{hi:"सार्वजनिक वस्तु की विशेषता कौन-सी है?",en:"Which is a characteristic of a public good?",hiOptions:["अप्रतिस्पर्धी और गैर-बहिष्करणीय","केवल एक व्यक्ति उपयोग करे","हमेशा निजी स्वामित्व","हमेशा महँगी"],enOptions:["Non-rival and non-excludable","Used by only one person","Always privately owned","Always expensive"],answer:0,why:"सार्वजनिक वस्तुएँ सामान्यतः non-rival और non-excludable होती हैं।"}
]);

addQuestions("CUET", "Political Science", [
{hi:"भारतीय संविधान कब लागू हुआ?",en:"When did the Indian Constitution come into force?",hiOptions:["15 अगस्त 1947","26 जनवरी 1950","26 नवंबर 1949","2 अक्टूबर 1950"],enOptions:["15 August 1947","26 January 1950","26 November 1949","2 October 1950"],answer:1,why:"संविधान 26 जनवरी 1950 को लागू हुआ।"},
{hi:"भारत किस प्रकार का शासन तंत्र अपनाता है?",en:"Which form of government does India follow?",hiOptions:["राष्ट्रपति प्रणाली","संसदीय प्रणाली","राजतंत्र","सैन्य शासन"],enOptions:["Presidential system","Parliamentary system","Monarchy","Military rule"],answer:1,why:"भारत में संसदीय शासन प्रणाली है।"},
{hi:"लोकसभा के सदस्यों का चुनाव कैसे होता है?",en:"How are members of the Lok Sabha elected?",hiOptions:["प्रत्यक्ष चुनाव से","राष्ट्रपति द्वारा नियुक्ति से","राज्यसभा द्वारा","सर्वोच्च न्यायालय द्वारा"],enOptions:["By direct election","By presidential appointment","By Rajya Sabha","By Supreme Court"],answer:0,why:"लोकसभा के सदस्य जनता द्वारा प्रत्यक्ष चुनाव से चुने जाते हैं।"},
{hi:"भारत का संवैधानिक प्रमुख कौन है?",en:"Who is the constitutional head of India?",hiOptions:["प्रधानमंत्री","राष्ट्रपति","मुख्य न्यायाधीश","लोकसभा अध्यक्ष"],enOptions:["Prime Minister","President","Chief Justice","Speaker"],answer:1,why:"राष्ट्रपति भारत के संवैधानिक प्रमुख हैं।"},
{hi:"भारत में वास्तविक कार्यपालिका का नेतृत्व कौन करता है?",en:"Who leads the real executive in India?",hiOptions:["राष्ट्रपति","प्रधानमंत्री","राज्यपाल","मुख्य चुनाव आयुक्त"],enOptions:["President","Prime Minister","Governor","Chief Election Commissioner"],answer:1,why:"प्रधानमंत्री मंत्रिपरिषद का नेतृत्व करते हैं।"},
{hi:"मौलिक अधिकार संविधान के किस भाग में हैं?",en:"Fundamental Rights are in which Part of the Constitution?",hiOptions:["भाग II","भाग III","भाग IV","भाग V"],enOptions:["Part II","Part III","Part IV","Part V"],answer:1,why:"मौलिक अधिकार भाग III में हैं।"},
{hi:"राज्य के नीति निदेशक तत्व किस भाग में हैं?",en:"Directive Principles are in which Part?",hiOptions:["भाग III","भाग IV","भाग IVA","भाग VI"],enOptions:["Part III","Part IV","Part IVA","Part VI"],answer:1,why:"नीति निदेशक तत्व भाग IV में हैं।"},
{hi:"भारत में चुनाव कराने की जिम्मेदारी किसकी है?",en:"Who is responsible for conducting elections in India?",hiOptions:["वित्त आयोग","चुनाव आयोग","नीति आयोग","UPSC"],enOptions:["Finance Commission","Election Commission","NITI Aayog","UPSC"],answer:1,why:"भारत का चुनाव आयोग चुनावों का अधीक्षण, निर्देशन और नियंत्रण करता है।"},
{hi:"भारत में मतदान की न्यूनतम आयु कितनी है?",en:"What is the minimum voting age in India?",hiOptions:["16 वर्ष","18 वर्ष","21 वर्ष","25 वर्ष"],enOptions:["16 years","18 years","21 years","25 years"],answer:1,why:"61वें संविधान संशोधन के बाद मतदान की आयु 18 वर्ष है।"},
{hi:"भारत की संसद के दो सदन कौन-से हैं?",en:"What are the two Houses of the Indian Parliament?",hiOptions:["लोकसभा और विधानसभा","लोकसभा और राज्यसभा","राज्यसभा और विधान परिषद","विधानसभा और परिषद"],enOptions:["Lok Sabha and Legislative Assembly","Lok Sabha and Rajya Sabha","Rajya Sabha and Legislative Council","Assembly and Council"],answer:1,why:"संसद के दो सदन लोकसभा और राज्यसभा हैं।"},
{hi:"संयुक्त राष्ट्र सुरक्षा परिषद के स्थायी सदस्यों की संख्या कितनी है?",en:"How many permanent members are there in the UN Security Council?",hiOptions:["3","5","7","10"],enOptions:["3","5","7","10"],answer:1,why:"सुरक्षा परिषद के पाँच स्थायी सदस्य हैं।"},
{hi:"शीत युद्ध मुख्यतः किन दो महाशक्तियों के बीच था?",en:"The Cold War was mainly between which two superpowers?",hiOptions:["भारत और चीन","अमेरिका और सोवियत संघ","ब्रिटेन और फ्रांस","जर्मनी और जापान"],enOptions:["India and China","USA and Soviet Union","Britain and France","Germany and Japan"],answer:1,why:"शीत युद्ध मुख्यतः अमेरिका और सोवियत संघ के बीच वैचारिक और सामरिक प्रतिस्पर्धा थी।"},
{hi:"गुटनिरपेक्ष आंदोलन का उद्देश्य क्या था?",en:"What was the aim of the Non-Aligned Movement?",hiOptions:["किसी सैन्य गुट में शामिल होना","स्वतंत्र विदेश नीति बनाए रखना","उपनिवेश स्थापित करना","व्यापार बंद करना"],enOptions:["Joining a military bloc","Maintaining an independent foreign policy","Establishing colonies","Ending trade"],answer:1,why:"गुटनिरपेक्ष आंदोलन ने स्वतंत्र विदेश नीति और गुटों से दूरी पर जोर दिया।"},
{hi:"भारत में संघीय व्यवस्था का अर्थ क्या है?",en:"What does federalism mean in India?",hiOptions:["सारी शक्ति केवल केंद्र में","शासन की शक्तियों का संवैधानिक विभाजन","कोई राज्य सरकार नहीं","केवल स्थानीय शासन"],enOptions:["All power only with the Centre","Constitutional division of powers","No state governments","Local government only"],answer:1,why:"संघीय व्यवस्था में केंद्र और राज्यों के बीच शक्तियों का संवैधानिक विभाजन होता है।"},
{hi:"भारत में पंचायती राज को संवैधानिक दर्जा किस संशोधन से मिला?",en:"Which amendment gave constitutional status to Panchayati Raj?",hiOptions:["42वाँ","44वाँ","73वाँ","74वाँ"],enOptions:["42nd","44th","73rd","74th"],answer:2,why:"73वें संविधान संशोधन ने पंचायती राज संस्थाओं को संवैधानिक दर्जा दिया।"}
]);

addQuestions("CUET", "Geography", [
{hi:"पृथ्वी का सबसे बड़ा महाद्वीप कौन-सा है?",en:"Which is the largest continent?",hiOptions:["अफ्रीका","एशिया","यूरोप","ऑस्ट्रेलिया"],enOptions:["Africa","Asia","Europe","Australia"],answer:1,why:"एशिया क्षेत्रफल और जनसंख्या दोनों में सबसे बड़ा महाद्वीप है।"},
{hi:"विश्व का सबसे बड़ा महासागर कौन-सा है?",en:"Which is the largest ocean?",hiOptions:["हिंद महासागर","अटलांटिक महासागर","प्रशांत महासागर","आर्कटिक महासागर"],enOptions:["Indian Ocean","Atlantic Ocean","Pacific Ocean","Arctic Ocean"],answer:2,why:"प्रशांत महासागर सबसे बड़ा महासागर है।"},
{hi:"भूमध्य रेखा का अक्षांश कितना है?",en:"What is the latitude of the Equator?",hiOptions:["0°","23.5° उत्तर","66.5° उत्तर","90°"],enOptions:["0°","23.5° North","66.5° North","90°"],answer:0,why:"भूमध्य रेखा 0° अक्षांश पर स्थित है।"},
{hi:"कर्क रेखा किस अक्षांश पर है?",en:"At which latitude is the Tropic of Cancer located?",hiOptions:["0°","23.5° उत्तर","23.5° दक्षिण","66.5° उत्तर"],enOptions:["0°","23.5° North","23.5° South","66.5° North"],answer:1,why:"कर्क रेखा लगभग 23.5° उत्तरी अक्षांश पर है।"},
{hi:"भारत की सबसे लंबी नदी जो पूरी तरह भारत में बहती है कौन-सी है?",en:"Which is the longest river flowing entirely within India?",hiOptions:["गंगा","गोदावरी","ब्रह्मपुत्र","सिंधु"],enOptions:["Ganga","Godavari","Brahmaputra","Indus"],answer:1,why:"गोदावरी भारत में पूरी तरह बहने वाली सबसे लंबी नदी है।"},
{hi:"हिमालय किस प्रकार के पर्वत हैं?",en:"What type of mountains are the Himalayas?",hiOptions:["ज्वालामुखीय","नवीन वलित पर्वत","अवशिष्ट पर्वत","ब्लॉक पर्वत"],enOptions:["Volcanic","Young fold mountains","Residual mountains","Block mountains"],answer:1,why:"हिमालय युवा वलित पर्वत हैं।"},
{hi:"भारत में सबसे अधिक वर्षा वाला स्थान कौन-सा प्रसिद्ध है?",en:"Which place in India is famous for receiving the highest average rainfall?",hiOptions:["जयपुर","मासिनराम","दिल्ली","लेह"],enOptions:["Jaipur","Mawsynram","Delhi","Leh"],answer:1,why:"मेघालय का मासिनराम अत्यधिक औसत वार्षिक वर्षा के लिए प्रसिद्ध है।"},
{hi:"काली मिट्टी किस फसल के लिए विशेष रूप से उपयुक्त है?",en:"Black soil is especially suitable for which crop?",hiOptions:["कपास","चाय","जूट","कॉफी"],enOptions:["Cotton","Tea","Jute","Coffee"],answer:0,why:"काली मिट्टी नमी धारण करती है और कपास के लिए उपयुक्त है।"},
{hi:"भारत का मानक समय किस देशांतर पर आधारित है?",en:"Indian Standard Time is based on which longitude?",hiOptions:["68°7′ पूर्व","82°30′ पूर्व","90° पूर्व","75° पूर्व"],enOptions:["68°7′ East","82°30′ East","90° East","75° East"],answer:1,why:"82°30′ पूर्व देशांतर भारतीय मानक समय का आधार है।"},
{hi:"सुंदरबन किस प्रकार के वन के लिए प्रसिद्ध है?",en:"The Sundarbans are famous for which type of forest?",hiOptions:["शंकुधारी वन","मैंग्रोव वन","मरुस्थलीय वन","पर्णपाती वन"],enOptions:["Coniferous forest","Mangrove forest","Desert forest","Deciduous forest"],answer:1,why:"सुंदरबन विश्व के प्रमुख मैंग्रोव क्षेत्रों में से एक है।"},
{hi:"भारत में मानसूनी वर्षा का मुख्य कारण क्या है?",en:"What is the main cause of monsoon rainfall in India?",hiOptions:["स्थायी हिमपात","मौसमी पवनों की दिशा में बदलाव","केवल समुद्री धाराएँ","ज्वालामुखी"],enOptions:["Permanent snowfall","Seasonal reversal of winds","Ocean currents alone","Volcanoes"],answer:1,why:"भूमि और समुद्र के असमान ताप तथा मौसमी पवन परिवर्तन मानसून को प्रभावित करते हैं।"},
{hi:"दक्कन का पठार भारत के किस भाग में है?",en:"In which part of India is the Deccan Plateau located?",hiOptions:["उत्तर","दक्षिणी प्रायद्वीप","उत्तर-पूर्व","हिमालयी क्षेत्र"],enOptions:["North","Southern peninsula","Northeast","Himalayan region"],answer:1,why:"दक्कन का पठार प्रायद्वीपीय भारत में स्थित है।"},
{hi:"चिल्का झील किस राज्य में है?",en:"In which state is Chilika Lake located?",hiOptions:["ओडिशा","गुजरात","केरल","असम"],enOptions:["Odisha","Gujarat","Kerala","Assam"],answer:0,why:"चिल्का झील ओडिशा में स्थित है।"},
{hi:"भारत में सबसे लंबी तटरेखा वाला राज्य कौन-सा है?",en:"Which Indian state has the longest coastline?",hiOptions:["तमिलनाडु","गुजरात","केरल","ओडिशा"],enOptions:["Tamil Nadu","Gujarat","Kerala","Odisha"],answer:1,why:"गुजरात की तटरेखा भारतीय राज्यों में सबसे लंबी है।"},
{hi:"विश्व का सबसे ऊँचा पठार कौन-सा है?",en:"Which is the highest and largest plateau in the world?",hiOptions:["दक्कन का पठार","तिब्बत का पठार","ईरान का पठार","कोलोराडो पठार"],enOptions:["Deccan Plateau","Tibetan Plateau","Iranian Plateau","Colorado Plateau"],answer:1,why:"तिब्बत का पठार विश्व का सबसे ऊँचा और विशाल पठार है।"}
]);

console.log("CUET English:", getQuestionCount("CUET", "English"));
console.log("CUET General Knowledge:", getQuestionCount("CUET", "General Knowledge"));
console.log("CUET History:", getQuestionCount("CUET", "History"));
console.log("CUET Economics:", getQuestionCount("CUET", "Economics"));
console.log("CUET Political Science:", getQuestionCount("CUET", "Political Science"));
console.log("CUET Geography:", getQuestionCount("CUET", "Geography"));
console.log("TOTAL CUET QUESTIONS:", QUESTION_BANK.filter(q => q.exam === "CUET").length);




/* ================= FUTURE WARRIOR APP ================= */
const FW_SCORING = {
  "SSC": {correct:2, wrong:-0.5, label:"+2 correct · −0.50 incorrect (SSC CGL Tier-I preset)"},
  "Railway": {correct:1, wrong:-1/3, label:"+1 correct · −1/3 incorrect (RRB CBT preset)"},
  "Banking": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (IBPS-style practice preset; varies by exam/phase)"},
  "Police": {correct:0, wrong:0, label:"Scoring not set: varies by state/recruitment notice"},
  "UPSC": {correct:2, wrong:-2/3, label:"+2 correct · −2/3 incorrect (Prelims GS preset)"},
  "JEE Main": {correct:4, wrong:-1, label:"+4 correct · −1 incorrect (standard MCQ)"},
  "JEE Advanced": {correct:4, wrong:-1, label:"MCQ practice preset only; actual marking varies by question type"},
  "CUET": {correct:5, wrong:-1, label:"+5 correct · −1 incorrect (CUET UG preset)"},
  "NEET UG": {correct:4, wrong:-1, label:"+4 correct · −1 incorrect (NEET UG pattern)"},
  "CAT": {correct:3, wrong:-1, label:"+3 correct · −1 incorrect for MCQ; non-MCQ rules vary"},
  "CMAT": {correct:4, wrong:-1, label:"+4 correct · −1 incorrect (practice preset)"},
  "MAT": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (practice preset)"},
  "XAT": {correct:1, wrong:-0.25, label:"Practice scoring preset; section rules may vary"},
  "CLAT": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (CLAT-style preset)"},
  "AILET": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (practice preset)"},
  "NDA": {correct:0, wrong:0, label:"Select paper/section; official marking differs by paper"},
  "CDS": {correct:0, wrong:0, label:"Select paper; official marking differs by paper"},
  "AFCAT": {correct:3, wrong:-1, label:"+3 correct · −1 incorrect (AFCAT-style preset)"},
  "SSC CHSL": {correct:2, wrong:-0.5, label:"Tier and notification-specific marking applies"},
  "SSC MTS": {correct:0, wrong:0, label:"Session and section-specific marking applies"},
  "IBPS PO": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (practice preset)"},
  "IBPS Clerk": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (practice preset)"},
  "SBI PO": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (practice preset)"},
  "SBI Clerk": {correct:1, wrong:-0.25, label:"+1 correct · −0.25 incorrect (practice preset)"},
  "RRB NTPC": {correct:1, wrong:-1/3, label:"+1 correct · −1/3 incorrect (RRB CBT preset)"},
  "RRB Group D": {correct:1, wrong:-1/3, label:"+1 correct · −1/3 incorrect (RRB CBT preset)"},
  "RRB ALP": {correct:1, wrong:-1/3, label:"+1 correct · −1/3 incorrect (RRB CBT preset)"},
  "UP Police Constable": {correct:2, wrong:-0.5, label:"Practice preset; confirm latest recruitment notice"},
  "CTET": {correct:1, wrong:0, label:"+1 correct · no negative marking (CTET pattern)"},
  "UPTET": {correct:1, wrong:0, label:"+1 correct · no negative marking (practice preset)"},
  "State PSC": {correct:0, wrong:0, label:"Choose state/exam notification for exact scoring"}
};
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  const el=$(pageId); if(el) el.classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
}
function updateTotalPoints() { const el=$("pointsValue"); if(el) el.textContent=getTotalPoints(); }
function getTotalPoints(){ return Number(localStorage.getItem("futureWarriorPoints")||0); }
function savePoints(){ const n=getTotalPoints()+pointsEarned; localStorage.setItem("futureWarriorPoints",String(n)); updateTotalPoints(); }
const EXAM_DETAILS = {
 "SSC":["🏛️","Staff Selection Commission","Government"],"Railway":["🚆","Railway recruitment","Government"],"Banking":["🏦","Banking examinations","Banking"],"Police":["🛡️","Police recruitment","Government"],"UPSC":["📚","Civil Services preparation","Government"],"JEE Main":["⚛️","Engineering entrance","Engineering"],"JEE Advanced":["🧠","Advanced engineering entrance","Engineering"],"CUET":["🎓","University entrance","University"],"NEET UG":["🩺","Medical entrance","Medical"],"CAT":["📊","Management entrance","Management"],"CMAT":["📈","Management entrance","Management"],"MAT":["📉","Management entrance","Management"],"XAT":["🎯","Management entrance","Management"],"CLAT":["⚖️","Law entrance","Law"],"AILET":["⚖️","Law entrance","Law"],"NDA":["✈️","Defence entrance","Defence"],"CDS":["🎖️","Defence entrance","Defence"],"AFCAT":["🛩️","Air Force entrance","Defence"],"SSC CHSL":["🗂️","10+2 level recruitment","Government"],"SSC MTS":["📋","Multi-tasking staff","Government"],"IBPS PO":["🏦","Bank probationary officer","Banking"],"IBPS Clerk":["💳","Bank clerical exam","Banking"],"SBI PO":["🏦","State Bank PO","Banking"],"SBI Clerk":["💳","State Bank clerk","Banking"],"RRB NTPC":["🚉","Railway non-technical","Railway"],"RRB Group D":["🚄","Railway Group D","Railway"],"RRB ALP":["🚆","Assistant loco pilot","Railway"],"UP Police Constable":["👮","Uttar Pradesh police","Police"],"CTET":["🧑‍🏫","Teacher eligibility","Teaching"],"UPTET":["📖","Uttar Pradesh TET","Teaching"],"State PSC":["🏢","State civil services","Government"]
};
function initializeExamCards(){
 const grid=$("examGrid");if(!grid)return;grid.innerHTML="";
 const names=Object.keys(EXAMS);
 names.forEach(name=>{
  const [ico,desc,category]=EXAM_DETAILS[name]||["📘","Exam preparation","Other"];
  const b=document.createElement("button");b.type="button";b.className="exam-card";b.dataset.examName=name;b.dataset.examSearch=(name+" "+desc+" "+category).toLowerCase();
  const title=document.createElement("span");title.className="exam-name";title.textContent=name;
  const icon=document.createElement("span");icon.className="exam-icon";icon.textContent=ico;
  const detail=document.createElement("span");detail.className="exam-desc";detail.textContent=desc;
  const tag=document.createElement("span");tag.className="exam-category";tag.textContent=category;
  const arrow=document.createElement("span");arrow.className="exam-arrow";arrow.textContent="→";
  b.append(icon,title,detail,tag,arrow);
  b.addEventListener("click",()=>{exam=name;subject="All Subjects";prepType="mixed";topic="";$("setupTitle").innerHTML=`Prepare for <span>${name}</span>`;createSubjects();updateTopicOptions();updateBankStatus();$("scoringInfo").textContent=(FW_SCORING[name]||{label:"Exam-specific scoring"}).label;showPage("setupPage");});
  grid.appendChild(b);
 });
 filterExamCards("");
}
let prepType="mixed",topic="";
let sessionStartedAt=0, sessionClockInterval=null;
function filterExamCards(query){
 const q=query.trim().toLowerCase();let shown=0;
 document.querySelectorAll("#examGrid .exam-card").forEach(card=>{const match=!q||card.dataset.examSearch.includes(q);card.classList.toggle("hidden",!match);if(match)shown++;});
 $("noExamResults").classList.toggle("hidden",shown!==0);$("examCountLabel").textContent=q?`${shown} matching exam${shown===1?"":"s"}`:`${shown} learning tracks`;
}
function createSubjects(){
 const box=$("subjectOptions");box.innerHTML="";
 ["All Subjects",...EXAMS[exam]].forEach(name=>{
  const b=document.createElement("button");b.type="button";b.className="choice"+(subject===name?" active":"");b.textContent=name;
  b.addEventListener("click",()=>{subject=name;topic="";createSubjects();updateTopicOptions();updateBankStatus();});box.appendChild(b);
 });
}
function updateBankStatus(){const n=getAvailableQuestions().length;const el=$("bankStatus");if(el)el.textContent=n?`${n} questions available in this selection.`:`The ${exam} question bank is not populated yet. This exam is listed and searchable; questions need to be added before a session can start.`;}
function updateTopicOptions(){
 const wrap=$("topicOptions");if(!wrap)return;wrap.innerHTML="";
 const available=QUESTION_BANK.filter(q=>q.exam===exam&&(subject==="All Subjects"||q.subject===subject));
 const topics=[...new Set(available.map(q=>q.topic).filter(Boolean))];
 if(!topics.length){wrap.classList.add("hidden");return;}
 wrap.classList.remove("hidden");
 topics.forEach(t=>{const b=document.createElement("button");b.type="button";b.className="choice"+(topic===t?" active":"");b.textContent=t;b.addEventListener("click",()=>{topic=t;updateTopicOptions();});wrap.appendChild(b);});
}
function getAvailableQuestions(){return QUESTION_BANK.filter(q=>q.exam===exam&&(subject==="All Subjects"||q.subject===subject)&&(!topic||q.topic===topic));}
function localDayKey(date=new Date()){const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,"0"),d=String(date.getDate()).padStart(2,"0");return `${y}-${m}-${d}`;}
function getStudyStats(){try{return JSON.parse(localStorage.getItem("fwStudyStats")||"{}");}catch{return {};}}
function renderStudyStats(){const s=getStudyStats(),today=localDayKey();const streak=$("streakDays"),todayEl=$("todayStudyTime"),totalEl=$("totalStudyTime");if(streak)streak.textContent=Number(s.streak||0);if(todayEl)todayEl.textContent=`${Math.floor((s.dailyMinutes?.[today]||0))} min studied today`;if(totalEl)totalEl.textContent=`${Math.floor(s.totalMinutes||0)} min total study time`; }
function recordStudySession(){if(!sessionStartedAt)return;const elapsed=Math.max(0,Math.floor((Date.now()-sessionStartedAt)/1000));sessionStartedAt=0;clearInterval(sessionClockInterval);sessionClockInterval=null;const s=getStudyStats(),today=localDayKey(),yesterday=localDayKey(new Date(Date.now()-86400000));const minutes=Math.max(1,Math.round(elapsed/60));s.dailyMinutes=s.dailyMinutes||{};s.dailyMinutes[today]=(s.dailyMinutes[today]||0)+minutes;s.totalMinutes=(s.totalMinutes||0)+minutes;if(s.lastStudyDate!==today){s.streak=s.lastStudyDate===yesterday?(s.streak||0)+1:1;s.lastStudyDate=today;}localStorage.setItem("fwStudyStats",JSON.stringify(s));renderStudyStats();const hs=$("headerStreak");if(hs)hs.textContent=Number(s.streak||0);}
function startSessionClock(){sessionStartedAt=Date.now();clearInterval(sessionClockInterval);const el=$("sessionElapsed");const update=()=>{if(!sessionStartedAt||!el)return;const sec=Math.floor((Date.now()-sessionStartedAt)/1000);el.textContent=`${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`;};update();sessionClockInterval=setInterval(update,1000);}
function startQuiz(){
 clearInterval(timerInterval);
 if(prepType==="topic" && !topic){alert("Please choose a topic for topic practice.");return;}
 let available=getAvailableQuestions();
 if(!available.length){alert("No questions are currently available for this selection.");return;}
 quiz=shuffle(available);
 if(count!=="all")quiz=quiz.slice(0,Number(count));
 answers=Array(quiz.length).fill(null);current=0;pointsEarned=0;quizFinished=false;
 $("quizExamLabel").textContent=exam;$("quizSubjectLabel").textContent=subject;
 showPage("quizPage");startSessionClock();renderQuestion();startTimer();
}
function renderQuestion(){
 const q=quiz[current];if(!q)return;
 const scheme=FW_SCORING[exam]||{correct:0,wrong:0};
 $("questionPoints").textContent=scheme.correct===0?"Scoring varies by exam notification":`+${scheme.correct} / ${scheme.wrong}`;
 const opts=language==="hi"?q.hiOptions:q.enOptions;
 $("questionText").textContent=language==="hi"?q.hi:q.en;
 $("questionCounter").textContent=`Challenge ${current+1} of ${quiz.length}`;
 $("questionPoints").textContent=(FW_SCORING[exam]||{label:"Exam-specific scoring"}).label;
 $("progressBar").style.width=`${(current+1)/quiz.length*100}%`;
 $("optionList").innerHTML="";
 opts.forEach((opt,i)=>{
  const b=document.createElement("button");b.type="button";b.className="option-btn";b.textContent=`${String.fromCharCode(65+i)}. ${opt}`;
  if(answers[current]===i)b.classList.add("selected");
  if(answers[current]!==null&&(mode==="practice"||quizFinished)){b.disabled=true;if(i===q.answer)b.classList.add("correct");else if(i===answers[current])b.classList.add("incorrect");}
  b.addEventListener("click",()=>selectAnswer(i));$("optionList").appendChild(b);
 });
 const exp=$("explanationBox");
 if(answers[current]!==null&&(mode==="practice"||quizFinished)){
  exp.innerHTML="";
  const heading=document.createElement("strong");heading.className="explanation-heading";heading.textContent="Correct answer";exp.appendChild(heading);
  const answerLine=document.createElement("p");answerLine.className="explanation-answer";answerLine.textContent=String.fromCharCode(65+q.answer)+". "+opts[q.answer];exp.appendChild(answerLine);
  const whyHeading=document.createElement("strong");whyHeading.textContent="Why this is correct";exp.appendChild(whyHeading);
  const whyText=document.createElement("p");whyText.textContent=q.why||"A detailed explanation has not yet been added for this question.";exp.appendChild(whyText);
  if(q.formula){const formula=document.createElement("p");formula.className="explanation-formula";formula.textContent="Formula / concept: "+q.formula;exp.appendChild(formula);}
  if(q.solution){const solutionTitle=document.createElement("strong");solutionTitle.textContent="Step-by-step solution";exp.appendChild(solutionTitle);const solution=document.createElement("p");solution.textContent=q.solution;exp.appendChild(solution);}
  if(q.steps&&q.steps.length){const stepTitle=document.createElement("strong");stepTitle.textContent="Steps";exp.appendChild(stepTitle);const ol=document.createElement("ol");q.steps.forEach(step=>{const li=document.createElement("li");li.textContent=step;ol.appendChild(li);});exp.appendChild(ol);}
  if(q.optionExplanations&&q.optionExplanations.length){const optTitle=document.createElement("strong");optTitle.textContent="Option review";exp.appendChild(optTitle);const ul=document.createElement("ul");q.optionExplanations.forEach((detail,i)=>{if(typeof detail!=="string"||!detail)return;const li=document.createElement("li");li.textContent=String.fromCharCode(65+i)+". "+detail;ul.appendChild(li);});exp.appendChild(ul);}
  exp.classList.remove("hidden");
 }else{exp.innerHTML="";exp.classList.add("hidden");}
 $("prevBtn").disabled=current===0;$("nextBtn").textContent=current===quiz.length-1?"Finish challenge →":"Next challenge →";
 const dots=$("questionDots");dots.innerHTML="";
 quiz.forEach((_,i)=>{const d=document.createElement("button");d.type="button";d.className="question-dot"+(i===current?" active":"")+(answers[i]!==null?" answered":"");d.title=`Question ${i+1}`;d.addEventListener("click",()=>{current=i;renderQuestion();startTimer();});dots.appendChild(d);});
}
function selectAnswer(i){if(quizFinished||answers[current]!==null)return;answers[current]=i;playTone(i===quiz[current].answer?740:250);renderQuestion();}
function startTimer(){clearInterval(timerInterval);seconds=CONFIG.timePerQuestion;updateTimer();timerInterval=setInterval(()=>{seconds--;updateTimer();if(seconds<=0){clearInterval(timerInterval);if(current<quiz.length-1){current++;renderQuestion();startTimer();}else finishQuiz();}},1000);}
function updateTimer(){const m=String(Math.floor(seconds/60)).padStart(2,"0"),s=String(seconds%60).padStart(2,"0");$("timer").textContent=`${m}:${s}`;}
function moveToNextQuestion(){if(current<quiz.length-1){current++;renderQuestion();startTimer();}else finishQuiz();}
function moveToPreviousQuestion(){if(current>0){current--;renderQuestion();startTimer();}}
function finishQuiz(){
 if(quizFinished)return;quizFinished=true;clearInterval(timerInterval);recordStudySession();
 let correct=0,wrong=0,skipped=0;answers.forEach((a,i)=>{if(a===null)skipped++;else if(a===quiz[i].answer)correct++;else wrong++;});
 const scheme=FW_SCORING[exam]||{correct:0,wrong:0};pointsEarned=scheme.correct===0?0:correct*scheme.correct+wrong*scheme.wrong;
 if(scheme.correct!==0)savePoints();
 const score=pointsEarned;
 $("scoreValue").textContent=score;$("scoreTotal").textContent=scheme.correct===0?"Scoring requires the exact recruitment notification":`Correct: +${scheme.correct} · Incorrect: ${scheme.wrong}`;
 $("correctValue").textContent=correct;$("wrongValue").textContent=wrong;$("skippedValue").textContent=skipped;
 $("accuracyValue").textContent=`${quiz.length?Math.round(correct/quiz.length*100):0}%`;
 $("resultTitle").textContent=correct===quiz.length?"Outstanding, Warrior!":"Challenge completed!";
 $("resultSubtitle").textContent=`You completed ${quiz.length} questions. Keep training consistently.`;
 createReview();showPage("resultPage");
}
function createReview(){
 const list=$("reviewList");list.innerHTML="";
 quiz.forEach((q,i)=>{
  const item=document.createElement("div");item.className="review-item";
  const opts=language==="hi"?q.hiOptions:q.enOptions;
  const question=document.createElement("b");question.textContent=`Q${i+1}. ${language==="hi"?q.hi:q.en}`;item.appendChild(question);
  const your=document.createElement("p");your.textContent="Your answer: "+(answers[i]===null?"Skipped":opts[answers[i]]);item.appendChild(your);
  const correct=document.createElement("p");correct.className="review-correct";correct.textContent="Correct answer: "+opts[q.answer];item.appendChild(correct);
  const why=document.createElement("p");why.textContent="Explanation: "+(q.why||"Not yet available.");item.appendChild(why);
  if(q.solution){const sol=document.createElement("p");sol.textContent="Step-by-step solution: "+q.solution;item.appendChild(sol);}
  if(q.steps&&q.steps.length){const ol=document.createElement("ol");q.steps.forEach(s=>{const li=document.createElement("li");li.textContent=s;ol.appendChild(li);});item.appendChild(ol);}
  if(q.formula){const f=document.createElement("p");f.textContent="Formula / concept: "+q.formula;item.appendChild(f);}
  list.appendChild(item);
 });
 list.classList.add("hidden");
}
function initializeButtons(){
 $("examSearch").addEventListener("input",e=>filterExamCards(e.target.value));
 $("clearExamSearch").addEventListener("click",()=>{$("examSearch").value="";filterExamCards("");$("examSearch").focus();});
 $("beginBtn").addEventListener("click",()=>showPage("homePage"));
 $("brandHome").addEventListener("click",e=>{e.preventDefault();showPage("homePage");});
 $("setupBack").addEventListener("click",()=>showPage("homePage"));
 $("startQuizBtn").addEventListener("click",startQuiz);
 $("nextBtn").addEventListener("click",moveToNextQuestion);$("prevBtn").addEventListener("click",moveToPreviousQuestion);
 $("quitQuizBtn").addEventListener("click",()=>{if(confirm("Exit this challenge? Your study time will be saved.")){clearInterval(timerInterval);recordStudySession();showPage("setupPage");}});
 $("reviewBtn").addEventListener("click",()=>$("reviewList").classList.toggle("hidden"));
 $("retryBtn").addEventListener("click",()=>showPage("setupPage"));
 $("countOptions").addEventListener("click",e=>{const b=e.target.closest("[data-count]");if(!b)return;count=b.dataset.count==="all"?"all":Number(b.dataset.count);document.querySelectorAll("#countOptions .choice").forEach(x=>x.classList.toggle("active",x===b));});
 $("languageOptions").addEventListener("click",e=>{const b=e.target.closest("[data-language]");if(!b)return;language=b.dataset.language;document.querySelectorAll("#languageOptions .choice").forEach(x=>x.classList.toggle("active",x===b));});
 document.querySelectorAll(".mode-card[data-mode]").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;document.querySelectorAll(".mode-card[data-mode]").forEach(x=>x.classList.toggle("active",x===b));}));
 if($("soundToggle")){ $("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("soundToggle").textContent=soundOn?"🔊":"🔇";$("soundToggle").setAttribute("aria-label",soundOn?"Turn sound off":"Turn sound on");$("soundToggle").title=soundOn?"Sound on":"Sound off";if(soundOn)playTone(700);}); }
}
function initializeApp(){initializeExamCards();initializeButtons();updateTotalPoints();renderStudyStats();renderProgressDashboard();$("year").textContent=new Date().getFullYear();showPage("introPage");console.log("Future Warrior loaded. Question bank:",QUESTION_BANK.length);}
// Opening splash: short branded transition before the intro screen is available.
window.addEventListener("load",()=>{const splash=document.getElementById("appSplash");if(!splash)return;window.setTimeout(()=>splash.classList.add("is-hidden"),3000);window.setTimeout(()=>splash.remove(),3450);},{once:true});
/* =========================
   VERIFIED-STYLE ORIGINAL PRACTICE STARTER PACK
   These are original practice questions, NOT labelled as PYQs.
   5 questions per NEET UG and CAT subject to make topic practice usable.
========================= */
addQuestions("NEET UG", "Physics", [
{topic:"Units and Measurements",hi:"किस भौतिक राशि का SI मात्रक पास्कल है?",en:"Which physical quantity has pascal as its SI unit?",hiOptions:["बल","दाब","ऊर्जा","शक्ति"],enOptions:["Force","Pressure","Energy","Power"],answer:1,why:"दाब = बल/क्षेत्रफल और इसका SI मात्रक पास्कल है।"},
{topic:"Kinematics",hi:"समान त्वरण से विराम से चलती वस्तु का वेग 4 s में 20 m/s हो जाता है। त्वरण कितना है?",en:"An object starts from rest and reaches 20 m/s in 4 s. What is its acceleration?",hiOptions:["4 m/s²","5 m/s²","8 m/s²","10 m/s²"],enOptions:["4 m/s²","5 m/s²","8 m/s²","10 m/s²"],answer:1,why:"a = (v-u)/t = (20-0)/4 = 5 m/s²."},
{topic:"Laws of Motion",hi:"न्यूटन का तीसरा नियम किससे संबंधित है?",en:"Newton’s third law is related to which concept?",hiOptions:["जड़त्व","क्रिया और प्रतिक्रिया","संवेग संरक्षण","ऊर्जा संरक्षण"],enOptions:["Inertia","Action and reaction","Conservation of momentum","Conservation of energy"],answer:1,why:"हर क्रिया के बराबर और विपरीत दिशा में प्रतिक्रिया होती है।"},
{topic:"Work, Energy and Power",hi:"यदि बल और विस्थापन परस्पर लंबवत हों, तो किया गया कार्य कितना होगा?",en:"If force is perpendicular to displacement, what is the work done?",hiOptions:["अधिकतम","शून्य","ऋणात्मक अनंत","बल के बराबर"],enOptions:["Maximum","Zero","Negative infinity","Equal to force"],answer:1,why:"W = Fs cos 90° = 0."},
{topic:"Current Electricity",hi:"ओम के नियम के अनुसार स्थिर ताप पर V/I का मान क्या होता है?",en:"According to Ohm’s law, at constant temperature, what does V/I equal?",hiOptions:["धारा","प्रतिरोध","शक्ति","आवेश"],enOptions:["Current","Resistance","Power","Charge"],answer:1,why:"V = IR, इसलिए V/I = R यानी प्रतिरोध।"}
]);
addQuestions("NEET UG", "Chemistry", [
{topic:"Some Basic Concepts",hi:"एक मोल में कणों की संख्या लगभग कितनी होती है?",en:"Approximately how many particles are present in one mole?",hiOptions:["6.022 × 10²³","3.011 × 10²³","9.8 × 10²³","1.6 × 10⁻¹⁹"],enOptions:["6.022 × 10²³","3.011 × 10²³","9.8 × 10²³","1.6 × 10⁻¹⁹"],answer:0,why:"एक मोल में एवोगैड्रो संख्या 6.022 × 10²³ कण होते हैं।"},
{topic:"Atomic Structure",hi:"परमाणु क्रमांक किसके बराबर होता है?",en:"Atomic number is equal to the number of what?",hiOptions:["न्यूट्रॉन","प्रोटॉन","प्रोटॉन + न्यूट्रॉन","कक्षाएँ"],enOptions:["Neutrons","Protons","Protons + neutrons","Shells"],answer:1,why:"परमाणु क्रमांक नाभिक में प्रोटॉनों की संख्या है।"},
{topic:"Chemical Bonding",hi:"NaCl में मुख्यतः किस प्रकार का बंध होता है?",en:"What type of bond is mainly present in NaCl?",hiOptions:["सहसंयोजक","आयनिक","धात्विक","हाइड्रोजन"],enOptions:["Covalent","Ionic","Metallic","Hydrogen"],answer:1,why:"सोडियम इलेक्ट्रॉन देता है और क्लोरीन ग्रहण करता है, जिससे आयनिक बंध बनता है।"},
{topic:"Equilibrium",hi:"शुद्ध जल का pH 25°C पर लगभग कितना होता है?",en:"What is the approximate pH of pure water at 25°C?",hiOptions:["1","5","7","14"],enOptions:["1","5","7","14"],answer:2,why:"25°C पर शुद्ध जल उदासीन होता है और उसका pH लगभग 7 है।"},
{topic:"Organic Chemistry",hi:"एल्केन का सामान्य सूत्र क्या है?",en:"What is the general formula of alkanes?",hiOptions:["CₙH₂ₙ","CₙH₂ₙ₊₂","CₙH₂ₙ₋₂","CₙHₙ"],enOptions:["CₙH₂ₙ","CₙH₂ₙ₊₂","CₙH₂ₙ₋₂","CₙHₙ"],answer:1,why:"खुली शृंखला वाले संतृप्त हाइड्रोकार्बन का सामान्य सूत्र CₙH₂ₙ₊₂ है।"}
]);
addQuestions("NEET UG", "Botany", [
{topic:"Cell Biology",hi:"कोशिका का ‘पावरहाउस’ किसे कहा जाता है?",en:"Which organelle is called the powerhouse of the cell?",hiOptions:["राइबोसोम","माइटोकॉन्ड्रिया","गॉल्जी बॉडी","लाइसोसोम"],enOptions:["Ribosome","Mitochondrion","Golgi body","Lysosome"],answer:1,why:"माइटोकॉन्ड्रिया में कोशिकीय श्वसन द्वारा ATP बनता है।"},
{topic:"Plant Kingdom",hi:"ब्रायोफाइट्स को सामान्यतः क्या कहा जाता है?",en:"Bryophytes are commonly known as what?",hiOptions:["पादप जगत के उभयचर","नग्नबीजी","आवृतबीजी","फूलदार पौधे"],enOptions:["Amphibians of the plant kingdom","Gymnosperms","Angiosperms","Flowering plants"],answer:0,why:"इनका निषेचन जल पर निर्भर करता है, इसलिए इन्हें पादप जगत के उभयचर कहते हैं।"},
{topic:"Photosynthesis",hi:"प्रकाश संश्लेषण में मुक्त होने वाली ऑक्सीजन का स्रोत क्या है?",en:"What is the source of oxygen released during photosynthesis?",hiOptions:["कार्बन डाइऑक्साइड","जल","ग्लूकोज","क्लोरोफिल"],enOptions:["Carbon dioxide","Water","Glucose","Chlorophyll"],answer:1,why:"प्रकाश अभिक्रिया में जल के प्रकाश अपघटन से ऑक्सीजन निकलती है।"},
{topic:"Plant Anatomy",hi:"जाइलम का मुख्य कार्य क्या है?",en:"What is the main function of xylem?",hiOptions:["भोजन का परिवहन","जल और खनिजों का परिवहन","हार्मोन बनाना","बीज बनाना"],enOptions:["Transport of food","Transport of water and minerals","Making hormones","Producing seeds"],answer:1,why:"जाइलम जड़ों से जल और खनिजों को पौधे के अन्य भागों तक पहुँचाता है।"},
{topic:"Genetics",hi:"मेंडल ने अपने प्रसिद्ध प्रयोग किस पौधे पर किए?",en:"On which plant did Mendel conduct his famous experiments?",hiOptions:["गेहूँ","मटर","मक्का","सरसों"],enOptions:["Wheat","Pea","Maize","Mustard"],answer:1,why:"ग्रेगर मेंडल ने मटर के पौधों पर वंशागति के प्रयोग किए।"}
]);
addQuestions("NEET UG", "Zoology", [
{topic:"Animal Kingdom",hi:"स्पंज किस संघ से संबंधित हैं?",en:"Sponges belong to which phylum?",hiOptions:["Cnidaria","Porifera","Annelida","Mollusca"],enOptions:["Cnidaria","Porifera","Annelida","Mollusca"],answer:1,why:"स्पंज में शरीर पर अनेक सूक्ष्म छिद्र होते हैं; ये Porifera संघ के सदस्य हैं।"},
{topic:"Human Physiology",hi:"मानव हृदय में कितने कक्ष होते हैं?",en:"How many chambers are present in the human heart?",hiOptions:["दो","तीन","चार","पाँच"],enOptions:["Two","Three","Four","Five"],answer:2,why:"मानव हृदय में दो आलिंद और दो निलय होते हैं।"},
{topic:"Breathing",hi:"मानव फेफड़ों में गैसों का आदान-प्रदान मुख्यतः कहाँ होता है?",en:"Where does gas exchange mainly occur in human lungs?",hiOptions:["श्वासनली","कंठ","वायुकोष्ठों (alveoli) में","डायाफ्राम"],enOptions:["Trachea","Larynx","Alveoli","Diaphragm"],answer:2,why:"एल्वियोली की पतली दीवारों के पार ऑक्सीजन और कार्बन डाइऑक्साइड का आदान-प्रदान होता है।"},
{topic:"Excretion",hi:"वृक्क की संरचनात्मक और क्रियात्मक इकाई क्या है?",en:"What is the structural and functional unit of the kidney?",hiOptions:["न्यूरॉन","नेफ्रॉन","एल्वियोलस","विलस"],enOptions:["Neuron","Nephron","Alveolus","Villus"],answer:1,why:"नेफ्रॉन रक्त का निस्यंदन और मूत्र निर्माण करता है।"},
{topic:"Evolution",hi:"प्राकृतिक चयन का सिद्धांत किस वैज्ञानिक से जुड़ा है?",en:"The theory of natural selection is associated with which scientist?",hiOptions:["ग्रेगर मेंडल","चार्ल्स डार्विन","लुई पाश्चर","रॉबर्ट हुक"],enOptions:["Gregor Mendel","Charles Darwin","Louis Pasteur","Robert Hooke"],answer:1,why:"चार्ल्स डार्विन ने प्राकृतिक चयन द्वारा विकास का सिद्धांत प्रस्तुत किया।"}
]);
addQuestions("CAT", "Quantitative Aptitude", [
{topic:"Percentages",hi:"किसी संख्या का 20% = 48 है। संख्या क्या है?",en:"20% of a number is 48. What is the number?",hiOptions:["180","200","220","240"],enOptions:["180","200","220","240"],answer:3,why:"संख्या = 48 × 100 / 20 = 240."},
{topic:"Ratio",hi:"दो संख्याओं का अनुपात 3:5 है और उनका योग 64 है। छोटी संख्या क्या है?",en:"Two numbers are in the ratio 3:5 and their sum is 64. Find the smaller number.",hiOptions:["18","24","30","40"],enOptions:["18","24","30","40"],answer:1,why:"कुल भाग 8; एक भाग 8; छोटी संख्या 3×8 = 24."},
{topic:"Averages",hi:"5 संख्याओं का औसत 18 है। उनका कुल योग कितना है?",en:"The average of 5 numbers is 18. What is their sum?",hiOptions:["23","72","90","108"],enOptions:["23","72","90","108"],answer:2,why:"योग = औसत × संख्या = 18 × 5 = 90."},
{topic:"Time and Work",hi:"A कोई काम 12 दिन में करता है। उसकी एक दिन की कार्य-दर क्या है?",en:"A completes a job in 12 days. What fraction of the job does A complete in one day?",hiOptions:["1/6","1/10","1/12","1/24"],enOptions:["1/6","1/10","1/12","1/24"],answer:2,why:"एक दिन का काम = 1/12."},
{topic:"Algebra",hi:"यदि x + 7 = 19, तो x का मान क्या है?",en:"If x + 7 = 19, what is the value of x?",hiOptions:["10","11","12","13"],enOptions:["10","11","12","13"],answer:2,why:"दोनों पक्षों से 7 घटाने पर x = 12."}
]);
addQuestions("CAT", "Verbal Ability & Reading Comprehension", [
{topic:"Vocabulary",hi:"‘Abundant’ का सबसे निकट अर्थ क्या है?",en:"Choose the closest meaning of ‘abundant’. ",hiOptions:["Scarce","Plentiful","Tiny","Weak"],enOptions:["Scarce","Plentiful","Tiny","Weak"],answer:1,why:"Abundant का अर्थ plentiful यानी प्रचुर मात्रा में होता है।"},
{topic:"Grammar",hi:"सही वाक्य चुनें।",en:"Choose the grammatically correct sentence.",hiOptions:["She have completed the task.","She has completed the task.","She completing the task.","She complete the task yesterday."],enOptions:["She have completed the task.","She has completed the task.","She completing the task.","She complete the task yesterday."],answer:1,why:"Singular subject ‘She’ के साथ present perfect में ‘has’ आता है।"},
{topic:"Para Jumbles",hi:"अनुच्छेद का आरंभ सामान्यतः किस वाक्य से होना चाहिए?",en:"Which sentence is generally most suitable to begin a paragraph?",hiOptions:["उदाहरण देने वाला वाक्य","मुख्य विषय प्रस्तुत करने वाला वाक्य","निष्कर्ष देने वाला वाक्य","पिछले वाक्य का संदर्भ देने वाला वाक्य"],enOptions:["A sentence giving an example","A sentence introducing the main idea","A concluding sentence","A sentence referring to a previous sentence"],answer:1,why:"आरंभिक वाक्य सामान्यतः विषय या केंद्रीय विचार प्रस्तुत करता है।"},
{topic:"Sentence Completion",hi:"Complete करें: Despite the heavy rain, the match ____.",en:"Complete the sentence: Despite the heavy rain, the match ____.",hiOptions:["continued","continuing","continue","has continue"],enOptions:["continued","continuing","continue","has continue"],answer:0,why:"भूतकाल के संदर्भ में ‘continued’ सही verb form है।"},
{topic:"Inference",hi:"किसी passage से inference निकालते समय किस पर भरोसा करना चाहिए?",en:"When drawing an inference from a passage, what should you rely on?",hiOptions:["अपनी निजी राय","बाहरी जानकारी","passage में दिए संकेत और तथ्य","शीर्षक मात्र"],enOptions:["Personal opinion","Outside information","Clues and facts in the passage","The title alone"],answer:2,why:"सही inference passage के प्रमाण और संकेतों पर आधारित होता है।"}
]);
addQuestions("CAT", "Data Interpretation", [
{topic:"Tables",hi:"एक दुकान ने सोमवार को 20 और मंगलवार को 30 वस्तुएँ बेचीं। कुल बिक्री कितनी हुई?",en:"A shop sold 20 items on Monday and 30 on Tuesday. What was the total?",hiOptions:["40","45","50","60"],enOptions:["40","45","50","60"],answer:2,why:"कुल बिक्री = 20 + 30 = 50 वस्तुएँ।"},
{topic:"Data Interpretation",hi:"किसी समूह में 40% विद्यार्थी लड़कियाँ हैं। कुल 200 विद्यार्थी हैं। लड़कियों की संख्या कितनी है?",en:"Girls make up 40% of a group of 200 students. How many girls are there?",hiOptions:["60","70","80","90"],enOptions:["60","70","80","90"],answer:2,why:"200 का 40% = 80."},
{topic:"Charts",hi:"बार चार्ट मुख्यतः किसकी तुलना के लिए उपयोगी है?",en:"A bar chart is primarily useful for comparing what?",hiOptions:["श्रेणियों के मान","केवल भौगोलिक दूरी","रासायनिक सूत्र","व्याकरण नियम"],enOptions:["Values across categories","Only geographical distances","Chemical formulae","Grammar rules"],answer:0,why:"बार चार्ट अलग-अलग श्रेणियों के संख्यात्मक मानों की तुलना दिखाता है।"},
{topic:"Percent Change",hi:"किसी मान में 100 से 120 की वृद्धि हुई। प्रतिशत वृद्धि कितनी है?",en:"A value increases from 100 to 120. What is the percentage increase?",hiOptions:["10%","15%","20%","25%"],enOptions:["10%","15%","20%","25%"],answer:2,why:"वृद्धि 20 है; 20/100 × 100 = 20%."},
{topic:"Averages",hi:"चार महीनों की बिक्री 10, 20, 30 और 40 है। औसत बिक्री कितनी है?",en:"Sales over four months are 10, 20, 30 and 40. Find the average.",hiOptions:["20","25","30","35"],enOptions:["20","25","30","35"],answer:1,why:"औसत = (10+20+30+40)/4 = 25."}
]);
addQuestions("CAT", "Logical Reasoning", [
{topic:"Arrangements",hi:"A, B के बाएँ बैठा है और B, C के बाएँ। बाएँ से दाएँ सही क्रम क्या है?",en:"A sits to the left of B, and B sits to the left of C. What is the order from left to right?",hiOptions:["C, B, A","A, B, C","B, A, C","A, C, B"],enOptions:["C, B, A","A, B, C","B, A, C","A, C, B"],answer:1,why:"दी गई शर्तों के अनुसार A, फिर B, फिर C होगा।"},
{topic:"Number Series",hi:"श्रृंखला पूरी करें: 2, 4, 8, 16, __",en:"Complete the series: 2, 4, 8, 16, __",hiOptions:["20","24","30","32"],enOptions:["20","24","30","32"],answer:3,why:"हर पद पिछले पद का दोगुना है; अगला पद 32 है।"},
{topic:"Coding-Decoding",hi:"यदि CAT को DBU लिखा जाए, तो DOG कैसे लिखा जाएगा?",en:"If CAT is coded as DBU, how is DOG coded?",hiOptions:["EPH","EOG","FPH","DPH"],enOptions:["EPH","EOG","FPH","DPH"],answer:0,why:"हर अक्षर को वर्णमाला में एक स्थान आगे बढ़ाया गया है।"},
{topic:"Syllogisms",hi:"कथन: सभी गुलाब फूल हैं। निष्कर्ष: सभी गुलाब फूल हैं।",en:"Statement: All roses are flowers. Conclusion: All roses are flowers. Does the conclusion follow?",hiOptions:["हाँ","नहीं","अनिश्चित","विरोधाभास"],enOptions:["Yes","No","Cannot be determined","Contradiction"],answer:0,why:"निष्कर्ष कथन को सीधे दोहराता है, इसलिए निश्चित रूप से सही है।"},
{topic:"Direction Sense",hi:"एक व्यक्ति उत्तर की ओर 5 km चलता है, फिर दाएँ मुड़कर 3 km चलता है। अब वह प्रारंभिक बिंदु से किस दिशा में है?",en:"A person walks 5 km north, then turns right and walks 3 km. In which direction is the person from the starting point?",hiOptions:["उत्तर-पश्चिम","उत्तर-पूर्व","दक्षिण-पूर्व","दक्षिण-पश्चिम"],enOptions:["North-west","North-east","South-east","South-west"],answer:1,why:"उत्तर की ओर चलने के बाद दायाँ मोड़ पूर्व की ओर होता है; स्थिति उत्तर-पूर्व में है।"}
]);


// Start only after all built-in and starter-pack questions have been loaded.
initializeApp();


/* Free, browser-native PWA installation. No account, API or billing required. */
(function setupPwaInstall(){
 let deferredPrompt=null;
 const button=document.getElementById("installAppBtn");
 if(!button)return;
 const isInstalled=()=>window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
 const hide=()=>{button.hidden=true;};
 if(isInstalled()){hide();return;}
 window.addEventListener("beforeinstallprompt",event=>{
   event.preventDefault();deferredPrompt=event;button.hidden=false;
 });
 button.addEventListener("click",async()=>{
   if(!deferredPrompt)return;
   deferredPrompt.prompt();
   try{await deferredPrompt.userChoice;}catch(err){console.warn("Install prompt closed",err);}
   deferredPrompt=null;hide();
 });
 window.addEventListener("appinstalled",()=>{deferredPrompt=null;hide();});
})();
