const sidebar = document.querySelector(".sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");


const isMobile = window.innerWidth <= 768;

// All'apertura della pagina, chiude la sidebar se necessario
if (isMobile && sessionStorage.getItem("closeSidebar") === "true") {
    sidebar.classList.add("closed");
    sessionStorage.removeItem("closeSidebar");
}

sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("closed");

    const isOpen = !sidebar.classList.contains("closed");
    sidebarToggle.setAttribute("aria-expanded", isOpen);
});


document.addEventListener("click", (event) => {
    if (window.innerWidth <= 768) {
        const clickOutsideSidebar = !sidebar.contains(event.target);
        const clickOutsideButton = !sidebarToggle.contains(event.target);

        if (
            !sidebar.classList.contains("closed") &&
            clickOutsideSidebar &&
            clickOutsideButton
        ) {
            sidebar.classList.add("closed");
            sidebarToggle.setAttribute("aria-expanded", false);
        }
    }
});


sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
            sessionStorage.setItem("closeSidebar", "true");
        }
    });
});