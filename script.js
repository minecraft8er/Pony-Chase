
// Keep track of which profile is currently selected
let currentProfile = "you";

// Store each person's chase cards separately
let chaseCards = {
    you: [],
    girlfriend: []
};

// Find the profile buttons
const tabButtons = document.querySelectorAll(".tab-button");

// Find the title
const profileTitle = document.getElementById("profile-title");

// Find the card display area
const cardList = document.getElementById("card-list");


// Switch between profiles
function switchProfile(profile) {

    // Update the currently selected profile
    currentProfile = profile;

    // Update the page title
    if (profile === "you") {
        profileTitle.textContent = "Vel's Chase Cards";
    } else {
        profileTitle.textContent = "Ari's Chase Cards";
    }

    // Update which tab looks active
    tabButtons.forEach(button => {
        button.classList.remove("active");

        if (button.dataset.profile === profile) {
            button.classList.add("active");
        }
    });

    // Display the selected person's cards
    displayCards();
}


// Display chase cards
function displayCards() {

    // Get the cards belonging to the selected profile
    const cards = chaseCards[currentProfile];

    // Clear the current display
    cardList.innerHTML = "";

    // Check whether the person has any cards
    if (cards.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No chase cards yet! Add your first card.";

        cardList.appendChild(message);
    }
}


// Listen for clicks on the profile buttons
tabButtons.forEach(button => {

    button.addEventListener("click", () => {

        switchProfile(button.dataset.profile);

    });

});


// Display the initial profile
displayCards();

