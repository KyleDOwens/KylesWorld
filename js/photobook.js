let marginsRandomized = false;
let allowSectionSwitching = false;
let originalOrganization = {};
let previousNumColumns = -1;
let previousTripId = null;
let currentTrip = null;

/*
 * TODOs:
 *  - Add URL parsing
 *  - Add back cities? Or make conditional when trip is clicked?
*/

window.addEventListener("load", () => {
    randomizeMargins();
    saveOriginalOrganizaton();
    let defaultTrip = document.querySelectorAll(".trip-wrapper")[0].dataset.tripId;
    setActiveTrip(defaultTrip);
    reorganizeMasonry(defaultTrip);
});

/**
 * Reorganize the images once all the photos for the default trip are loaded.
 * Only allow switching sections after the default pages has loaded to prevent async funkiness.
 */
onFullWrapperLoad(document.querySelector(".trip-wrapper")).then(() => {
    reorganizeMasonry(currentTrip);
    allowSectionSwitching = true;
    document.querySelector(".trip-link").classList.add("is-selected");
});

window.addEventListener("resize", () => {
    reorganizeMasonry(currentTrip);
});

document.querySelectorAll(".trip-link").forEach((tripLink) => {
    tripLink.addEventListener("click", async function() {
        // don't switch if the current trip hasn't finished loading
        if (!allowSectionSwitching) {
            return;
        }

        // wait for all the images in the trip to load
        let tripId = tripLink.dataset.tripId;
        allowSectionSwitching = false;
        await onFullWrapperLoad(getTripWrapperFromId(tripId));
        allowSectionSwitching = true;

        // unselect all trips and select new trip
        document.querySelectorAll(".trip-link").forEach((t) => {
            t.classList.remove("is-selected");
        });
        tripLink.classList.add("is-selected");

        // switch the trip
        setActiveTrip(tripId);
        reorganizeMasonry(tripId);
        window.dispatchEvent(new Event("resize"));
    });
});

function getTripWrapperFromId(tripId) {
    let wrappers = document.querySelectorAll(".trip-wrapper");
    for (let wrapper of wrappers) {
        if (wrapper.dataset.tripId == tripId) {
            return wrapper;
        }
    }
}

/**
 * Save the original photo organization (which is in chronological order) into originalOrganization
 */
function saveOriginalOrganizaton() {
    // save the original organization for each trip
    // account for guide window
    document.querySelectorAll(".trip-wrapper").forEach((wrapper) => {
        let tripId = wrapper.dataset.tripId;
        originalOrganization[tripId] = [...wrapper.querySelectorAll(".photo-window")];
    });
}

/**
 * Apply a randomized margin to each photo window to make them not perfectly aligned
 */
function randomizeMargins() {
    let photos = document.querySelectorAll(".photo-window");
    photos.forEach(photo => {
        let hmin = -6;
        let hmax = 6;
        let hmargin = Math.floor(Math.random() * (hmax - hmin + 1) + hmin);

        let vmin = 10 - 6;
        let vmax = 10 + 6;
        let vmargin = Math.floor(Math.random() * (vmax - vmin + 1) + vmin);

        photo.style.margin = `${vmargin}px ${hmargin}px`;
    });

    marginsRandomized = true;
}

/**
 * Show photos associated with the passed in tripId and hide all other trips
 * @param {*} tripId the tripId to set as active
 */
function setActiveTrip(tripId) {
    // Unhide/hide photos
    document.querySelectorAll(".trip-wrapper").forEach((wrapper) => {
        wrapper.classList.add("hidden");
        if (wrapper.dataset.tripId == tripId) {
            wrapper.classList.remove("hidden");
        }
    });

    // Unhide/hide cities
    document.querySelectorAll(".trip-cities").forEach((wrapper) => {
        wrapper.classList.add("hidden");
        if (wrapper.dataset.tripId == tripId) {
            wrapper.classList.remove("hidden");
        }
    });

    currentTrip = tripId;
}

/**
 * Get the total height used by a given photo entry (including height and margin)
 * @param {*} photo HTMl element for photo to get height for
 * @returns total height in pixels
 */
function getPhotoFootprint(photo) {
    let style = getComputedStyle(photo);
    return photo.getBoundingClientRect().height + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
}

/**
 * Reorganizes the photo grid to fill by rows, rather than by columns
 * Context: I want the photobook to be a masonry style grid (AKA a grid of elements, where the rows do not align e.g., pinterest)
 * This is easily achieved with pure CSS, except the CSS solution will fill the grid column first
 * I wanted the grid to fill by row instead. To my knowledge, this is not achievable in pure CSS
 * (there is a masonry layout in development, but it is not supported by all browsers, so I am not using it)
 * So, I use JavaScript to reorganize the layout when the page is loaded and when the column count changes to fit my desires
 */
function reorganizeMasonry(tripId) {
    // prevent reorganizing due to resize before randomizing margins
    if (!marginsRandomized || tripId == null) {
        return;
    }

    // calculate the number of columns in the masonry grid
    let photobook = document.getElementById("photobook-wrapper");
    let wrapperWidth = parseFloat(window.getComputedStyle(photobook).width) + 10;
    let columnWidth = parseFloat(window.getComputedStyle(photobook).columnWidth);
    let columnGap = parseFloat(window.getComputedStyle(photobook).columnGap);
    let numColumns = Math.floor(wrapperWidth / (columnWidth + columnGap));

    // skip reordering if the number of columns has not changed AND tripId has not changed
    if ((previousNumColumns == numColumns || numColumns == 0) && (previousTripId == tripId)) {
        return;
    }
    previousNumColumns = numColumns;
    previousTripId = tripId;

    // create a "desired column" list for each column
    let colHeights = [];
    let colStacks = [];
    for (let i = 0; i < numColumns; i++) {
        colHeights.push(0);
        colStacks.push([]);
    }

    // account for guide
    let guide = document.querySelector(".photo-window");
    colHeights[0] += getPhotoFootprint(guide);

    // put each photo into the shortest column
    originalOrganization[tripId].forEach((photo) => {
        let shortest = colHeights.indexOf(Math.min(...colHeights));
        colStacks[shortest].push(photo);
        colHeights[shortest] += getPhotoFootprint(photo);
    });

    // generate HTML for new column layout
    let newPhotobookHtml = document.createDocumentFragment();
    for (let i = 0; i < numColumns; i++) {
        colStacks[i].forEach((photo) => {
            newPhotobookHtml.appendChild(photo);
        });
    }

    // replace old HTML
    let tripWrapper = getTripWrapperFromId(tripId);
    tripWrapper.replaceChildren(newPhotobookHtml);

    // update grid background (will re-call this function, but it will exit early without reorganizing)
    window.dispatchEvent(new Event("resize"));
}

/**
 * Returns a promise whenever the image is finished load (or errors loading)
 * @param {*} img the image to wait to load
 * @returns promise resolve
 */
function onImageLoad(img) {
    return new Promise(resolve => {
        if (img.complete) {
            return resolve();
        }
        img.addEventListener("load", resolve, {once: true});
        img.addEventListener("error", resolve, {once: true});
    });
}

/**
 * Wait for all images in a given trip section to load
 * @param {*} sectionWrapper the trip wrapper to wait on all images loading
 * @returns resolved promise
 */
function onFullWrapperLoad(sectionWrapper) {
    let imgs = [...sectionWrapper.querySelectorAll("img")];
    return Promise.all(imgs.map(onImageLoad));
}