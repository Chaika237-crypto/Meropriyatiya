function isDeveloper() {
    return localStorage.getItem('isDeveloper') === 'true';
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
                    // ПК‑карточка
                    if (pcContainer) {
                        const pcCard = document.createElement('div');
                        pcCard.className = 'event-card pc-card';
                        pcCard.innerHTML = `
                            <h3 class="event-title">${event.name}</h3>
                            <div class="event-photo">
                                ${event.photo ? `<img src="${event.photo}" alt="${event.name}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">` : 'Фото'}
                            </div>
                            <div class="event-card-actions">
                                <button class="register-btn" onclick="window.location.href='../../../FORMA/forma-for-hakaton/index.html?hackathon=${encodeURIComponent(event.name)}'">Записаться</button>
                                <button class="details-btn">Подробнее</button>
                            </div>
                        `;
                        const detailsBtn = pcCard.querySelector('.details-btn');
                        if (detailsBtn) {
                            detailsBtn.addEventListener('click', () => {
                                alert(event.description ? event.description : 'Описание не заполнено.');
                            });
                        }
                        pcContainer.appendChild(pcCard);
                    }

                    // Мобильная карточка
                    if (mobileContainer) {
                        const mobileCard = document.createElement('div');
                        mobileCard.className = 'event-card';
                        mobileCard.innerHTML = `
                            <h3 class="event-title">${event.name}</h3>
                            <div class="event-photo">
                                ${event.photo ? `<img src="${event.photo}" alt="${event.name}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">` : 'Фото'}
                            </div>
                            <div class="event-card-actions">
                                <button class="register-btn" onclick="window.location.href='../../../FORMA/forma-for-hakaton/index.html?hackathon=${encodeURIComponent(event.name)}'">Записаться</button>
                                <button class="details-btn">Подробнее</button>
                            </div>
                        `;
                        const detailsBtnMobile = mobileCard.querySelector('.details-btn');
                        if (detailsBtnMobile) {
                            detailsBtnMobile.addEventListener('click', () => {
                                alert(event.description ? event.description : 'Описание не заполнено.');
                            });
                        }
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
