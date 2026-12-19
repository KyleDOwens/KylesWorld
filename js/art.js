/*-- ================================================ --->
<---                  INITIALIZATION                  --->
<--- ================================================ --*/
document.querySelectorAll(".exhibit-link").forEach((link) => link.addEventListener("click", (e) => {
    e.preventDefault();
    let exhibitSelection = document.getElementById(link.dataset.exhibitId)
    exhibitSelection.scrollIntoView({ behavior: "smooth" });
}));
