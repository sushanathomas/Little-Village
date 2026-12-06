// Find the Log In and Sign Up buttons' container on the homepage.
const accountSwitch = document.querySelector('.home-account-switch');

// The account section only appears when someone is signed out.
// If the container is missing, there's nothing to set up.
if (accountSwitch) {
    const buttons = accountSwitch.querySelectorAll('button');

    function showForm(selectedButton) {
        for (const button of buttons) {
            // Each button's aria-controls value is the ID of its form panel.
            const panelId = button.getAttribute('aria-controls');
            const panel = document.getElementById(panelId);
            const isSelected = button === selectedButton;

            // Tell assistive technology which button is selected.
            button.setAttribute('aria-pressed', String(isSelected));

            // Show the selected form and hide the other one.
            panel.hidden = !isSelected;
        }
    }

    // When someone clicks a button, show the form it controls.
    for (const button of buttons) {
        button.addEventListener('click', () => {
            showForm(button);
        });
    }

    // Open Sign Up when the URL requests it. Otherwise, start with Log In.
    const account = new URLSearchParams(window.location.search).get('account');
    showForm(account === 'signup' ? buttons[1] : buttons[0]);

    // Reveal the buttons once they're ready to use.
    accountSwitch.hidden = false;
}