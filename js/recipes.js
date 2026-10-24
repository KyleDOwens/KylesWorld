let recipeIndex = 0;

/*-- ================================================ --->
<---                  INITIALIZATION                  --->
<--- ================================================ --*/
/**
 * Initializes the page on load
 */
document.addEventListener("DOMContentLoaded", () => {
    initialize()
    parseUrl();
    updatePageButtons();

    // Dispatch a 'resize' event to: (1) resize the mock grid, (2) resize the scrollbars, (3) resize the book container
    window.dispatchEvent(new Event('resize'));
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
<---                  FLIP BOOK PAGE                  --->
<--- ================================================ --*/
/**
 * Update if the next, previous, or table of contents buttons should be disabled
 */
function updatePageButtons() {
    let recipes = document.querySelectorAll(".recipe");
    document.getElementById("previous-recipe-button").disabled = (recipeIndex == 0);
    document.getElementById("next-recipe-button").disabled = (recipeIndex == recipes.length - 1);
    document.getElementById("table-contents-button").disabled = (recipeIndex == 0);
}

/**
 * Resize the recipe book to fit the size of the recipe
 */
window.addEventListener("resize", () => {
    return;
});

/**
 * Listeners for navigation buttons
 */
document.getElementById("previous-recipe-button").addEventListener("click", function() {
    goToPage(recipeIndex - 1);
});
document.getElementById("previous-recipe-button-2").addEventListener("click", function() {
    goToPage(recipeIndex - 1);
});
document.getElementById("next-recipe-button").addEventListener("click", function() {
    goToPage(recipeIndex + 1);
});
document.getElementById("next-recipe-button-2").addEventListener("click", function() {
    goToPage(recipeIndex + 1);
});
document.getElementById("table-contents-button").addEventListener("click", function() {
    goToPage(0);
});
document.getElementById("table-contents-button-2").addEventListener("click", function() {
    goToPage(0);
});

/**
 * Go directly to a new page, rather than moving one forward/backward
 * @param {*} newIndex 
 */
function goToPage(newIndex) {
    // Do bound checking
    let recipes = document.querySelectorAll(".recipe");
    if (newIndex > recipeIndex && (newIndex >= recipes.length || newIndex <= recipeIndex)) {
        return;
    }
    else if (newIndex < recipeIndex && (newIndex < 0 || newIndex >= recipeIndex)) {
        return;
    }

    // Jump to new recipe page
    document.getElementById("sheet-scroll-container").scrollTo(0, 0);
    recipes.forEach((recipeElement) => {
        recipeElement.style.display = "none";
    });
    recipes[newIndex].style.display = "block";
    recipeIndex = newIndex;
    updatePageButtons();
    window.dispatchEvent(new Event('resize')); // dispatch to resize the mock grid

    // Encode new page into URL
    let recipeId = recipes[newIndex].id;
    encodeRecipe(recipeId);
}
function goToPageFromId(id) {
    let recipes = document.querySelectorAll(".recipe");
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].id == id) {
            goToPage(i);
            return;
        }
    }
}
document.querySelectorAll(".recipe-link").forEach((recipeLink, i) => {
    recipeLink.addEventListener("click", function() {
        goToPageFromId(recipeLink.dataset.linkTo);
        return false;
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
        goToPageFromId(recipeId)
    }
}