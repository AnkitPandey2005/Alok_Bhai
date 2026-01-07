// Dashboard Interactions
document.addEventListener('DOMContentLoaded', function () {

    // Toggle Sidebar
    const toggleBtn = document.getElementById('sidebarToggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            // Need to implement sidebar toggle logic for responsiveness
            // For MVP, simplistic alert or minimal toggle if needed
            // Ideally toggle a class on the wrapper
            // document.getElementById('wrapper').classList.toggle('toggled'); // Need CSS for this
        });
    }

    // Example: Animate cards on load
    // Animations disabled to prevent blur/dimming issues
    /*
    gsap.from(".stat-card", {
        duration: 0.8,
        y: 20,
        opacity: 0,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform"
    });

    gsap.from(".glass-card", {
        duration: 0.8,
        y: 30,
        opacity: 0,
        delay: 0.3,
        stagger: 0.2,
        ease: "power2.out",
        clearProps: "transform"
    });
    */
});
