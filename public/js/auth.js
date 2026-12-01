// ===================================
// LITTLE VILLAGE - AUTHENTICATION
// ===================================

// CAROUSEL ELEMENTS

const slides = document.querySelectorAll('.auth-slide');
const dots = document.querySelectorAll('.carousel-dot');
const carousel = document.querySelector('.auth-visual');
const carouselTitle = document.querySelector('#carousel-title');
const carouselDescription = document.querySelector('#carousel-description');
const carouselControls = document.querySelector('.carousel-controls');
const pauseButton = document.querySelector('.carousel-pause');

// CAROUSEL STATE

let currentSlide = 0;
let slideInterval = null;

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let isPaused = reducedMotion.matches;

// Display the selected photograph and caption

function showSlide(index) {
    currentSlide = index;

    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
        slide.setAttribute('aria-hidden', i !== index);
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
        dot.setAttribute('aria-pressed', i === index);
    });

    carouselTitle.textContent = slides[index].dataset.title;

    carouselDescription.textContent =
        slides[index].dataset.description;
}

// Advance to the next photograph

function nextSlide() {
    const nextIndex = (currentSlide + 1) % slides.length;

    showSlide(nextIndex);
}

// Stop automatic rotation

function stopCarousel() {
    clearInterval(slideInterval);
    slideInterval = null;
}

// Start automatic rotation

function startCarousel() {
    stopCarousel();

    if (!isPaused && !document.hidden &&
        !carousel.matches(':hover') &&
        !carousel.contains(document.activeElement)) {

        slideInterval = setInterval(nextSlide, 6000);
    }
}

// Update the pause button

function updatePauseButton() {
    pauseButton.textContent = isPaused ? 'Play' : 'Pause';

    pauseButton.setAttribute(
        'aria-label',
        isPaused ? 'Play slideshow' : 'Pause slideshow'
    );
}

// INITIALIZE CAROUSEL

if (slides.length > 1) {

    carouselControls.hidden = false;

    // Start signup with the fatherhood photograph

    if (document.body.classList.contains('signup-page')) {
        currentSlide = 1;
    }

    showSlide(currentSlide);
    updatePauseButton();
    startCarousel();

    // Manual photograph selection

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
            startCarousel();
        });
    });

    // Pause and resume automatic rotation

    pauseButton.addEventListener('click', () => {
        isPaused = !isPaused;

        updatePauseButton();
        startCarousel();
    });

    // Pause while interacting with the carousel

    carousel.addEventListener('mouseenter', stopCarousel);
    carousel.addEventListener('mouseleave', startCarousel);

    carousel.addEventListener('focusin', stopCarousel);

    carousel.addEventListener('focusout', event => {
        if (!carousel.contains(event.relatedTarget)) {
            stopCarousel();

            if (!isPaused && !document.hidden &&
                !carousel.matches(':hover')) {
                slideInterval = setInterval(nextSlide, 6000);
            }
        }
    });

    // Pause when the browser tab is inactive

    document.addEventListener('visibilitychange', startCarousel);

    // Respect changes to reduced-motion preferences

    reducedMotion.addEventListener('change', event => {
        isPaused = event.matches;

        updatePauseButton();
        startCarousel();
    });
}

// ===================================
// PASSWORD VISIBILITY
// ===================================

const passwordToggles = document.querySelectorAll('.password-toggle');

passwordToggles.forEach(button => {

    const passwordInput = document.getElementById(
        button.dataset.target
    );

    if (!passwordInput) return;

    button.hidden = false;

    button.addEventListener('click', () => {

        const isHidden = passwordInput.type === 'password';

        passwordInput.type = isHidden ? 'text' : 'password';

        button.textContent = isHidden ? 'Hide' : 'Show';

        const fieldName = passwordInput.id === 'confirmPassword'
            ? 'confirmation password'
            : 'password';

        button.setAttribute(
            'aria-label',
            `${isHidden ? 'Hide' : 'Show'} ${fieldName}`
        );
    });
});