
/* Navigation is initialized before optional device integrations. */
document.querySelectorAll(".nav-item").forEach(item => item.addEventListener("click", () => {
    const pages = { broadcast: ["broadcastPage", "ระบบกระจายเสียง", "บันทึกเสียงและส่งไปยังจุดที่กำหนด"], devices: ["devicesPage", "จุดกระจายเสียง", "ตรวจสอบสถานะอุปกรณ์กระจายเสียง"], history: ["historyPage", "ประวัติการประกาศ", "ตรวจสอบประวัติการส่งประกาศ"] };
    const selected = pages[item.dataset.page];
    if (!selected) return;
    document.querySelectorAll(".nav-item").forEach(nav => nav.classList.toggle("active", nav === item));
    ["broadcastPage", "devicesPage", "historyPage"].forEach(id => document.getElementById(id).classList.toggle("page-hidden", id !== selected[0]));
    document.getElementById("pageTitle").textContent = selected[1];
    document.getElementById("pageDescription").textContent = selected[2];
}));
/* Static demo login gate */
const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const AUTH_KEY = "st-radio-admin-session";
function syncLogin() {
    const ok = sessionStorage.getItem(AUTH_KEY) === "active";
    loginScreen.hidden = ok;
    document.querySelector(".app").classList.toggle("app-locked", !ok);
}
loginForm.addEventListener("submit", event => {
    event.preventDefault();
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;
    if (username === "admin" && password === "Bnccitconfig") {
        sessionStorage.setItem(AUTH_KEY, "active");
        loginError.textContent = "";
        syncLogin();
    } else {
        loginError.textContent = "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
        document.getElementById("loginPassword").select();
    }
});
const logoutButton = document.createElement("button");
logoutButton.type = "button";
logoutButton.className = "logout-button";
logoutButton.textContent = "ออกจากระบบ";
logoutButton.addEventListener("click", () => { sessionStorage.removeItem(AUTH_KEY); syncLogin(); });
document.querySelector(".topbar").append(logoutButton);
syncLogin();


let mediaRecorder = null;
let audioChunks = [];
let audioBlob = null;

let timerInterval = null;
let seconds = 0;

const recordButton =
    document.getElementById("recordButton");

const stopButton =
    document.getElementById("stopButton");

const sendButton =
    document.getElementById("sendButton");

const audioPreview =
    document.getElementById("audioPreview");

const recordStatus =
    document.getElementById("recordStatus");

const announcementStatus =
    document.getElementById("announcementStatus");

const timer =
    document.getElementById("timer");

const point1 =
    document.getElementById("point1");

const point2 =
    document.getElementById("point2");


/* =========================
   เริ่มบันทึก
========================= */

recordButton.addEventListener(
    "click",
    async () => {

        try {

            const stream =
                await navigator.mediaDevices
                    .getUserMedia({
                        audio: true
                    });


            audioChunks = [];

            audioBlob = null;


            mediaRecorder =
                new MediaRecorder(stream);


            mediaRecorder.ondataavailable =
                (event) => {

                    if (event.data.size > 0) {

                        audioChunks.push(
                            event.data
                        );

                    }

                };


            mediaRecorder.onstop =
                () => {

                    audioBlob =
                        new Blob(
                            audioChunks,
                            {
                                type:
                                    mediaRecorder.mimeType
                            }
                        );


                    const audioURL =
                        URL.createObjectURL(
                            audioBlob
                        );


                    audioPreview.src =
                        audioURL;


                    sendButton.disabled =
                        false;


                    recordStatus.textContent =
                        "🟢 บันทึกเสียงเสร็จแล้ว";

                    announcementStatus.textContent =
                        "🎧 สามารถฟังเสียงตัวอย่างได้";

                };


            mediaRecorder.start();


            recordButton.disabled =
                true;

            stopButton.disabled =
                false;

            sendButton.disabled =
                true;


            recordStatus.textContent =
                "🔴 กำลังบันทึกเสียง...";


            announcementStatus.textContent =
                "🎙️ กำลังบันทึกเสียง";


            startTimer();

        } catch (error) {

            console.error(error);

            alert(
                "ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้ไมโครโฟน"
            );

        }

    }
);


/* =========================
   หยุดบันทึก
========================= */

stopButton.addEventListener(
    "click",
    () => {

        if (
            mediaRecorder &&
            mediaRecorder.state !== "inactive"
        ) {

            mediaRecorder.stop();


            mediaRecorder.stream
                .getTracks()
                .forEach(
                    track => track.stop()
                );

        }


        recordButton.disabled =
            false;

        stopButton.disabled =
            true;


        stopTimer();

    }
);


/* =========================
   Timer
========================= */

function startTimer() {

    seconds = 0;

    timer.textContent =
        "00:00";


    timerInterval =
        setInterval(
            () => {

                seconds++;


                const minutes =
                    Math.floor(
                        seconds / 60
                    );

                const secs =
                    seconds % 60;


                timer.textContent =
                    `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

            },
            1000
        );

}


function stopTimer() {

    clearInterval(
        timerInterval
    );

}


/* =========================
   เลือกจุด
========================= */

point1.addEventListener(
    "change",
    () => {

        point1
            .closest(".point-card")
            .classList.toggle(
                "selected",
                point1.checked
            );

    }
);


point2.addEventListener(
    "change",
    () => {

        point2
            .closest(".point-card")
            .classList.toggle(
                "selected",
                point2.checked
            );

    }
);


/* =================================
   ตั้งค่าระบบ (แก้ 4 ค่านี้ก่อนใช้งาน)
================================= */

const CONFIG = {

    /* MQTT broker (WebSocket Secure) */
    MQTT_URL: "wss://broker.hivemq.com:8884/mqtt",

    /* ต้องตรงกับ BASE ในโค้ด ESP32 และตั้งให้ไม่ซ้ำใคร (ภาษาอังกฤษ/ตัวเลข) */
    BASE_TOPIC: "st-radio-v3-CHANGE-ME",

    /* Supabase Storage (bucket ต้องเป็น public) */
    SUPABASE_URL: "https://uzoetjrzfpsbixpcqwlg.supabase.co",
    SUPABASE_KEY: "sb_publishable_Jw1fmJZfTpntXIoq6vXwqA_cmZ_P5i7",
    SUPABASE_BUCKET: "announcements"

};


/* =================================
   MQTT + สถานะจุดกระจายเสียง
================================= */

const mqttClient = window.mqtt ? mqtt.connect(
    CONFIG.MQTT_URL,
    {
        clientId:
            "web-" + Math.random().toString(16).slice(2, 8),
        reconnectPeriod: 3000
    }
) : { connected: false, on() {}, subscribe() {}, publish() {} };


function setPointStatus(id, state) {

    const text = {
        online: "Online",
        offline: "Offline",
        unknown: "กำลังตรวจสอบ..."
    }[state];

    const color = {
        online: "",
        offline: "#ef4444",
        unknown: "#9ca3af"
    }[state];


    const spans = [];

    const pointInput =
        document.getElementById("point" + id);

    spans.push(
        pointInput
            .closest(".point-card")
            .querySelector(".point-info span")
    );

    /* .device มี 4 อัน: หน้าแรก 2 + หน้าจุดกระจายเสียง 2 */
    document
        .querySelectorAll(".device")
        .forEach((device, index) => {

            if ((index % 2) + 1 === id) {

                spans.push(
                    device.querySelector(".device-info span")
                );

            }

        });


    spans.forEach((span) => {

        span.innerHTML =
            `<i></i> ${span.closest(".point-card") ? text.toUpperCase() : text}`;

        span.querySelector("i").style.background =
            color;

    });


    const detail = document.querySelectorAll(".device-detail");

    if (detail[id - 1]) {

        detail[id - 1].textContent =
            state === "online"
                ? "ESP32 • รอรับคำสั่ง"
                : state === "offline"
                    ? "ESP32 • ไม่ได้เชื่อมต่อ"
                    : "ESP32 • ยังไม่ทราบสถานะ";

    }

}


[1, 2].forEach((id) => setPointStatus(id, "unknown"));


mqttClient.on("connect", () => {

    mqttClient.subscribe(
        `${CONFIG.BASE_TOPIC}/status/+`
    );

});


mqttClient.on("close", () => {

    [1, 2].forEach((id) => setPointStatus(id, "unknown"));

});


mqttClient.on("message", (topic, message) => {

    const id =
        parseInt(topic.split("/").pop(), 10);

    if (id !== 1 && id !== 2) return;

    setPointStatus(
        id,
        message.toString() === "online"
            ? "online"
            : "offline"
    );

});


/* =================================
   แปลงเสียงเป็น WAV 16kHz mono 16-bit
================================= */

async function blobToWav(blob) {

    const arrayBuffer = await blob.arrayBuffer();

    const ctx =
        new (window.AudioContext || window.webkitAudioContext)();

    const decoded =
        await ctx.decodeAudioData(arrayBuffer);

    ctx.close();


    const rate = 16000;

    const offline =
        new OfflineAudioContext(
            1,
            Math.ceil(decoded.duration * rate),
            rate
        );

    const source = offline.createBufferSource();

    source.buffer = decoded;

    source.connect(offline.destination);

    source.start();


    const rendered = await offline.startRendering();

    return encodeWav(
        rendered.getChannelData(0),
        rate
    );

}


function encodeWav(samples, rate) {

    const buffer =
        new ArrayBuffer(44 + samples.length * 2);

    const view = new DataView(buffer);

    const writeText = (offset, text) => {

        for (let i = 0; i < text.length; i++) {

            view.setUint8(offset + i, text.charCodeAt(i));

        }

    };

    writeText(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeText(8, "WAVE");
    writeText(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeText(36, "data");
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;

    for (let i = 0; i < samples.length; i++) {

        const s =
            Math.max(-1, Math.min(1, samples[i]));

        view.setInt16(
            offset,
            s < 0 ? s * 0x8000 : s * 0x7fff,
            true
        );

        offset += 2;

    }

    return new Blob([view], { type: "audio/wav" });

}


/* =================================
   อัปโหลดไป Supabase Storage
================================= */

async function uploadAudio(wavBlob) {

    const fileName =
        `announce-${Date.now()}.wav`;

    const response = await fetch(
        `${CONFIG.SUPABASE_URL}/storage/v1/object/${CONFIG.SUPABASE_BUCKET}/${fileName}`,
        {
            method: "POST",
            headers: {
                apikey: CONFIG.SUPABASE_KEY,
                /* key แบบใหม่ (sb_publishable_...) ส่งเฉพาะ apikey; key แบบเก่า (anon JWT) ต้องส่ง Authorization ด้วย */
                ...(CONFIG.SUPABASE_KEY.startsWith("sb_")
                    ? {}
                    : { Authorization: `Bearer ${CONFIG.SUPABASE_KEY}` }),
                "Content-Type": "audio/wav"
            },
            body: wavBlob
        }
    );

    if (!response.ok) {

        throw new Error(
            "อัปโหลดเสียงไม่สำเร็จ: " +
            await response.text()
        );

    }

    return `${CONFIG.SUPABASE_URL}/storage/v1/object/public/${CONFIG.SUPABASE_BUCKET}/${fileName}`;

}


/* =================================
   ประวัติการประกาศ
================================= */

function addHistory(targets, url) {

    const time =
        new Date().toLocaleString("th-TH");

    ["history", "fullHistory"].forEach((id) => {

        const box = document.getElementById(id);

        const empty = box.querySelector(".empty-history");

        if (empty) empty.remove();


        const item = document.createElement("div");

        item.className = "history-item";

        const label = document.createElement("div");

        label.textContent =
            `${time} • จุดที่ ${targets.join(", ")}`;

        const audio = document.createElement("audio");

        audio.controls = true;
        audio.src = url;
        audio.style.width = "100%";

        item.append(label, audio);

        box.prepend(item);

    });

}


/* =========================
   ส่งเสียง
========================= */

sendButton.addEventListener(
    "click",
    async () => {

        if (!audioBlob) {

            alert("กรุณาบันทึกเสียงก่อน");

            return;

        }


        const targets = [];

        if (point1.checked) targets.push(1);

        if (point2.checked) targets.push(2);


        if (targets.length === 0) {

            alert("กรุณาเลือกจุดกระจายเสียง");

            return;

        }


        if (!mqttClient.connected) {

            alert("ยังเชื่อมต่อระบบสื่อสารไม่ได้ กรุณาลองใหม่");

            return;

        }


        sendButton.disabled = true;

        try {

            announcementStatus.textContent =
                "⚙️ กำลังแปลงเสียง...";

            const wavBlob =
                await blobToWav(audioBlob);


            announcementStatus.textContent =
                "☁️ กำลังอัปโหลด...";

            const url =
                await uploadAudio(wavBlob);


            announcementStatus.textContent =
                "📤 กำลังส่งคำสั่ง...";

            mqttClient.publish(
                `${CONFIG.BASE_TOPIC}/cmd`,
                JSON.stringify({ targets, url })
            );


            addHistory(targets, url);

            announcementStatus.textContent =
                "✅ ส่งประกาศสำเร็จ";

        } catch (error) {

            console.error(error);

            announcementStatus.textContent =
                "❌ ส่งประกาศไม่สำเร็จ";

            alert(error.message);

        }

        sendButton.disabled = false;

    }
);


/* =================================
   SIDEBAR NAVIGATION
================================= */

const navItems =
    document.querySelectorAll(".nav-item");

const broadcastPage =
    document.getElementById("broadcastPage");

const devicesPage =
    document.getElementById("devicesPage");

const historyPage =
    document.getElementById("historyPage");

const pageTitle =
    document.getElementById("pageTitle");

const pageDescription =
    document.getElementById("pageDescription");


navItems.forEach((item) => {

    item.addEventListener("click", () => {

        const page =
            item.dataset.page;


        /* =========================
           ACTIVE MENU
        ========================= */

        navItems.forEach((nav) => {

            nav.classList.remove("active");

        });

        item.classList.add("active");


        /* =========================
           HIDE ALL PAGE
        ========================= */

        broadcastPage.classList.add("page-hidden");

        devicesPage.classList.add("page-hidden");

        historyPage.classList.add("page-hidden");


        /* =========================
           BROADCAST
        ========================= */

        if (page === "broadcast") {

            broadcastPage.classList.remove(
                "page-hidden"
            );

            pageTitle.textContent =
                "ระบบกระจายเสียง";

            pageDescription.textContent =
                "บันทึกเสียงและส่งไปยังจุดที่กำหนด";

        }


        /* =========================
           DEVICES
        ========================= */

        if (page === "devices") {

            devicesPage.classList.remove(
                "page-hidden"
            );

            pageTitle.textContent =
                "จุดกระจายเสียง";

            pageDescription.textContent =
                "ตรวจสอบสถานะอุปกรณ์กระจายเสียง";

        }


        /* =========================
           HISTORY
        ========================= */

        if (page === "history") {

            historyPage.classList.remove(
                "page-hidden"
            );

            pageTitle.textContent =
                "ประวัติการประกาศ";

            pageDescription.textContent =
                "ตรวจสอบประวัติการส่งประกาศ";

        }

    });

});

/* UX extras: persistent history, filtering and live connection indicator */
const historySearch = document.createElement("input");
historySearch.type = "search";
historySearch.placeholder = "ค้นหาประวัติประกาศ...";
historySearch.setAttribute("aria-label", "ค้นหาประวัติประกาศ");
historySearch.className = "history-search";
const historyHeading = document.querySelector("#historyPage .card-title");
if (historyHeading) historyHeading.insertAdjacentElement("afterend", historySearch);
historySearch.addEventListener("input", () => {
    document.querySelectorAll("#fullHistory .history-item").forEach(item => {
        item.hidden = !item.textContent.toLowerCase().includes(historySearch.value.toLowerCase());
    });
});

const connectionBadge = document.querySelector(".top-status");
function showConnection(connected) {
    if (!connectionBadge) return;
    connectionBadge.innerHTML = `<span class="status-dot"></span>${connected ? "ระบบออนไลน์" : "กำลังเชื่อมต่อ"}`;
    connectionBadge.classList.toggle("is-offline", !connected);
}
mqttClient.on("connect", () => showConnection(true));
mqttClient.on("offline", () => showConnection(false));
mqttClient.on("close", () => showConnection(false));

const extraStyles = document.createElement("style");
extraStyles.textContent = `.history-search{width:100%;margin:-5px 0 14px;padding:11px 13px;border:1px solid #e2e8f1;border-radius:11px;background:#fbfcfe;color:#263650;outline:none}.history-search:focus{border-color:#8da9ff;box-shadow:0 0 0 3px #4778fa18}.history-item[hidden]{display:none}.top-status.is-offline{color:#a16207;background:#fffbeb;border-color:#f5e4ba}.top-status.is-offline .status-dot{background:#e8a92d;box-shadow:0 0 0 4px #e8a92d20}`;
document.head.appendChild(extraStyles);


