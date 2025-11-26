const eyeLeft = document.getElementById("eyeLeft").querySelector(".shape");
const eyeRight = document.getElementById("eyeRight").querySelector(".shape");
const ball = document.getElementById("ball");

const pet = document.querySelector(".pet");
const eyeBoxLeft = document.getElementById("eyeLeft");
const eyeBoxRight = document.getElementById("eyeRight");

let isSleeping = false;
let lastActivity = Date.now();
let ballInterval;

/* دنبال موس بودن چشم‌ها */
document.addEventListener("mousemove", (e) => {
    lastActivity = Date.now();
    if (isSleeping) return;

    [eyeBoxLeft, eyeBoxRight].forEach(eye => {
        const rect = eye.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / 20;
        const dy = (e.clientY - cy) / 20;
        eye.querySelector(".shape").style.transform = `translate(${dx}px, ${dy}px)`;
    });
});

/* تنظیم حالت احساسی */
function setEmotion(type) {
    eyeLeft.className = "shape";
    eyeRight.className = "shape";
    if (type) {
        eyeLeft.classList.add(type);
        eyeRight.classList.add(type);
    }
}

/* خواب طولانی‌تر */
function sleep() {
    isSleeping = true;
    eyeBoxLeft.classList.add("sleep");
    eyeBoxRight.classList.add("sleep");

    setTimeout(() => wakeUp(), 25000); // 25 ثانیه خواب
}

/* بیداری */
function wakeUp() {
    isSleeping = false;
    eyeBoxLeft.classList.remove("sleep");
    eyeBoxRight.classList.remove("sleep");
}

/* حالت تنهایی → 2 دقیقه */
setInterval(() => {
    if (!isSleeping && Date.now() - lastActivity > 120000) { // 2 دقیقه
        startPingPong();
        lastActivity = Date.now();
    }
}, 2000);

/* دمو احساسات */
setTimeout(() => setEmotion("happy"), 2000);
setTimeout(() => setEmotion("angry"), 5000);
setTimeout(() => setEmotion("sad"), 8000);
setTimeout(() => sleep(), 11000);

/* واکنش به کلیک */
document.addEventListener("click", () => {
    lastActivity = Date.now();
    setEmotion("happy");

    const sfx = document.getElementById("happySound");
    sfx.volume = 0.5;
    sfx.play();

    const duration = 300;
    const steps = 6;
    let step = 0;

    const interval = setInterval(() => {
        const factor = Math.sin((step / steps) * Math.PI);
        eyeLeft.style.transform = `translate(${5 * factor}px, ${-5 * factor}px) scaleY(${1 - 0.1 * factor})`;
        eyeRight.style.transform = `translate(${-5 * factor}px, ${5 * factor}px) scaleY(${1 - 0.1 * factor})`;
        step++;
        if (step > steps) {
            clearInterval(interval);
            eyeLeft.style.transform = "translate(0,0) scaleY(1)";
            eyeRight.style.transform = "translate(0,0) scaleY(1)";
            setEmotion(null);
        }
    }, duration / steps);
});

/* توپ با زاویه رندم و برخورد واقعی */
function startPingPong() {
    ball.style.display = "block";
    setEmotion("playing");

    const petRect = pet.getBoundingClientRect();
    const eyeLeftRect = eyeBoxLeft.getBoundingClientRect();
    const eyeRightRect = eyeBoxRight.getBoundingClientRect();

    let x = 20 + Math.random() * 40;
    let y = 30 + Math.random() * 40;
    let dx = (Math.random() * 2 + 0.8) * (Math.random() < 0.5 ? 1 : -1);
    let dy = (Math.random() * 2 + 0.8) * (Math.random() < 0.5 ? 1 : -1);

    ballInterval = setInterval(() => {
        let px = (x/100)*petRect.width;
        let py = (y/100)*petRect.height;

        if (px <= 10) dx = Math.abs(dx) * (0.8 + Math.random()*0.4);
        if (px >= petRect.width - 10) dx = -Math.abs(dx) * (0.8 + Math.random()*0.4);

        if (px + 10 >= eyeLeftRect.left - petRect.left && px <= eyeLeftRect.right - petRect.left &&
            py + 10 >= eyeLeftRect.top - petRect.top && py <= eyeLeftRect.bottom - petRect.top) {
            dx = Math.abs(dx) * (0.8 + Math.random()*0.4);
            dy = -dy * (0.8 + Math.random()*0.4);
        }
        if (px + 10 >= eyeRightRect.left - petRect.left && px <= eyeRightRect.right - petRect.left &&
            py + 10 >= eyeRightRect.top - petRect.top && py <= eyeRightRect.bottom - petRect.top) {
            dx = -Math.abs(dx) * (0.8 + Math.random()*0.4);
            dy = -dy * (0.8 + Math.random()*0.4);
        }

        if (py <= 0) dy = Math.abs(dy) * (0.8 + Math.random()*0.4);
        if (py >= petRect.height - 20) dy = -Math.abs(dy) * (0.8 + Math.random()*0.4);

        x += dx;
        y += dy;
        ball.style.left = x + "%";
        ball.style.top = y + "%";
    }, 16);

    setTimeout(() => {
        clearInterval(ballInterval);
        ball.style.display = "none";
        setEmotion(null);
    }, 30000);

    document.getElementById("playSound").play();
}

/* دستورات صوتی */
if ('webkitSpeechRecognition' in window) {
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'fa-IR';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript.trim();
        console.log("شنیده شد:", transcript);

        lastActivity = Date.now();

        if (transcript.includes("خوشحال")) {
            setEmotion("happy");
            document.getElementById("happySound").play();
        } else if (transcript.includes("ناراحت")) {
            setEmotion("sad");
        } else if (transcript.includes("عصبانی")) {
            setEmotion("angry");
        } else if (transcript.includes("بیدار شو")) {
            wakeUp();
        } else if (transcript.includes("خواب")) {
            sleep();
        }
    };

    recognition.start();
} else {
    console.warn("Speech Recognition پشتیبانی نمی‌شود");
}
