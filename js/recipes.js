let recipeIndex = 0;

/*-- ================================================ --->
<---                  INITIALIZATION                  --->
<--- ================================================ --*/
/**
 * Initializes the page on load
 */
document.addEventListener("DOMContentLoaded", () => {
    initialize();
    parseUrl();
    updatePageButtons();

    // Dispatch a 'resize' event to: (1) resize the mock grid, (2) resize the scrollbars, (3) resize the book container
    window.dispatchEvent(new Event('resize'));
});
window.addEventListener("popstate", (e) => {
    window.location.reload();
});

/**
 * Initialize the page by hiding all recipes
 */
function initialize() {
    let recipes = document.querySelectorAll(".recipe");
    recipes.forEach((recipeElement) => {
        recipeElement.style.display = "none";
    });

    recipes[recipeIndex].style.display = "block";
}


/*-- ================================================ --->
<---                  CHANGE RECIPE                   --->
<--- ================================================ --*/
/**
 * Update if the next, previous, or table of contents buttons should be disabled
 */
function updatePageButtons() {
    let recipes = document.querySelectorAll(".recipe");
    document.querySelectorAll(".previous-recipe-button").forEach((btn) => { btn.disabled = (recipeIndex == 0); })
    document.querySelectorAll(".next-recipe-button").forEach((btn) => { btn.disabled = (recipeIndex == recipes.length - 1); })
    document.querySelectorAll(".table-contents-button").forEach((btn) => { btn.disabled = (recipeIndex == 0); })
}

/**
 * Listeners for navigation buttons
 */
document.querySelectorAll(".previous-recipe-button").forEach((btn) => { 
    btn.addEventListener("click", () => {
        document.getElementById("sheet-scroll-container").scrollTo(0, 0);
        changeRecipe(recipeIndex - 1);
    });
})
document.querySelectorAll(".next-recipe-button").forEach((btn) => { 
    btn.addEventListener("click", () => {
        document.getElementById("sheet-scroll-container").scrollTo(0, 0);
        changeRecipe(recipeIndex + 1);
    });
})
document.querySelectorAll(".table-contents-button").forEach((btn) => { 
    btn.addEventListener("click", () => {
        document.getElementById("sheet-scroll-container").scrollTo(0, 0);
        changeRecipe(0);
    });
})

/**
 * Go directly to a new recipe
 * @param {*} newIndex index of the recipe to change to
 */
function changeRecipe(newIndex) {
    // Do bound checking
    let recipes = document.querySelectorAll(".recipe");
    if (newIndex < 0 || newIndex >= recipes.length) {
        return;
    }

    // Hide all recipes
    document.getElementById("sheet-scroll-container").scrollTo(0, 0);
    recipes.forEach((recipeElement) => {
        recipeElement.style.display = "none";
    });

    // Show the new recipe and update display
    recipes[newIndex].style.display = "block";
    recipeIndex = newIndex;
    updatePageButtons();
    window.dispatchEvent(new Event('resize'));

    // Encode new page into URL
    let recipeId = recipes[newIndex].id;
    encodeRecipe(recipeId);
    return;
}
function changeRecipeFromId(id) {
    let recipes = document.querySelectorAll(".recipe");
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].id == id) {
            changeRecipe(i);
            return;
        }
    }
}
document.querySelectorAll(".recipe-link").forEach((recipeLink, i) => {
    recipeLink.addEventListener("click", () => {
        changeRecipeFromId(recipeLink.dataset.linkTo);
    });
});



/*-- ================================================ --->
<---                  URL EN/DECODING                 --->
<--- ================================================ --*/
/**
 * Encode the recipe in the URL each time one is clicked
 */
function encodeRecipe(recipeId) {
    let newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + "?recipe=" + recipeId;
    if (recipeId == "table-of-contents") {
        newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    }
    window.history.pushState({ path: newUrl }, '', newUrl);
}

/**
 * Parses the current URL and goes to the appropriate recipe
 */
function parseUrl() {
    let urlParams = new URLSearchParams(window.location.search);
    let recipeId = urlParams.get("recipe");
    if (recipeId != null) {
        changeRecipeFromId(recipeId);
    }
}