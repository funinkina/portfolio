// Mobile table-of-contents drawer.
(function () {
  function setupMobileTableOfContents() {
    const toc = document.getElementById("tableOfContentContainer");
    const tocToggle = document.querySelector(".mobile-toc-toggle");
    const navBar = document.querySelector(".pill-nav");
    const mobileViewport = window.matchMedia("(max-width: 1149px)");

    if (!toc || !tocToggle || !navBar) {
      return;
    }

    const icon = tocToggle.querySelector(".material-symbols-outlined");
    // drawer opens upward, just above the bottom pill
    function setDrawerBottom() {
      document.documentElement.style.setProperty(
        "--mobile-toc-bottom",
        `${Math.ceil(window.innerHeight - navBar.getBoundingClientRect().top + 8)}px`,
      );
    }

    function setOpen(isOpen) {
      document.body.classList.toggle("mobile-toc-open", isOpen);
      tocToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      tocToggle.setAttribute(
        "aria-label",
        isOpen ? "Close table of contents" : "Open table of contents",
      );
      if (icon) {
        icon.innerText = isOpen ? "close" : "menu";
      }
      if (isOpen) {
        setDrawerBottom();
      }
    }

    function updateMobileTocState() {
      const mobile = mobileViewport.matches;
      toc.classList.toggle("is-mobile-drawer", mobile);
      tocToggle.classList.toggle("is-visible", mobile);
      if (!mobile) setOpen(false);
    }

    window.addEventListener("resize", function () {
      if (document.body.classList.contains("mobile-toc-open")) setDrawerBottom();
    });

    tocToggle.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("mobile-toc-open"));
    });

    toc.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (
        document.body.classList.contains("mobile-toc-open") &&
        !event.target.closest("#tableOfContentContainer") &&
        !event.target.closest(".mobile-toc-toggle")
      ) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });

    if (mobileViewport.addEventListener) {
      mobileViewport.addEventListener("change", updateMobileTocState);
    } else {
      mobileViewport.addListener(updateMobileTocState);
    }
    updateMobileTocState();
  }

  setTimeout(setupMobileTableOfContents, 100);
})();
