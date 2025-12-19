// DOM Elements
const minutesInput = document.getElementById('minutes');
const secondsInput = document.getElementById('seconds');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resetBtn = document.getElementById('resetBtn');
const statusText = document.getElementById('status');
const countdownWindowInfo = document.getElementById('countdownWindow');
const openNewTabBtn = document.getElementById('openNewTab');

// State
let countdownWindow = null;
let isRunning = false;
let displayReady = false;
let pendingStart = null;

// BroadcastChannel untuk komunikasi antar tab
const channel = new BroadcastChannel('timer_channel');

// Event Listeners
startBtn.addEventListener('click', startTimer);
stopBtn.addEventListener('click', stopTimer);
resetBtn.addEventListener('click', resetTimer);
openNewTabBtn.addEventListener('click', openCountdownTab);

// Enter key support
minutesInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') startTimer();
});

secondsInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') startTimer();
});

// Initialize
updateStatus('Siap');

function startTimer() {
    const minutes = parseInt(minutesInput.value) || 0;
    const seconds = parseInt(secondsInput.value) || 0;
    
    if (minutes === 0 && seconds === 0) {
        alert('Masukkan waktu yang valid!');
        return;
    }

    const totalSeconds = minutes * 60 + seconds;

    // Buka tab countdown jika belum dibuka
    if (!countdownWindow || countdownWindow.closed) {
        displayReady = false;
        openCountdownTab();
        // Simpan pending start
        pendingStart = totalSeconds;
        updateStatus('Membuka tab countdown...');
        
        // Timeout fallback jika display tidak ready dalam 2 detik
        setTimeout(() => {
            if (pendingStart !== null && !displayReady) {
                sendStart(pendingStart);
                pendingStart = null;
            }
        }, 2000);
    } else {
        // Tab sudah terbuka, langsung start
        sendStart(totalSeconds);
    }

    isRunning = true;
    updateButtons();
}

function sendStart(totalSeconds) {
    // Kirim perintah start ke tab countdown
    channel.postMessage({
        type: 'START',
        totalSeconds: totalSeconds
    });
    updateStatus('Berjalan');
}

function stopTimer() {
    channel.postMessage({ type: 'STOP' });
    isRunning = false;
    updateButtons();
    updateStatus('Dihentikan');
}

function resetTimer() {
    channel.postMessage({ type: 'RESET' });
    isRunning = false;
    updateButtons();
    updateStatus('Siap');
}

function openCountdownTab() {
    countdownWindow = window.open('countdown.html', 'CountdownTimer', 'width=800,height=600');
    countdownWindowInfo.style.display = 'block';
}

function updateButtons() {
    if (isRunning) {
        startBtn.disabled = true;
        stopBtn.disabled = false;
        resetBtn.disabled = false;
    } else {
        startBtn.disabled = false;
        stopBtn.disabled = true;
        resetBtn.disabled = false;
    }
}

function updateStatus(status) {
    statusText.textContent = status;
}

// Listen untuk pesan dari tab countdown
channel.addEventListener('message', (event) => {
    if (event.data.type === 'FINISHED') {
        isRunning = false;
        updateButtons();
        updateStatus('Selesai!');
    } else if (event.data.type === 'STOPPED') {
        isRunning = false;
        updateButtons();
        updateStatus('Dihentikan');
    } else if (event.data.type === 'DISPLAY_READY') {
        displayReady = true;
        // Jika ada pending start, jalankan sekarang
        if (pendingStart !== null) {
            sendStart(pendingStart);
            pendingStart = null;
        }
    }
});

// Cek jika tab countdown ditutup
setInterval(() => {
    if (countdownWindow && countdownWindow.closed) {
        countdownWindowInfo.style.display = 'none';
        if (isRunning) {
            isRunning = false;
            updateButtons();
            updateStatus('Tab ditutup');
        }
    }
}, 1000);
