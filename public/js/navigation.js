const navToggle = document.querySelector('.nav-toggle');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        // Flip the button's open or closed state each time it's clicked.
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    // Show the button once it's ready to use.
    navToggle.hidden = false;
}