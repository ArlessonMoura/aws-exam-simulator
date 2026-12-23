import { validateJson } from './jsonValidator.js';

export function getQuestionDomainSlug(question, packageDomainSlug = null) {
    const questionDomainSlug = question.dominio || null;
    if (questionDomainSlug && packageDomainSlug && questionDomainSlug !== packageDomainSlug) {
        throw new Error(
            `O domínio "${questionDomainSlug}" não corresponde à pasta "${packageDomainSlug}".`
        );
    }

    return questionDomainSlug || packageDomainSlug || null;
}

export function mapQuestionForImport(question, {
    certificationId,
    domainId,
    sourceKey
}) {
    if (!Array.isArray(question.alternativas)) {
        throw new Error('As alternativas devem ser informadas como uma lista.');
    }

    const optionIds = question.alternativas.map(option => String(option.id).trim().toUpperCase());
    if (optionIds.some(optionId => !/^[A-H]$/.test(optionId))) {
        throw new Error(`ID de alternativa inválido "${optionIds.find(optionId => !/^[A-H]$/.test(optionId))}". Use A-H.`);
    }
    if (new Set(optionIds).size !== optionIds.length) {
        throw new Error('A questão tem IDs de alternativas duplicados após normalização para A-H.');
    }

    const correctLetters = (question.respostasCorretas || [])
        .map(answer => String(answer).trim().toUpperCase());
    if (new Set(correctLetters).size !== correctLetters.length) {
        throw new Error('A questão contém respostas corretas duplicadas.');
    }
    if (correctLetters.some(answer => !optionIds.includes(answer))) {
        throw new Error('A questão referencia uma resposta correta que não existe nas alternativas A-H.');
    }
    if (correctLetters.length === 0) {
        throw new Error('O gabarito deve apontar para pelo menos uma alternativa correta.');
    }
    if (question.tipo === 'unica' && correctLetters.length !== 1) {
        throw new Error('Questões do tipo "unica" devem ter exatamente uma resposta correta.');
    }
    if (question.tipo === 'multipla' && correctLetters.length < 2) {
        throw new Error('Questões do tipo "multipla" devem ter ao menos duas respostas corretas.');
    }

    const difficulty = question.difficulty || 'medium';
    if (!['easy', 'medium', 'hard'].includes(difficulty)) {
        throw new Error(`Dificuldade inválida "${difficulty}". Use easy, medium ou hard.`);
    }

    return {
        question: {
            certification_id: certificationId,
            domain_id: domainId,
            question_text: question.enunciado,
            question_type: question.tipo === 'multipla' ? 'multiple' : 'single',
            explanation: question.explicacao || '',
            source_key: sourceKey,
            difficulty,
            is_active: true
        },
        options: question.alternativas.map((option, index) => ({
            option_letter: optionIds[index],
            option_text: option.texto,
            is_correct: question.tipo === 'unica' && correctLetters.includes(optionIds[index])
        })),
        correctLetters: question.tipo === 'multipla' ? correctLetters : []
    };
}

export async function makeSourceKey(certificationCode, sourcePath, questionId) {
    const identity = `${certificationCode}:${sourcePath}:${String(questionId)}`;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity));
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    return `json-v1:${hash}`;
}

export async function makeSourceKeyCandidates(
    certificationCode,
    sourcePath,
    sourceFileName,
    questionId,
    domainSlug = null
) {
    const paths = new Set([
        sourcePath,
        `${certificationCode}/${sourceFileName}`,
        `admin/${sourceFileName}`
    ]);
    if (domainSlug) paths.add(`${certificationCode}/${domainSlug}/${sourceFileName}`);
    return Promise.all([...paths].map(candidate =>
        makeSourceKey(certificationCode, candidate, questionId)
    ));
}

export function validateQuestionImportPackage(packageData, domainSlugs) {
    const validation = validateJson(packageData);
    const errors = [...validation.errors];
    const allowedDomains = new Set(domainSlugs);

    if (Array.isArray(packageData?.questoes)) {
        packageData.questoes.forEach((question, index) => {
            if (typeof question?.dominio !== 'string' || question.dominio.trim() === '') {
                errors.push(`Questão ${index + 1}: informe o campo "dominio".`);
            } else if (!allowedDomains.has(question.dominio)) {
                errors.push(
                    `Questão ${index + 1}: domínio "${question.dominio}" não pertence à certificação selecionada.`
                );
            }
        });
    }

    return {
        ...validation,
        valid: errors.length === 0,
        errors
    };
}
