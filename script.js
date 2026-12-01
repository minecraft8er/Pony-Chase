
// ===================================
// PONY CHASE - SHARED CLOUD VERSION
// ===================================


// 1. SUPABASE CONNECTION

const SUPABASE_URL = "https://vemmcahpxgcbzchporjt.supabase.co";

const SUPABASE_KEY = "sb_publishable_miBnx_UeUpdv00Jgp9GJng_N7vW_VuO";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// 2. PROFILE AND CARD STORAGE

let currentProfile = "you";

let chaseCards = [];


// 3. FIND HTML ELEMENTS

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


// 4. LOAD CARDS FROM SUPABASE

async function loadCards() {

    cardList.innerHTML = "<p>Loading cards...</p>";

    const { data, error } = await supabaseClient
        .from("cards")
        .select("*")
        .eq("profile", currentProfile)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Could not load cards:", error);
        cardList.innerHTML = "<p>Could not load cards. Check your connection.</p>";
        return;
    }

    chaseCards = data.map(card => ({
        id: card.id,
        name: card.card_name,
        set: card.card_set,
        rarity: card.rarity,
        pack: card.pack,
        chance: card.pull_chance,
        image: card.image_url
    }));

    displayCards();
}


// 5. DISPLAY CARDS

function displayCards() {

    cardList.innerHTML = "";

    if (chaseCards.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No chase cards yet! Add your first card.";

        cardList.appendChild(message);

        return;
    }

    chaseCards.forEach((card, index) => {

        const cardElement = document.createElement("button");

        cardElement.type = "button";
        cardElement.className = "chase-card";
        cardElement.setAttribute("aria-label", "View " + card.name);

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

        const name = document.createElement("span");

        name.className = "card-hover-name";
        name.textContent = card.name;

        cardElement.appendChild(name);

        cardElement.addEventListener("click", () => {
            openCardDetails(index);
        });

        cardList.appendChild(cardElement);
    });
}


// 6. OPEN CARD DETAILS

function openCardDetails(index) {

    const card = chaseCards[index];

    if (!card) return;

    selectedCardIndex = index;

    modalName.textContent = card.name;
    modalRarity.textContent = card.rarity;
    modalSet.textContent = card.set;
    modalPack.textContent = card.pack;
    modalChance.textContent = card.chance + "%";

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


// 7. CLOSE CARD DETAILS

function closeCardModal() {

    cardModal.classList.add("hidden");
    selectedCardIndex = null;
}

closeModalButton.addEventListener("click", closeCardModal);

cardModal.addEventListener("click", (event) => {

    if (event.target === cardModal) {
        closeCardModal();
    }
});

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeCardModal();
    }
});


// 8. DELETE CARD FROM SUPABASE

modalRemoveButton.addEventListener("click", async () => {

    if (selectedCardIndex === null) return;

    const card = chaseCards[selectedCardIndex];

    if (!card) return;

    if (!confirm("Remove " + card.name + " from this chase list?")) {
        return;
    }

    modalRemoveButton.disabled = true;

    const { error } = await supabaseClient
        .from("cards")
        .delete()
        .eq("id", card.id);

    modalRemoveButton.disabled = false;

    if (error) {
        console.error("Could not remove card:", error);
        alert("Could not remove this card. Please try again.");
        return;
    }

    // Remove its uploaded image from storage, if present
    if (card.image) {

        const marker = "/storage/v1/object/public/card-images/";
        const imagePath = card.image.split(marker)[1];

        if (imagePath) {

            const { error: imageError } = await supabaseClient
                .storage
                .from("card-images")
                .remove([decodeURIComponent(imagePath)]);

            if (imageError) {
                console.error("Could not remove card image:", imageError);
            }
        }
    }

    closeCardModal();
    await loadCards();
});


// 9. SWITCH BETWEEN PROFILES

async function switchProfile(profile) {

    closeCardModal();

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

    await loadCards();
}


// 10. OPEN THE ADD CARD FORM

addCardButton.addEventListener("click", () => {

    formContainer.classList.remove("hidden");
});


// 11. CLOSE THE ADD CARD FORM

cancelButton.addEventListener("click", () => {

    formContainer.classList.add("hidden");
    cardForm.reset();
});


// 12. ADD A NEW CARD TO SUPABASE

cardForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = document.getElementById("card-name").value.trim();
    const set = document.getElementById("card-set").value.trim();
    const rarity = document.getElementById("card-rarity").value;
    const pack = document.getElementById("card-pack").value.trim();
    const chance = Number(document.getElementById("card-chance").value);
    const imageFile = document.getElementById("card-image").files[0];

    if (!name) {
        alert("Please enter a card name.");
        return;
    }

    if (!Number.isFinite(chance) || chance < 0 || chance > 100) {
        alert("Pull chance must be between 0 and 100.");
        return;
    }

    if (imageFile && imageFile.size > 2 * 1024 * 1024) {
        alert("Please use an image smaller than 2 MB.");
        return;
    }

    if (imageFile && ![
        "image/png",
        "image/jpeg",
        "image/webp",
        "image/gif"
    ].includes(imageFile.type)) {
        alert("Please upload a PNG, JPG, WEBP, or GIF image.");
        return;
    }

    const saveButton = cardForm.querySelector('[type="submit"]');

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    let imageUrl = null;
    let uploadedImagePath = null;

    try {

        // Upload image if one was selected
        if (imageFile) {

            const extension = {
                "image/png": "png",
                "image/jpeg": "jpg",
                "image/webp": "webp",
                "image/gif": "gif"
            }[imageFile.type];

            const filePath =
                currentProfile + "/" +
                crypto.randomUUID() + "." + extension;

            const { error: uploadError } = await supabaseClient
                .storage
                .from("card-images")
                .upload(filePath, imageFile, {
                    contentType: imageFile.type,
                    upsert: false
                });

            if (uploadError) {
                throw uploadError;
            }

            uploadedImagePath = filePath;

            const { data: publicData } = supabaseClient
                .storage
                .from("card-images")
                .getPublicUrl(filePath);

            imageUrl = publicData.publicUrl;
        }

        // Save card information in the database
        const { error: insertError } = await supabaseClient
            .from("cards")
            .insert({
                profile: currentProfile,
                card_name: name,
                card_set: set,
                rarity: rarity,
                pack: pack,
                pull_chance: chance,
                image_url: imageUrl
            });

        if (insertError) {
            throw insertError;
        }

        cardForm.reset();
        formContainer.classList.add("hidden");

        await loadCards();

    } catch (error) {

        console.error("Could not save card:", error);

        // Clean up uploaded image if the database save failed
        if (uploadedImagePath) {

            await supabaseClient
                .storage
                .from("card-images")
                .remove([uploadedImagePath]);
        }

        alert("Could not save your card. Check the browser console for details.");

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Card";
    }
});


// 13. PROFILE BUTTON EVENTS

tabButtons.forEach(button => {

    button.addEventListener("click", () => {
        switchProfile(button.dataset.profile);
    });
});


// 14. INITIALIZE WEBSITE

loadCards();
