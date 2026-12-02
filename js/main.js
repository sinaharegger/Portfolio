const zeichnungsLink = document.querySelector('.galerie a[href="Zweite-Seite-Zeichnungen.html"]');

if (zeichnungsLink) {
    const zeichnungsBild = zeichnungsLink.querySelector(".bild--foto-eins");

    zeichnungsLink.addEventListener("click", (event) => {
        const neueRegisterkarte = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
        const reduzierteBewegung = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Neue Registerkarten und reduzierte Bewegung verwenden den normalen Link.
        if (neueRegisterkarte || reduzierteBewegung || !zeichnungsBild) return;

        // Die Seite wechselt erst, wenn die Dreh- und Vergrösserungsanimation fertig ist.
        event.preventDefault();
        zeichnungsBild.classList.add("bild--uebergang");
        window.setTimeout(() => window.location.assign(zeichnungsLink.href), 1200);
    });
}
