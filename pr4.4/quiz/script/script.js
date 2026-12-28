const btnOpenModal = document.querySelector('#btnOpenModal');
const modalBlock = document.querySelector('#modalBlock');
const closeModal = document.querySelector('#closeModal');
const formAnswers = document.querySelector('#formAnswers');
const questionTitle = document.querySelector('#question');
const prevButton = document.querySelector('#prev');
const nextButton = document.querySelector('#next');
const sendButton = document.querySelector('#send');

const finalAnswers = [];

const DB_URL = 'https://pr4-4-deaa1-default-rtdb.europe-west1.firebasedatabase.app';

let questions = [];

let numberQuestion = 0;

const saveAnswer = () => {
    const checked = [...formAnswers.elements].filter(elem => elem.checked);
    const saved = {
        question: questions[numberQuestion].question,
        answers: checked.map(elem => elem.value)
    };
    finalAnswers[numberQuestion] = saved;
    console.log(`Відповідь на питання ${numberQuestion + 1} збережено у масив finalAnswers:`, saved);
    console.log('finalAnswers:', JSON.parse(JSON.stringify(finalAnswers)));
};

const renderAnswers = (index) => {
    formAnswers.innerHTML = '';
    const previous = finalAnswers[index] ? finalAnswers[index].answers : [];
    questions[index].answers.forEach((answer, i) => {
        const isChecked = previous.includes(answer.title) ? 'checked' : '';
        formAnswers.innerHTML += `
            <div class="answers-item d-flex flex-column">
                <input type="${questions[index].type}" id="answerItem${i}" name="answer" class="d-none" value="${answer.title}" ${isChecked}>
                <label for="answerItem${i}" class="d-flex flex-column justify-content-between">
                    <img class="answerImg" src="${answer.url}" alt="${answer.title}">
                    <span>${answer.title}</span>
                </label>
            </div>
        `;
    });
};

const renderQuestions = (index) => {
    questionTitle.textContent = questions[index].question;
    renderAnswers(index);

    switch (numberQuestion) {
        case 0:
            prevButton.classList.add('d-none');
            nextButton.classList.remove('d-none');
            sendButton.classList.add('d-none');
            break;
        case questions.length - 1:
            prevButton.classList.remove('d-none');
            nextButton.classList.add('d-none');
            sendButton.classList.remove('d-none');
            break;
        default:
            prevButton.classList.remove('d-none');
            nextButton.classList.remove('d-none');
            sendButton.classList.add('d-none');
    }
};

const loadQuestions = async () => {
    const res = await fetch(`${DB_URL}/questions.json`);
    if (!res.ok) {
        throw new Error(`Помилка читання з Firebase: ${res.status}`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data.filter(Boolean) : Object.values(data || {});
};

const saveToFirebase = async () => {
    const payload = {
        date: new Date().toISOString(),
        answers: finalAnswers
    };
    const res = await fetch(`${DB_URL}/answers.json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) {
        throw new Error(`Помилка запису у Firebase: ${res.status}`);
    }
    return res.json();
};

btnOpenModal.addEventListener('click', async () => {
    modalBlock.classList.add('d-block');
    finalAnswers.length = 0;
    numberQuestion = 0;
    questionTitle.textContent = '';
    formAnswers.textContent = 'LOAD';
    prevButton.classList.add('d-none');
    nextButton.classList.add('d-none');
    sendButton.classList.add('d-none');

    try {
        questions = await loadQuestions();
        console.log('Питання отримано з Firebase:', questions);
        renderQuestions(numberQuestion);
    } catch (error) {
        formAnswers.textContent = 'Не вдалося завантажити питання з Firebase';
        console.error(error);
    }
});

closeModal.addEventListener('click', () => {
    modalBlock.classList.remove('d-block');
});

nextButton.addEventListener('click', () => {
    saveAnswer();
    numberQuestion++;
    renderQuestions(numberQuestion);
});

prevButton.addEventListener('click', () => {
    saveAnswer();
    numberQuestion--;
    renderQuestions(numberQuestion);
});

sendButton.addEventListener('click', async () => {
    saveAnswer();
    console.log('Тест завершено. Усі відповіді користувача у масиві finalAnswers:');
    console.table(finalAnswers.map(item => ({ question: item.question, answers: item.answers.join(', ') })));
    console.log('Масив?', Array.isArray(finalAnswers), 'Довжина:', finalAnswers.length);

    sendButton.disabled = true;
    try {
        const result = await saveToFirebase();
        console.log('Відповіді записано у Firebase, ключ запису:', result.name);
        formAnswers.textContent = 'Дякуємо! Відповіді збережено у Firebase';
        sendButton.classList.add('d-none');
        prevButton.classList.add('d-none');
        setTimeout(() => modalBlock.classList.remove('d-block'), 1500);
    } catch (error) {
        console.error(error);
        formAnswers.textContent = 'Не вдалося записати відповіді у Firebase';
    }
    sendButton.disabled = false;
});
