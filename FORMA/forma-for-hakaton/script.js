document.addEventListener('DOMContentLoaded', function() {
    // Получаем название хакатона из URL параметров
    const urlParams = new URLSearchParams(window.location.search);
    const hackathonName = urlParams.get('hackathon') || 'WEB CLASH OF TEAMS';

    // Устанавливаем название мероприятия в заголовке (из карточки, откуда нажали «Записаться»)
    const titleEl = document.querySelector('.text-register');
    if (titleEl) titleEl.textContent = 'Регистрация на: "' + hackathonName + '"';

    // Элементы формы
    const hasTeamYes = document.getElementById('hasTeamYes');
    const hasTeamNo = document.getElementById('hasTeamNo');
    const hasTeamSection = document.getElementById('hasTeamSection');
    const noTeamSection = document.getElementById('noTeamSection');
    const teamNameSection = document.getElementById('teamNameSection');
    const teamNameInput = document.getElementById('teamName');
    
    const needMoreYes = document.getElementById('needMoreYes');
    const needMoreNo = document.getElementById('needMoreNo');
    const needMoreSection = document.getElementById('needMoreSection');
    
    const searchTeamYes = document.getElementById('searchTeamYes');
    const searchTeamNo = document.getElementById('searchTeamNo');
    const searchTeamSection = document.getElementById('searchTeamSection');
    const noSearchTeamSection = document.getElementById('noSearchTeamSection');
    
    const addMemberBtn = document.getElementById('addMemberBtn');
    const teamMembers = document.getElementById('teamMembers');
    const registrationForm = document.getElementById('registrationForm');
    const messageDiv = document.getElementById('message');
    
    // Переменные для отслеживания количества участников
    let memberCount = 1; // Уже есть капитан
    
    // Обработчики для переключения блоков
    hasTeamYes.addEventListener('change', function() {
        if (this.checked) {
            hasTeamSection.classList.remove('hidden');
            noTeamSection.classList.add('hidden');
            teamNameSection.classList.remove('hidden');
            teamNameInput.required = true;
        }
    });
    
    hasTeamNo.addEventListener('change', function() {
        if (this.checked) {
            hasTeamSection.classList.add('hidden');
            noTeamSection.classList.remove('hidden');
            teamNameSection.classList.add('hidden');
            teamNameInput.required = false;
        }
    });
    
    needMoreYes.addEventListener('change', function() {
        if (this.checked) {
            needMoreSection.classList.remove('hidden');
        }
    });
    
    needMoreNo.addEventListener('change', function() {
        if (this.checked) {
            needMoreSection.classList.add('hidden');
        }
    });
    
    searchTeamYes.addEventListener('change', function() {
        if (this.checked) {
            searchTeamSection.classList.remove('hidden');
            noSearchTeamSection.classList.add('hidden');
        }
    });
    
    searchTeamNo.addEventListener('change', function() {
        if (this.checked) {
            searchTeamSection.classList.add('hidden');
            noSearchTeamSection.classList.remove('hidden');
        }
    });
    
    // Добавление участника команды
    addMemberBtn.addEventListener('click', function() {
        memberCount++;
        
        const memberDiv = document.createElement('div');
        memberDiv.className = 'member-item';
        memberDiv.innerHTML = `
            <div class="member-header">
                <div class="member-title">Участник #${memberCount}</div>
                <button type="button" class="remove-member">Удалить</button>
            </div>
            <div class="form-group">
                <label for="member${memberCount}Name">ФИО</label>
                <input type="text" id="member${memberCount}Name" placeholder="Введите ФИО участника" required>
            </div>
            <div class="form-group">
                <label for="member${memberCount}Group">Группа</label>
                <input type="text" id="member${memberCount}Group" placeholder="Введите группу участника" required>
            </div>
        `;
        
        teamMembers.appendChild(memberDiv);
        
        // Добавляем обработчик для кнопки удаления
        const removeBtn = memberDiv.querySelector('.remove-member');
        removeBtn.addEventListener('click', function() {
            memberDiv.remove();
            memberCount--;
        });
    });
    
    // Обработка отправки формы
    registrationForm.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        // Получаем данные из профиля
        const profileName = document.getElementById('profile-name').textContent;
        const profileGroup = document.getElementById('profile-group').textContent;
        
        // Собираем данные формы
        const formData = {
            timestamp: new Date().toISOString(),
            profile: {
                name: profileName,
                group: profileGroup
            },
            hasTeam: document.querySelector('input[name="hasTeam"]:checked').value
        };
        
        // Если есть команда
        if (formData.hasTeam === 'yes') {
            // Название команды
            formData.teamName = teamNameInput.value || 'Без названия';
            
            // Собираем информацию о команде
            formData.team = {
                captain: {
                    name: profileName,
                    group: profileGroup
                },
                members: []
            };
            
            // Добавляем капитана
            formData.team.members.push({
                name: profileName,
                group: profileGroup,
                role: 'captain'
            });
            
            // Добавляем остальных участников
            for (let i = 2; i <= memberCount; i++) {
                const nameInput = document.getElementById(`member${i}Name`);
                const groupInput = document.getElementById(`member${i}Group`);
                
                if (nameInput && groupInput && nameInput.value && groupInput.value) {
                    formData.team.members.push({
                        name: nameInput.value,
                        group: groupInput.value,
                        role: 'member'
                    });
                }
            }
            
            // Нужны ли еще участники
            const needMoreRadio = document.querySelector('input[name="needMore"]:checked');
            formData.needMore = needMoreRadio ? needMoreRadio.value : null;
            
            if (formData.needMore === 'yes') {
                const neededRoles = [];
                document.querySelectorAll('input[name="neededRoles"]:checked').forEach(checkbox => {
                    neededRoles.push(checkbox.value);
                });
                formData.neededRoles = neededRoles;
            }
            
            // Телеграмм капитана
            const captainTelegram = document.getElementById('captainTelegram').value;
            if (captainTelegram) {
                formData.captainTelegram = captainTelegram;
            }
        } 
        // Если нет команды
        else {
            const searchTeamRadio = document.querySelector('input[name="searchTeam"]:checked');
            formData.searchTeam = searchTeamRadio ? searchTeamRadio.value : null;
            
            if (formData.searchTeam === 'yes') {
                formData.specialization = document.getElementById('specialization').value;
                formData.skillsAndExperience = document.getElementById('skillsAndExperience').value;
            } else {
                formData.userTelegram = document.getElementById('userTelegram').value;
            }
        }
        
        // Показываем сообщение о загрузке
        showMessage('Отправка данных...', 'loading');
        
        try {
            // Отправляем данные на сервер
            const success = await sendToServer(formData);
            
            if (success) {
                showMessage('Заявка успешно отправлена!', 'success');
                
                // Сбрасываем форму
                setTimeout(() => {
                    registrationForm.reset();
                    
                    // Скрываем дополнительные блоки
                    hasTeamSection.classList.add('hidden');
                    noTeamSection.classList.add('hidden');
                    teamNameSection.classList.add('hidden');
                    needMoreSection.classList.add('hidden');
                    searchTeamSection.classList.add('hidden');
                    noSearchTeamSection.classList.add('hidden');
                    
                    // Очищаем участников команды (оставляем только капитана)
                    while (teamMembers.children.length > 1) {
                        teamMembers.removeChild(teamMembers.lastChild);
                    }
                    memberCount = 1;
                    
                    // Сбрасываем radio кнопки
                    document.querySelectorAll('input[type="radio"]').forEach(radio => {
                        radio.checked = false;
                    });
                    
                    // Сбрасываем checkbox
                    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
                        checkbox.checked = false;
                    });
                    
                    // Сбрасываем select
                    document.getElementById('specialization').selectedIndex = 0;
                }, 1500);
            } else {
                showMessage('Ошибка при сохранении данных', 'error');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showMessage('Произошла ошибка при отправке формы', 'error');
        }
    });
    
    // Функция для отправки данных на сервер
    async function sendToServer(data) {
        try {
            // Отправляем данные на сервер
            const response = await fetch('/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            return result.success;
        } catch (error) {
            console.error('Ошибка при отправке на сервер:', error);
            return false;
        }
    }
    
    // Функция для показа сообщений
    function showMessage(text, type) {
        messageDiv.textContent = text;
        messageDiv.className = 'message ' + type;
        messageDiv.style.display = 'block';
        
        // Автоматически скрываем сообщение об успехе через 5 секунд
        if (type === 'success') {
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 5000);
        }
    }
});
console.log('Данные для отправки:', JSON.stringify(formData, null, 2));