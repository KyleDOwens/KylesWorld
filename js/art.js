/*-- ================================================ --->
<---                  INITIALIZATION                  --->
<--- ================================================ --*/
document.querySelectorAll(".exhibit-link").forEach((link) => link.addEventListener("click", (e) => {
    e.preventDefault();
    let exhibitSelection = document.getElementById(link.dataset.exhibitId)
    exhibitSelection.scrollIntoView({ behavior: "smooth" });
}));


/*-- ================================================ --->
<---              IMAGE LOADING DETECTION             --->
<--- ================================================ --*/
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
 * Wait for all images in a given section to load
 * @param {*} sectionWrapper the wrapper to wait on all images loading
 * @returns resolved promise
 */
function onFullWrapperLoad(sectionWrapper) {
    let imgs = [...sectionWrapper.querySelectorAll("img")];
    return Promise.all(imgs.map(onImageLoad));
}