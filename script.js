
// ===================================
// PONY CHASE - MAIN JAVASCRIPT
// ===================================


// 1. PROFILE AND CARD STORAGE

let currentProfile = "you";

let chaseCards = {
    you: [],
    girlfriend: []
};

// Load saved cards from browser storage
const savedCards = localStorage.getItem("ponyChaseCards");

if (savedCards) {
    try {
        const parsedCards = JSON.parse(savedCards);

        chaseCards.you = parsedCards.you || [];
        chaseCards.girlfriend = parsedCards.girlfriend || [];
    } catch (error) {
        console.error("Could not load saved cards:", error);
    }
}


// 2. FIND HTML ELEMENTS

const tabButtons = document.querySelectorAll(".tab-button");

const profileTitle = document.getElementById("profile-title");

const cardList = document.getElementById("card-list");

const addCardButton = document.getElementById("add-card-button");

const formContainer = document.getElementById("card-form-container");

const cardForm = document.getElementById("card-form");

const cancelButton = document.getElementById("cancel-card-button");
// Card detail window elements
const cardModal = document.getElementById("card-modal");
const closeModalButton = document.getElementById("close-modal");
const modalImage = document.getElementById("modal-image");
const modalNoImage = document.getElementById("modal-no-image");
const modalName = document.getElementById("modal-name");
const modalRarity = document.getElementById("modal-rarity");
const modalSet = document.getElementById("modal-set");
const modalPack = document.getElementById("modal-pack");
const modalChance = document.getElementById("modal-chance");
const modalRemoveButton = document.getElementById("modal-remove");

let selectedCardIndex = null;


// 3. SAVE CARDS TO BROWSER

function saveCards() {
    try {
        localStorage.setItem(
            "ponyChaseCards",
            JSON.stringify(chaseCards)
        );

        return true;

    } catch (error) {
        alert("Could not save your cards. The image may be too large.");

        console.error(error);

        return false;
    }
}


// 4. SWITCH BETWEEN PROFILES

function switchProfile(profile) {

    currentProfile = profile;

    if (profile === "you") {
        profileTitle.textContent = "Vel's Chase Cards";
    } else {
        profileTitle.textContent = "Ari's Chase Cards";
    }

    tabButtons.forEach(button => {

        button.classList.remove("active");

        if (button.dataset.profile === profile) {
            button.classList.add("active");
        }

    });

    displayCards();
}


// 5. DISPLAY CARDS


// 5. DISPLAY CARDS

function displayCards() {

    const cards = chaseCards[currentProfile];

    cardList.innerHTML = "";

    if (cards.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No chase cards yet! Add your first card.";

        cardList.appendChild(message);

        return;
    }

    cards.forEach((card, index) => {

        // Create the card button
        const cardElement = document.createElement("button");

        cardElement.type = "button";
        cardElement.className = "chase-card";
        cardElement.setAttribute("aria-label", "View " + card.name);

        // Display card artwork
        if (card.image) {

            const image = document.createElement("img");

            image.src = card.image;
            image.alt = card.name;
            image.className = "chase-card-image";

            cardElement.appendChild(image);

        } else {

            const placeholder = document.createElement("div");

            placeholder.className = "card-placeholder";
            placeholder.textContent = "No Image";

            cardElement.appendChild(placeholder);

        }

        // Card name appears on hover
        const name = document.createElement("span");

        name.className = "card-hover-name";
        name.textContent = card.name;

        cardElement.appendChild(name);

        // Open card details when clicked
        cardElement.addEventListener("click", () => {

            openCardDetails(index);

        });

        cardList.appendChild(cardElement);

    });

}


// 5B. OPEN CARD DETAILS

function openCardDetails(index) {

    const card = chaseCards[currentProfile][index];

    if (!card) return;

    selectedCardIndex = index;

    modalName.textContent = card.name;
    modalRarity.textContent = card.rarity;
    modalSet.textContent = card.set;
    modalPack.textContent = card.pack;
    modalChance.textContent = card.chance + "%";

    // Display image if one exists
    if (card.image) {

        modalImage.src = card.image;
        modalImage.alt = card.name;

        modalImage.classList.remove("hidden");
        modalNoImage.classList.add("hidden");

    } else {

        modalImage.src = "";

        modalImage.classList.add("hidden");
        modalNoImage.classList.remove("hidden");

    }

    cardModal.classList.remove("hidden");

}


// 5C. CLOSE CARD DETAILS

function closeCardModal() {

    cardModal.classList.add("hidden");

    selectedCardIndex = null;

}


// Close button
closeModalButton.addEventListener("click", closeCardModal);


// Close when clicking outside the window
cardModal.addEventListener("click", (event) => {

    if (event.target === cardModal) {
        closeCardModal();
    }

});


// Close with Escape key
document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeCardModal();
    }

});


// Remove card from inside the detail window
modalRemoveButton.addEventListener("click", () => {

    if (selectedCardIndex === null) return;

    const card = chaseCards[currentProfile][selectedCardIndex];

    if (confirm("Remove " + card.name + " from this chase list?")) {

        chaseCards[currentProfile].splice(selectedCardIndex, 1);

        if (saveCards()) {

            closeCardModal();
            displayCards();

        }

    }

});


    cards.forEach((card, index) => {

        // Create the card container
        const cardElement = document.createElement("div");

        cardElement.className = "chase-card";

        // Display uploaded image
        if (card.image) {

            const image = document.createElement("img");

            image.src = card.image;

            image.alt = card.name;

            image.className = "chase-card-image";

            cardElement.appendChild(image);

        }

        // Card name
        const name = document.createElement("h3");

        name.textContent = card.name;

        cardElement.appendChild(name);

        // Rarity
        const rarity = document.createElement("span");

        rarity.className = "card-rarity";

        rarity.textContent = card.rarity;

        cardElement.appendChild(rarity);

        // Card information
        const details = document.createElement("div");

        details.className = "card-details";

        details.textContent =
            "Set: " + card.set +
            " | Pack: " + card.pack +
            " | Pull Chance: " + card.chance + "%";

        cardElement.appendChild(details);

        // Remove button
        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove Card";

        removeButton.className = "remove-card-button";

        removeButton.addEventListener("click", () => {

            if (confirm("Remove " + card.name + " from this chase list?")) {

                chaseCards[currentProfile].splice(index, 1);

                if (saveCards()) {
                    displayCards();
                }

            }

        });

        cardElement.appendChild(removeButton);

        // Add card to the page
        cardList.appendChild(cardElement);

    });

}


// 6. OPEN THE ADD CARD FORM

addCardButton.addEventListener("click", () => {

    formContainer.classList.remove("hidden");

});


// 7. CLOSE THE ADD CARD FORM

cancelButton.addEventListener("click", () => {

    formContainer.classList.add("hidden");

    cardForm.reset();

});


// 8. ADD A NEW CARD

cardForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const name = document.getElementById("card-name").value.trim();

    const set = document.getElementById("card-set").value.trim();

    const rarity = document.getElementById("card-rarity").value;

    const pack = document.getElementById("card-pack").value.trim();

    const chance = Number(document.getElementById("card-chance").value);

    const imageFile = document.getElementById("card-image").files[0];


    // Check pull chance
    if (!Number.isFinite(chance) || chance < 0 || chance > 100) {

        alert("Pull chance must be between 0 and 100.");

        return;
    }


    // Function that creates and saves the card
    function createCard(imageData) {

        const newCard = {
            name: name,
            set: set,
            rarity: rarity,
            pack: pack,
            chance: chance,
            image: imageData
        };

        chaseCards[currentProfile].push(newCard);

        if (saveCards()) {

            cardForm.reset();

            formContainer.classList.add("hidden");

            displayCards();

        } else {

            chaseCards[currentProfile].pop();

        }

    }


    // Read uploaded image
    if (imageFile) {

        if (imageFile.size > 2 * 1024 * 1024) {

            alert("Please use an image smaller than 2 MB.");

            return;
        }

        const reader = new FileReader();

        reader.onload = () => {

            createCard(reader.result);

        };

        reader.onerror = () => {

            alert("There was a problem reading the image.");

        };

        reader.readAsDataURL(imageFile);

    } else {

        createCard(null);

    }

});


// 9. PROFILE BUTTON EVENTS

tabButtons.forEach(button => {

    button.addEventListener("click", () => {

        switchProfile(button.dataset.profile);

    });

});


// 10. INITIALIZE WEBSITE

displayCards();
