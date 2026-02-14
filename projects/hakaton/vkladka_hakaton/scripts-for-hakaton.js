function isDeveloper() {
    return localStorage.getItem('isDeveloper') === 'true';
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', function () {
    // Рендер динамических мероприятий
    try {
        const raw = localStorage.getItem('hakatonEvents');
        if (raw) {
            const events = JSON.parse(raw);
            if (Array.isArray(events) && events.length > 0) {
                const pcContainer = document.querySelector('.pc-cards-container');
                const mobileContainer = document.querySelector('.mobile-cards');

                events.forEach(event => {
                    const descText = event.description ? event.description : 'Описание не заполнено.';
                    const descEscaped = descText
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;');

                    // ПК‑карточка (та же разметка «Подробнее»/«Свернуть» и блюр, что и в HTML)
                    if (pcContainer) {
                        const pcCard = document.createElement('div');
                        pcCard.className = 'event-card pc-card';
                        pcCard.innerHTML = `
                            <div class="event-card-content">
                                <h3 class="event-title">${escapeHtml(event.name)}</h3>
                                <div class="event-photo">
                                    ${event.photo ? `<img src="${escapeHtml(event.photo)}" alt="${escapeHtml(event.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">` : 'Фото'}
                                </div>
                            </div>
                            <div class="event-card-actions">
                                <button class="register-btn" onclick="window.location.href='../../../FORMA/forma-for-hakaton/index.html?hackathon=${encodeURIComponent(event.name)}'">Записаться</button>
                                <details class="event-details">
                                    <summary class="details-btn"><span class="details-label-open">Подробнее</span><span class="details-label-close">Свернуть</span></summary>
                                    <div class="event-description">${descEscaped}</div>
                                </details>
                            </div>
                        `;
                        pcContainer.appendChild(pcCard);
                    }

                    // Мобильная карточка
                    if (mobileContainer) {
                        const mobileCard = document.createElement('div');
                        mobileCard.className = 'event-card';
                        mobileCard.innerHTML = `
                            <div class="event-card-content">
                                <h3 class="event-title">${escapeHtml(event.name)}</h3>
                                <div class="event-photo">
                                    ${event.photo ? `<img src="${escapeHtml(event.photo)}" alt="${escapeHtml(event.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">` : 'Фото'}
                                </div>
                            </div>
                            <div class="event-card-actions">
                                <button class="register-btn" onclick="window.location.href='../../../FORMA/forma-for-hakaton/index.html?hackathon=${encodeURIComponent(event.name)}'">Записаться</button>
                                <details class="event-details">
                                    <summary class="details-btn"><span class="details-label-open">Подробнее</span><span class="details-label-close">Свернуть</span></summary>
                                    <div class="event-description">${descEscaped}</div>
                                </details>
                            </div>
                        `;
                        mobileContainer.appendChild(mobileCard);
                    }
                });
            }
        }
    } catch (e) {
        console.error('Ошибка при загрузке мероприятий из localStorage:', e);
    }

    // Показ кнопки "Админ-панель" только для разработчика
    const adminLaunch = document.getElementById('admin-panel-launch');
    const adminButton = document.getElementById('admin-panel-button');

    if (adminLaunch && adminButton && isDeveloper()) {
        adminLaunch.style.display = 'block';

        adminButton.addEventListener('click', function (event) {
            event.preventDefault();
            const password = prompt('Введите пароль для входа в админ-панель:');
            if (password === null) {
                return;
            }
            if (password === '1234') {
                // Переход на страницу с админ-панелью
                window.location.href = '../meroptiyatiya.html#admin';
            } else {
                alert('Неверный пароль');
            }
        });
    }
});
