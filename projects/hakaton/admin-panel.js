// Проверка прав разработчика
function isDeveloper() {
    // Проверяем флаг в localStorage
    // Для активации режима разработчика выполните в консоли: localStorage.setItem('isDeveloper', 'true')
    return localStorage.getItem('isDeveloper') === 'true';
}

// Текущий пользователь (для демо — ID берём из localStorage или 1 по умолчанию)
function getCurrentUserId() {
    const stored = localStorage.getItem('currentUserId');
    const id = stored ? parseInt(stored, 10) : NaN;
    return Number.isNaN(id) ? 1 : id;
}

// Одобренные админы (список ID) в localStorage
function getApprovedAdminIds() {
    try {
        const raw = localStorage.getItem('approvedAdminIds');
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.error('Ошибка чтения approvedAdminIds из localStorage:', e);
        return [];
    }
}

function saveApprovedAdminIds(ids) {
    try {
        localStorage.setItem('approvedAdminIds', JSON.stringify(ids));
    } catch (e) {
        console.error('Ошибка записи approvedAdminIds в localStorage:', e);
        alert('Не удалось сохранить список админов (localStorage).');
    }
}

// Есть ли доступ к админ-панели
function hasAdminAccess() {
    // Без флага разработчика доступ закрыт
    if (!isDeveloper()) return false;

    const approved = getApprovedAdminIds();
    // Если никого ещё не одобрили — первый разработчик может войти и настроить доступ
    if (approved.length === 0) return true;

    const currentId = getCurrentUserId();
    return approved.includes(currentId);
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    checkDeveloperAccess();
    initAdminPanel();
});

// Проверка доступа разработчика
function checkDeveloperAccess() {
    const adminSection = document.getElementById('admin-panel-section');
    
    if (hasAdminAccess()) {
        // Показываем секцию админ-панели
        if (adminSection) {
            adminSection.classList.remove('hidden');
        }
    } else {
        // Скрываем секцию админ-панели
        if (adminSection) {
            adminSection.classList.add('hidden');
        }
    }
}

// Показать админ-панель
function showAdminPanel(event) {
    event.preventDefault();
    
    if (!hasAdminAccess()) {
        alert('Доступ запрещен. Только одобренные админы могут использовать админ-панель.');
        return;
    }

    const password = prompt('Введите пароль для входа в админ-панель:');
    if (password === null) {
        return;
    }
    if (password !== '1234') {
        alert('Неверный пароль');
        return;
    }
    
    const defaultContent = document.getElementById('default-content');
    const adminContent = document.getElementById('admin-panel-content');
    
    if (defaultContent) defaultContent.classList.add('hidden');
    if (adminContent) adminContent.classList.remove('hidden');
    
    // Загружаем статистику
    loadAdminStats();
}

// Скрыть админ-панель
function hideAdminPanel() {
    const defaultContent = document.getElementById('default-content');
    const adminContent = document.getElementById('admin-panel-content');
    
    if (defaultContent) defaultContent.classList.remove('hidden');
    if (adminContent) adminContent.classList.add('hidden');
}

// Переключение вкладок админ-панели
function switchAdminTab(tabName) {
    // Скрываем все вкладки
    const tabContents = document.querySelectorAll('.admin-tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Убираем активный класс у всех кнопок
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Показываем выбранную вкладку
    const selectedTab = document.getElementById('admin-' + tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Активируем соответствующую кнопку
    const tabButtons = document.querySelectorAll('.admin-tab');
    tabButtons.forEach((btn, index) => {
        const tabNames = ['dashboard', 'users', 'events', 'settings', 'logs'];
        if (tabNames[index] === tabName) {
            btn.classList.add('active');
        }
    });
    
    // Загружаем / обновляем данные для вкладки
    if (tabName === 'logs') {
        loadAdminLogs();
    } else if (tabName === 'events') {
        renderAdminEvents();
    } else if (tabName === 'users') {
        renderAdminUsers();
    } else if (tabName === 'settings') {
        updateApprovedAdminsInfo();
    }
}

// Инициализация админ-панели
function initAdminPanel() {
    // Устанавливаем начальные значения статистики
    loadAdminStats();
    renderAdminEvents();
    renderAdminUsers();
    updateApprovedAdminsInfo();
}

// Загрузка статистики
function loadAdminStats() {
    var totalEvents = getEvents('hakaton').length + getEvents('chempion').length + getEvents('cybersport').length;
    var statEl = document.getElementById('stat-events');
    if (statEl) statEl.textContent = String(totalEvents);
    var usersEl = document.getElementById('stat-users');
    if (usersEl) usersEl.textContent = '127';
    var regEl = document.getElementById('stat-registrations');
    if (regEl) regEl.textContent = '342';
    var sysEl = document.getElementById('stat-system');
    if (sysEl) sysEl.textContent = 'Онлайн';
}

// Вкладки, куда добавляются мероприятия (ключ → ключ localStorage)
var ADMIN_EVENT_TABS = {
    hakaton: { key: 'hakatonEvents', label: 'Хакатоны (vkladka_hakaton.html)' },
    chempion: { key: 'chempionEvents', label: 'Чемпионаты (vkladka_chempion.html)' },
    cybersport: { key: 'cybersportEvents', label: 'Киберспорт (vkladka_cybersport.html)' }
};

function getEvents(tabKey) {
    var config = ADMIN_EVENT_TABS[tabKey];
    if (!config) return [];
    try {
        var raw = localStorage.getItem(config.key);
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.error('Ошибка чтения ' + config.key + ' из localStorage:', e);
        return [];
    }
}

function saveEvents(tabKey, events) {
    var config = ADMIN_EVENT_TABS[tabKey];
    if (!config) return;
    try {
        localStorage.setItem(config.key, JSON.stringify(events));
    } catch (e) {
        console.error('Ошибка записи ' + config.key + ' в localStorage:', e);
        alert('Не удалось сохранить мероприятия (localStorage).');
    }
}

function getHakatonEvents() {
    return getEvents('hakaton');
}

function saveHakatonEvents(events) {
    saveEvents('hakaton', events);
}

// Отрисовка списка мероприятий в админ-панели (все вкладки)
function renderAdminEvents() {
    var tbody = document.getElementById('events-table-body');
    if (!tbody) return;

    var allRows = [];
    var rowIndex = 0;
    ['hakaton', 'chempion', 'cybersport'].forEach(function (tabKey) {
        var config = ADMIN_EVENT_TABS[tabKey];
        var events = getEvents(tabKey);
        var tabLabel = config ? config.label.split(' ')[0] : tabKey;
        events.forEach(function (event, index) {
            rowIndex++;
            var safeId = event.id || index + 1;
            allRows.push({
                rowIndex: rowIndex,
                name: event.name,
                tabLabel: tabLabel,
                tabKey: tabKey,
                safeId: safeId
            });
        });
    });

    tbody.innerHTML = '';

    if (allRows.length === 0) {
        var emptyRow = document.createElement('tr');
        emptyRow.innerHTML = '<td colspan="8" style="text-align:center; padding: 20px; color: #9ca3af;">Мероприятий пока нет. Создайте первое мероприятие через кнопку выше.</td>';
        tbody.appendChild(emptyRow);
        return;
    }

    allRows.forEach(function (row) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + row.rowIndex + '</td><td>' + row.name + '</td><td>' + row.tabLabel + '</td><td>-</td><td>-</td><td>-</td><td><span class="status-badge active">Активно</span></td><td>' +
            '<button class="admin-btn-small" onclick="adminEditEvent(' + row.safeId + ',\'' + row.tabKey + '\')">Редактировать</button> ' +
            '<button class="admin-btn-small danger" onclick="adminDeleteEvent(' + row.safeId + ',\'' + row.tabKey + '\')">Удалить</button></td>';
        tbody.appendChild(tr);
    });
}

// Рендер пользователей и управление доступом к админ-панели
function renderAdminUsers() {
    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    const approved = getApprovedAdminIds();

    const rows = tbody.querySelectorAll('tr');
    rows.forEach(tr => {
        const idCell = tr.querySelector('td');
        if (!idCell) return;
        const id = parseInt(idCell.textContent, 10);
        if (!Number.isFinite(id)) return;

        const actionsCell = tr.querySelector('td:last-child');
        if (!actionsCell) return;

        // Удаляем старые элементы управления, если они уже есть
        const oldToggle = actionsCell.querySelector('.admin-access-toggle');
        const oldBadge = actionsCell.querySelector('.admin-access-badge');
        if (oldToggle) oldToggle.remove();
        if (oldBadge) oldBadge.remove();

        const isApproved = approved.includes(id);

        const badge = document.createElement('span');
        badge.className = 'status-badge admin-access-badge';
        badge.textContent = isApproved ? 'Админ' : 'Не админ';
        badge.style.marginLeft = '8px';

        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'admin-btn-small admin-access-toggle';
        toggleBtn.textContent = isApproved ? 'Убрать доступ' : 'Дать доступ';
        toggleBtn.addEventListener('click', () => {
            let ids = getApprovedAdminIds();
            if (isApproved) {
                ids = ids.filter(x => x !== id);
            } else {
                if (!ids.includes(id)) ids.push(id);
            }
            saveApprovedAdminIds(ids);
            renderAdminUsers();
            updateApprovedAdminsInfo();
        });

        actionsCell.appendChild(badge);
        actionsCell.appendChild(toggleBtn);
    });
}

// Обновление списка одобренных админов (отображение ID)
function updateApprovedAdminsInfo() {
    const el = document.getElementById('admin-approved-ids');
    if (!el) return;
    const ids = getApprovedAdminIds();
    el.textContent = ids.length ? ids.join(', ') : 'Нет одобренных админов';
}

// Функции управления пользователями
function adminAddUser() {
    const name = prompt('Введите ФИО нового пользователя:');
    if (name) {
        alert(`Пользователь "${name}" будет добавлен в систему.`);
        // Здесь должна быть логика добавления пользователя
        loadAdminStats();
    }
}

function adminEditUser(userId) {
    alert(`Редактирование пользователя с ID: ${userId}`);
    // Здесь должна быть логика редактирования пользователя
}

function adminDeleteUser(userId) {
    if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
        alert(`Пользователь с ID: ${userId} будет удален.`);
        // Здесь должна быть логика удаления пользователя
        loadAdminStats();
    }
}

function adminViewUsers() {
    switchAdminTab('users');
}

// Функции управления мероприятиями
function adminCreateEvent() {
    if (!isDeveloper()) {
        alert('Доступ запрещен. Только разработчики могут создавать мероприятия.');
        return;
    }

    var name = prompt('Введите название мероприятия:');
    if (!name) {
        alert('Название обязательно.');
        return;
    }

    var description = prompt('Введите подробное описание мероприятия:') || '';
    var photo = prompt('Укажите путь к изображению (например, images/my-hackathon.jpg). Если оставить пустым, будет заглушка:') || '';

    var tabChoice = prompt('На какую вкладку добавить?\n\n1 - Хакатоны (vkladka_hakaton.html)\n2 - Чемпионаты (vkladka_chempion.html)\n3 - Киберспорт (vkladka_cybersport.html)\n\nВведите 1, 2 или 3:');
    var tabKey = tabChoice === '2' ? 'chempion' : (tabChoice === '3' ? 'cybersport' : 'hakaton');

    var newEvent = {
        id: Date.now(),
        name: name,
        description: description,
        photo: photo,
        tab: tabKey
    };

    var events = getEvents(tabKey);
    events.push(newEvent);
    saveEvents(tabKey, events);

    var tabLabel = ADMIN_EVENT_TABS[tabKey] ? ADMIN_EVENT_TABS[tabKey].label.split(' ')[0] : tabKey;
    alert('Мероприятие "' + name + '" создано и добавлено во вкладку: ' + tabLabel + '.');
    loadAdminStats();
    renderAdminEvents();
}

function adminEditEvent(eventId, tabKey) {
    if (!isDeveloper()) {
        alert('Доступ запрещен. Только разработчики могут редактировать мероприятия.');
        return;
    }
    tabKey = tabKey || 'hakaton';

    var events = getEvents(tabKey);
    var index = -1;
    for (var i = 0; i < events.length; i++) {
        if (events[i].id === eventId) { index = i; break; }
    }
    if (index === -1) {
        alert('Мероприятие не найдено.');
        return;
    }

    var current = events[index];
    var newName = prompt('Изменить название мероприятия:', current.name);
    if (!newName) {
        alert('Название не может быть пустым.');
        return;
    }
    var newDescription = prompt('Изменить подробное описание:', current.description || '') || '';
    var newPhoto = prompt('Изменить путь к изображению (оставьте пустым, чтобы оставить без фото):', current.photo || '') || '';

    events[index] = {
        id: current.id,
        name: newName,
        description: newDescription,
        photo: newPhoto,
        tab: current.tab || tabKey
    };
    saveEvents(tabKey, events);
    alert('Мероприятие обновлено.');
    renderAdminEvents();
}

function adminDeleteEvent(eventId, tabKey) {
    if (!confirm('Вы уверены, что хотите удалить это мероприятие?')) return;
    tabKey = tabKey || 'hakaton';

    var events = getEvents(tabKey);
    var updated = events.filter(function (e) { return e.id !== eventId; });
    if (updated.length === events.length) {
        alert('Мероприятие не найдено.');
        return;
    }
    saveEvents(tabKey, updated);
    alert('Мероприятие удалено.');
    loadAdminStats();
    renderAdminEvents();
}

// Функции системных действий
function adminBackup() {
    alert('Создание резервной копии...');
    // Здесь должна быть логика создания резервной копии
    setTimeout(() => {
        alert('Резервная копия успешно создана!');
    }, 1000);
}

function adminClearCache() {
    if (confirm('Вы уверены, что хотите очистить кэш?')) {
        alert('Кэш очищен!');
        // Здесь должна быть логика очистки кэша
    }
}

// Сохранение настроек
function adminSaveSettings() {
    alert('Настройки сохранены!');
    // Здесь должна быть логика сохранения настроек
}

// Управление логами
function loadAdminLogs() {
    // Логи уже загружены в HTML, здесь можно добавить загрузку с сервера
    console.log('Логи загружены');
}

function adminRefreshLogs() {
    alert('Логи обновлены!');
    loadAdminLogs();
}

function adminClearLogs() {
    if (confirm('Вы уверены, что хотите очистить все логи?')) {
        const logsContainer = document.querySelector('.admin-logs-container');
        if (logsContainer) {
            logsContainer.innerHTML = '<div class="log-entry"><span class="log-message">Логи очищены</span></div>';
        }
    }
}

// Инструкция для активации режима разработчика
// Выполните в консоли браузера: localStorage.setItem('isDeveloper', 'true')
// Для отключения: localStorage.removeItem('isDeveloper')
