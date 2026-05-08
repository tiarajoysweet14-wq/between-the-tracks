// MOOD CONTROLLER: Handles global theme changes
function setGlobalMood(color, name) {
    console.log("Mood changed to: " + name);
    
    // Updates CSS variables for the main accent and glow effects
    document.documentElement.style.setProperty('--accent-main', color);
    document.documentElement.style.setProperty('--accent-glow', color + '44');

    // Manages the active state of the mood selection dots
    const allDots = document.querySelectorAll('.mood-dot');
    allDots.forEach(dot => {
        dot.classList.remove('active-dot');
    
        if (dot.getAttribute('data-color').toUpperCase() === color.toUpperCase()) {
            dot.classList.add('active-dot');
        }
    });

    // Saves the selection to the browser's memory
    localStorage.setItem('selectedColor', color);
}

// INITIALIZATION: Runs when the page is loaded
window.addEventListener('DOMContentLoaded', () => {
    
    // Restores the saved mood or sets a default
    const savedColor = localStorage.getItem('selectedColor');
    
    if (savedColor) {
        setGlobalMood(savedColor, 'Saved Mood');
    } else {
        setGlobalMood('#FFFFFF', 'Default');
    }

    // Triggers the navigation bar entrance animation
    setTimeout(() => {
        const nav = document.getElementById('mainNav');
        if (nav) nav.classList.add('active');
    }, 100);
});