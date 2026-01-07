document.addEventListener('DOMContentLoaded', () => {
    checkUpcomingAppointments();
    setInterval(checkUpcomingAppointments, 60000); // Check every minute
});

async function checkUpcomingAppointments() {
    try {
        const response = await fetch('/api/appointments/list');
        if (!response.ok) return;

        const appointments = await response.json();
        const now = new Date();

        appointments.forEach(app => {
            const appTime = new Date(app.date);
            const diffMs = appTime - now;
            const diffMins = Math.floor(diffMs / 60000);

            // Notify if between 0 and 5 minutes
            if (diffMins >= 0 && diffMins <= 5) {
                // Check if we already notified for this specific appointment to avoid spam
                const notifiedKey = `notified_${app._id}`;
                if (sessionStorage.getItem(notifiedKey)) return;

                showNotification(`Upcoming Appointment`, `Your consultation is starting in ${diffMins} minutes!`);

                // Mark as notified in session storage
                sessionStorage.setItem(notifiedKey, 'true');
            }
        });
    } catch (e) {
        console.error("Notification check failed", e);
    }
}

function showNotification(title, message) {
    // Create toast container if not exists
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '1050';
        document.body.appendChild(toastContainer);
    }

    const toastHtml = `
        <div class="toast show bg-white shadow-lg border-0" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header bg-primary text-white border-bottom-0">
                <i class="fas fa-video me-2"></i>
                <strong class="me-auto">${title}</strong>
                <small>Just now</small>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body text-dark">
                ${message}
                <div class="mt-2 pt-2 border-top">
                    <a href="/patient/appointments" class="btn btn-sm btn-primary">Go to Appointments</a>
                </div>
            </div>
        </div>
    `;

    const toastElement = document.createElement('div');
    toastElement.innerHTML = toastHtml;
    toastContainer.appendChild(toastElement.firstElementChild);

    // Auto remove after sound/time?
    // Play sound
    try {
        const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-software-interface-start-2574.mp3');
        audio.play().catch(e => console.log('Audio play failed', e)); // Auto-play policies might block
    } catch (e) { }
}
