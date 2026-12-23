function formatAnswers(question, selectedIds) {
    if (selectedIds.length === 0) {
        return 'Sem resposta';
    }

    return selectedIds.map(id => {
        const alternative = question.alternativas.find(item => item.id === id);
        return `${id.toUpperCase()}. ${alternative?.texto || id}`;
    }).join('; ');
}

function createDetail(label, value) {
    const detail = document.createElement('p');
    detail.className = 'mb-2';

    const labelElement = document.createElement('strong');
    labelElement.textContent = `${label}: `;

    detail.append(labelElement, document.createTextNode(value));
    return detail;
}

export function renderAnswerReview(container, questionResults) {
    container.replaceChildren();

    const list = document.createElement('div');
    list.className = 'd-grid gap-3';

    questionResults.forEach((questionResult, index) => {
        const { question, userAnswers, isCorrect } = questionResult;
        const unanswered = userAnswers.length === 0;
        const status = unanswered ? 'Não respondida' : isCorrect ? 'Correta' : 'Incorreta';
        const statusClass = unanswered ? 'bg-secondary' : isCorrect ? 'bg-success' : 'bg-danger';

        const card = document.createElement('article');
        card.className = 'card border-0 clay-card';

        const body = document.createElement('div');
        body.className = 'card-body p-3 p-sm-4';

        const header = document.createElement('div');
        header.className = 'd-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2 mb-3';

        const heading = document.createElement('h3');
        heading.className = 'h5 mb-0';
        heading.textContent = `Questão ${index + 1}: ${question.enunciado}`;

        const badge = document.createElement('span');
        badge.className = `badge ${statusClass} align-self-start`;
        badge.textContent = status;

        header.append(heading, badge);
        body.append(
            header,
            createDetail('Sua resposta', formatAnswers(question, userAnswers)),
            createDetail('Resposta correta', formatAnswers(question, question.respostasCorretas))
        );

        if (question.explicacao) {
            const explanation = document.createElement('p');
            explanation.className = 'mb-0 text-secondary';

            const label = document.createElement('strong');
            label.textContent = 'Explicação: ';
            explanation.append(label, document.createTextNode(question.explicacao));
            body.appendChild(explanation);
        }

        card.appendChild(body);
        list.appendChild(card);
    });

    container.appendChild(list);
}
