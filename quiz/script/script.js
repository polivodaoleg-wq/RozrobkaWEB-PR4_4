
document.addEventListener("DOMContentLoaded", () => {

    'use strict';
    const btnOpenModal = document.querySelector("#btnOpenModal");
    const modalBlock = document.querySelector("#modalBlock");
    const closeModal = document.querySelector("#closeModal");
    const questionTitle = document.querySelector("#question");
    const formAnswers = document.querySelector("#formAnswers");
    const prevButton = document.querySelector("#prev");
    const nextButton = document.querySelector("#next");
    const sendButton = document.querySelector("#send");

    firebase.initializeApp({
        databaseURL: "https://rpz-zefk-15-default-rtdb.europe-west1.firebasedatabase.app/"
    });
    const database = firebase.database();

    let questions = [];
    let numberQuestion = 0;
    const getData = () => {

        questionTitle.textContent = "";
        formAnswers.textContent = "Завантаження...";
        prevButton.classList.add('d-none');
        nextButton.classList.add('d-none');
        sendButton.classList.add('d-none');

        database.ref("questions").once("value")
            .then(snapshot => {
                questions = snapshot.val();
                playTest();
            })
            .catch(error => {
                console.log(error);
                formAnswers.textContent = "Не вдалося завантажити питання";
            });
    };

    btnOpenModal.addEventListener("click", () => {
        modalBlock.classList.add("d-block");
        getData();
    });

    closeModal.addEventListener("click", () => {
        modalBlock.classList.remove("d-block");
    });

    modalBlock.addEventListener("click", (event) => {
        if (event.target === modalBlock) {
            modalBlock.classList.remove("d-block");
        }
    });

    formAnswers.addEventListener("submit", (event) => {
        event.preventDefault();
    });

    const playTest = () => {

        numberQuestion = 0;
        let userAnswers = [];

        const renderAnswers = (index) => {
            questions[index].answers.forEach((answer) => {
                const answerItem = document.createElement("div");
                answerItem.classList.add("answers-item", "d-flex", "flex-column");
                answerItem.innerHTML = `
                    <input type="${questions[index].type}"
                    id="${answer.title}"
                    name="answer"
                    value="${answer.title}"
                    class="d-none">

                    <label for="${answer.title}" class="d-flex flex-column justify-content-between">
                        <img class="answerImg" src="${answer.url}" alt="burger">
                        <span>${answer.title}</span>
                    </label>
                `;
                const saved = userAnswers[index];
                if (saved && saved.answer.includes(answer.title)) {
                    answerItem.querySelector("input").checked = true;
                }
                formAnswers.appendChild(answerItem);
            });
        };

        const renderQuestions = (indexQuestion) => {

            formAnswers.innerHTML = "";
            sendButton.classList.add('d-none');
            questionTitle.textContent = questions[indexQuestion].question;
            renderAnswers(indexQuestion);
            nextButton.classList.remove('d-none');

            if (numberQuestion === 0) {
                prevButton.classList.add('d-none');
            } else {
                prevButton.classList.remove('d-none');
            }
        };

        const saveAnswer = () => {
            const checked = [...formAnswers.elements].filter(elem => elem.checked);

            userAnswers[numberQuestion] = {
                question: questions[numberQuestion].question,
                answer: checked.map(elem => elem.value).join(", ")
            };
        };

        const renderPhone = () => {
            questionTitle.textContent = "Залиште свій номер телефону";
            formAnswers.innerHTML = `
                <input type="tel" class="form-control" id="phone" placeholder="+380">
            `;
            prevButton.classList.add('d-none');
            nextButton.classList.add('d-none');
            sendButton.classList.remove('d-none');
        };

        renderQuestions(numberQuestion);

        prevButton.onclick = () => {
            saveAnswer();
            numberQuestion--;
            renderQuestions(numberQuestion);
        };

        nextButton.onclick = () => {
            saveAnswer();
            numberQuestion++;

            if (numberQuestion < questions.length) {
                renderQuestions(numberQuestion);
            } else {
                renderPhone();
            }
        };

        sendButton.onclick = () => {
            const phone = document.querySelector("#phone").value.trim();

            if (phone === "") {
                alert("Введіть номер телефону");
                return;
            }

            sendButton.classList.add('d-none');

            database.ref("contacts").push({
                phone: phone,
                answers: userAnswers
            })
                .then(() => {
                    questionTitle.textContent = "";
                    formAnswers.textContent = "Дякуємо! Ваше замовлення прийнято";

                    setTimeout(() => {
                        modalBlock.classList.remove("d-block");
                    }, 2000);
                })
                .catch(error => {
                    console.log(error);
                    sendButton.classList.remove('d-none');
                    alert("Помилка відправки");
                });
        };
    };
});
