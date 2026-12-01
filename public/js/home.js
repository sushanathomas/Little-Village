
// Select carousel elements

const slides = document.querySelectorAll('.family-slide');
const dotsContainer = document.querySelector('.gallery-dots');
const controls = document.querySelector('.gallery-controls');
const previousButton = document.querySelector('#previousPhoto');
const nextButton = document.querySelector('#nextPhoto');
const pauseButton = document.querySelector('#pauseGallery');

let currentSlide = 0;
let galleryInterval;
let isPaused = true;


// Create an indicator for each photograph

slides.forEach((slide, index) => {

    const dot = document.createElement('button');

    dot.classList.add('gallery-dot');
    dot.type = 'button';

    dot.setAttribute('aria-label', `Show photograph ${index + 1}`);

    dot.addEventListener('click', () => {
        showSlide(index);
    });

    dotsContainer.appendChild(dot);
});

const dots = document.querySelectorAll('.gallery-dot');


// Display the selected photograph

function showSlide(index) {

    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    dots[currentSlide].removeAttribute('aria-current');

    currentSlide = index;

    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    dots[currentSlide].setAttribute('aria-current', 'true');
}


// Display the next photograph

function nextPhoto() {

    let nextIndex = currentSlide + 1;

    if (nextIndex === slides.length) {
        nextIndex = 0;
    }

    showSlide(nextIndex);
}


// Display the previous photograph

function previousPhoto() {

    let previousIndex = currentSlide - 1;

    if (previousIndex < 0) {
        previousIndex = slides.length - 1;
    }

    showSlide(previousIndex);
}


// Start automatic rotation

function startGallery() {

    clearInterval(galleryInterval);

    galleryInterval = setInterval(nextPhoto, 5000);

    isPaused = false;
    pauseButton.textContent = 'Pause';
}


// Stop automatic rotation

function pauseGallery() {

    clearInterval(galleryInterval);

    isPaused = true;
    pauseButton.textContent = 'Play';
}


// Toggle automatic rotation

function toggleGallery() {

    if (isPaused) {
        startGallery();
    } else {
        pauseGallery();
    }
}


// Carousel event listeners

nextButton.addEventListener('click', nextPhoto);
previousButton.addEventListener('click', previousPhoto);
pauseButton.addEventListener('click', toggleGallery);


// Display the first photograph and controls

showSlide(0);

controls.hidden = false;
previousButton.hidden = false;
nextButton.hidden = false;


// Respect reduced motion preferences

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pauseGallery();
} else {
    startGallery();
}
