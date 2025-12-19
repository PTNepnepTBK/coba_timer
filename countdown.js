// DOM Elements
const displayElement = document.getElementById('display');
const labelElement = document.getElementById('label');
const statusElement = document.getElementById('status');
const alarmSound = document.getElementById('alarmSound');

// State
let totalSeconds = 0;
let remainingSeconds = 0;
let intervalId = null;
let isRunning = false;
let audioReady = false;
let lastSeconds = -1;

// BroadcastChannel untuk menerima perintah dari tab utama
const channel = new BroadcastChannel('timer_channel');

// Kirim sinyal bahwa tab sudah ready
window.addEventListener('load', () => {
    // Preload audio saat load
    alarmSound.load();
    
    // Beritahu tab utama bahwa countdown display sudah ready
    setTimeout(() => {
        channel.postMessage({ type: 'DISPLAY_READY' });
    }, 100);
});

// Listen untuk perintah
channel.addEventListener('message', (event) => {
    const { type, totalSeconds: seconds } = event.data;

    switch (type) {
        case 'START':
            startCountdown(seconds);
            break;
        case 'STOP':
            stopCountdown();
            break;
        case 'RESET':
            resetCountdown();
            break;
    }
});

function startCountdown(seconds) {
    // Stop countdown sebelumnya jika ada
    if (intervalId) {
        clearInterval(intervalId);
    }

    totalSeconds = seconds;
    remainingSeconds = seconds;
    isRunning = true;
    lastSeconds = remainingSeconds;

    labelElement.textContent = '';
    statusElement.textContent = '';
    displayElement.classList.remove('warning-flash');

    // Preload audio
    prepareAudio();

    updateDisplay();

    // Jalankan countdown
    intervalId = setInterval(() => {
        remainingSeconds--;

        if (remainingSeconds < 0) {
            finishCountdown();
            return;
        }

        // Re-prepare audio setiap 30 detik untuk countdown panjang
        if (remainingSeconds % 30 === 0 && !audioReady) {
            prepareAudio();
        }
        
        // Extra prepare di 10 detik terakhir
        if (remainingSeconds === 10 && !audioReady) {
            prepareAudio();
        }

        // Trigger flash animation untuk < 5 detik ketika detik berubah
        if (remainingSeconds < 5 && remainingSeconds > 0 && remainingSeconds !== lastSeconds) {
            displayElement.classList.remove('warning-flash');
            // Force reflow untuk restart animation
            void displayElement.offsetWidth;
            displayElement.classList.add('warning-flash');
        }

        lastSeconds = remainingSeconds;
        updateDisplay();
    }, 1000);
}

function stopCountdown() {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    isRunning = false;
    labelElement.textContent = 'STOPPED';
    displayElement.classList.remove('warning-flash');
    
    // Beritahu tab utama
    channel.postMessage({ type: 'STOPPED' });
}

function resetCountdown() {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    isRunning = false;
    remainingSeconds = 0;
    totalSeconds = 0;
    
    displayElement.textContent = '00:00';
    labelElement.textContent = 'READY';
    statusElement.textContent = '';
    displayElement.classList.remove('warning-flash');
}

function finishCountdown() {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    isRunning = false;

    displayElement.textContent = '00:00';
    labelElement.textContent = '';
    statusElement.textContent = '';
    displayElement.classList.remove('warning-flash');

    // Play alarm sound
    playAlarm();

    // Beritahu tab utama bahwa countdown selesai
    channel.postMessage({ type: 'FINISHED' });
}

function updateDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    
    displayElement.textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function prepareAudio() {
    if (audioReady) {
        return;
    }
    
    // Force reload audio
    alarmSound.load();
    alarmSound.volume = 1.0;
    alarmSound.muted = true;
    
    // Try to unlock audio context
    const unlockPromise = alarmSound.play();
    
    if (unlockPromise !== undefined) {
        unlockPromise.then(() => {
            alarmSound.pause();
            alarmSound.currentTime = 0;
            alarmSound.muted = false;
            audioReady = true;
        }).catch(err => {
            alarmSound.muted = false;
            
            // Show click overlay untuk user interaction
            const overlay = document.getElementById('clickOverlay');
            overlay.style.display = 'flex';
            
            const unlockClick = () => {
                alarmSound.load();
                alarmSound.muted = true;
                alarmSound.volume = 0.01;
                
                alarmSound.play().then(() => {
                    alarmSound.pause();
                    alarmSound.currentTime = 0;
                    alarmSound.muted = false;
                    alarmSound.volume = 1.0;
                    audioReady = true;
                    overlay.style.display = 'none';
                }).catch(e => {
                    // Try one more time
                    setTimeout(() => {
                        alarmSound.play().then(() => {
                            alarmSound.pause();
                            alarmSound.currentTime = 0;
                            alarmSound.muted = false;
                            alarmSound.volume = 1.0;
                            audioReady = true;
                            overlay.style.display = 'none';
                        }).catch(e2 => {
                            overlay.style.display = 'none';
                        });
                    }, 100);
                });
                
                overlay.removeEventListener('click', unlockClick);
            };
            
            overlay.addEventListener('click', unlockClick);
        });
    }
}

function playAlarm() {
    // Reset audio state
    alarmSound.muted = false;
    alarmSound.volume = 1.0;
    alarmSound.currentTime = 0;
    
    // Force load
    alarmSound.load();
    
    // Attempt to play
    const playPromise = alarmSound.play();
    
    if (playPromise !== undefined) {
        playPromise.then(() => {
            audioReady = true;
            
            // Stop setelah 3 detik
            setTimeout(() => {
                alarmSound.pause();
                alarmSound.currentTime = 0;
            }, 3000);
        }).catch(err => {
            // Multiple retry attempts
            let retryCount = 0;
            const maxRetries = 3;
            
            const retryPlay = () => {
                retryCount++;
                
                setTimeout(() => {
                    alarmSound.load();
                    alarmSound.currentTime = 0;
                    alarmSound.volume = 1.0;
                    
                    alarmSound.play().then(() => {
                        setTimeout(() => {
                            alarmSound.pause();
                            alarmSound.currentTime = 0;
                        }, 3000);
                    }).catch(e => {
                        if (retryCount < maxRetries) {
                            retryPlay();
                        }
                    });
                }, 100 * retryCount);
            };
            
            retryPlay();
        });
    }
}

// Initialize display
displayElement.textContent = '00:00';
labelElement.textContent = 'READY';
