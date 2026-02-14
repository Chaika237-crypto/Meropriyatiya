function initHeaderSearch() {
    const toggle = document.querySelector('.header-search-toggle');
    const bar = document.querySelector('.header-search-bar');
    const input = bar ? bar.querySelector('.header-search-input') : null;

    if (!toggle || !bar) return;

    toggle.addEventListener('click', () => {
        const isOpen = bar.classList.toggle('header-search-bar--open');
        if (isOpen && input) {
            input.focus();
        }
    });
}

document.addEventListener('DOMContentLoaded', initHeaderSearch);
