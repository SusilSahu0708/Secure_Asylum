// ===== FLASH DISMISS =====
function dismissFlash(id) {
    const el = document.getElementById(id);
    if (el) {
        el.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        el.style.opacity = "0";
        el.style.transform = "translateX(-50%) translateY(-10px)";
        setTimeout(() => el.remove(), 300);
    }
}

setTimeout(() => dismissFlash("flash-success"), 4000);
setTimeout(() => dismissFlash("flash-error"), 4000);


// ===== FORM VALIDATION =====
(() => {
    "use strict";

    const forms = document.querySelectorAll(".needs-validation");

    Array.from(forms).forEach((form) => {
        const inputs = form.querySelectorAll("input, textarea, select");

        // Show error for a single field
        function showError(input) {
            const errorEl = input.closest("div")?.querySelector("span.text-red-400");
            input.classList.add("border-red-500");
            input.classList.remove("border-[var(--border-light)]");
            if (errorEl) errorEl.classList.remove("hidden");
        }

        // Clear error for a single field
        function clearError(input) {
            const errorEl = input.closest("div")?.querySelector("span.text-red-400");
            input.classList.remove("border-red-500");
            input.classList.add("border-[var(--border-light)]");
            if (errorEl) errorEl.classList.add("hidden");
        }

        // Live validation on input
        inputs.forEach((input) => {
            input.addEventListener("input", () => {
                if (input.checkValidity()) {
                    clearError(input);
                } else {
                    showError(input);
                }
            });
        });

        // On submit
        form.addEventListener("submit", (event) => {
            let valid = true;

            inputs.forEach((input) => {
                if (!input.checkValidity()) {
                    showError(input);
                    valid = false;
                } else {
                    clearError(input);
                }
            });

            if (!valid) {
                event.preventDefault();
                event.stopPropagation();

                // Scroll to first invalid input
                const firstInvalid = form.querySelector("input:invalid, textarea:invalid");
                if (firstInvalid) {
                    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
                    firstInvalid.focus();
                }
            }
        });
    });
})();