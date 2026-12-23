// Shared JSON validator for browser, Node.js import, and Supabase Edge Functions.
// Validação robusta de arquivos JSON de questões

/**
 * Valida um objeto JSON conforme o schema do simulador
 * @param {Object} jsonContent - Conteúdo JSON a ser validado
 * @returns {Object} - { valid: boolean, errors: Array<string>, warnings: Array<string> }
 */
export function validateJson(jsonContent) {
    const errors = [];
    const warnings = [];

    // Validar que é um objeto
    if (typeof jsonContent !== 'object' || jsonContent === null || Array.isArray(jsonContent)) {
        return {
            valid: false,
            errors: ['O JSON deve ser um objeto, não um array ou valor primitivo.'],
            warnings: []
        };
    }

    // Validar campos obrigatórios do nível do simulado
    const requiredFields = ['nomeSimulado', 'descricao', 'tags', 'questoes'];
    for (const field of requiredFields) {
        if (!(field in jsonContent)) {
            errors.push(`Campo obrigatório '${field}' ausente.`);
        }
    }

    // Validar tipos dos campos do simulado
    if (jsonContent.nomeSimulado && typeof jsonContent.nomeSimulado !== 'string') {
        errors.push('Campo "nomeSimulado" deve ser uma string.');
    }

    if (jsonContent.descricao && typeof jsonContent.descricao !== 'string') {
        errors.push('Campo "descricao" deve ser uma string.');
    }

    if (jsonContent.tags && !Array.isArray(jsonContent.tags)) {
        errors.push('Campo "tags" deve ser um array.');
    } else if (jsonContent.tags && Array.isArray(jsonContent.tags)) {
        // Validar que cada tag é uma string
        jsonContent.tags.forEach((tag, index) => {
            if (typeof tag !== 'string') {
                errors.push(`Tag no índice ${index} deve ser uma string.`);
            }
        });
    }

    if (jsonContent.questoes && !Array.isArray(jsonContent.questoes)) {
        errors.push('Campo "questoes" deve ser um array.');
    }

    // Se há erros fundamentais, retornar antes de validar questões
    if (errors.length > 2) {
        return { valid: false, errors, warnings };
    }

    // Validar questões se o array existe
    if (jsonContent.questoes && Array.isArray(jsonContent.questoes)) {
        if (jsonContent.questoes.length === 0) {
            errors.push('O array "questoes" deve conter pelo menos uma questão.');
        } else {
            // Validar cada questão
            jsonContent.questoes.forEach((questao, index) => {
                const questaoErrors = validateQuestao(questao, index + 1);
                errors.push(...questaoErrors.errors);
                warnings.push(...questaoErrors.warnings);
            });

            // Verificar IDs duplicados
            const ids = jsonContent.questoes.map(q => q.id);
            const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
            if (duplicateIds.length > 0) {
                errors.push(`IDs de questões duplicados encontrados: ${duplicateIds.join(', ')}`);
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors,
        warnings
    };
}

/**
 * Valida uma questão individual
 * @param {Object} questao - Objeto da questão
 * @param {number} numero - Número da questão (para mensagens de erro)
 * @returns {Object} - { errors: Array<string>, warnings: Array<string> }
 */
function validateQuestao(questao, numero) {
    const errors = [];
    const warnings = [];

    if (typeof questao !== 'object' || questao === null || Array.isArray(questao)) {
        return {
            errors: [`Questão ${numero}: deve ser um objeto.`],
            warnings
        };
    }

    if ('dominio' in questao &&
        (typeof questao.dominio !== 'string' ||
         !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(questao.dominio))) {
        errors.push(
            `Questão ${numero}: campo 'dominio' deve ser um slug em letras minúsculas, ` +
            'por exemplo "development" ou "troubleshooting".'
        );
    }

    // Validar campos obrigatórios da questão
    const requiredFields = ['id', 'enunciado', 'tipo', 'alternativas', 'respostasCorretas', 'explicacao'];
    for (const field of requiredFields) {
        if (!(field in questao)) {
            errors.push(`Questão ${numero}: Campo obrigatório '${field}' ausente.`);
        }
    }

    // Validar ID
    if (questao.id === undefined || questao.id === null) {
        errors.push(`Questão ${numero}: Campo 'id' não pode ser nulo ou indefinido.`);
    }

    // Validar enunciado
    if (questao.enunciado && typeof questao.enunciado !== 'string') {
        errors.push(`Questão ${numero}: Campo 'enunciado' deve ser uma string.`);
    } else if (questao.enunciado && questao.enunciado.trim() === '') {
        errors.push(`Questão ${numero}: Campo 'enunciado' não pode estar vazio.`);
    }

    // Validar tipo
    if (questao.tipo) {
        if (typeof questao.tipo !== 'string') {
            errors.push(`Questão ${numero}: Campo 'tipo' deve ser uma string.`);
        } else if (!['unica', 'multipla'].includes(questao.tipo)) {
            errors.push(`Questão ${numero}: Tipo '${questao.tipo}' não é válido. Use 'unica' ou 'multipla'.`);
        }
    }

    // Validar alternativas
    if (questao.alternativas) {
        if (!Array.isArray(questao.alternativas)) {
            errors.push(`Questão ${numero}: Campo 'alternativas' deve ser um array.`);
        } else if (questao.alternativas.length < 2) {
            errors.push(`Questão ${numero}: Deve haver pelo menos 2 alternativas.`);
        } else {
            // Validar cada alternativa
            const alternativeIds = [];
            questao.alternativas.forEach((alt, altIndex) => {
                if (typeof alt !== 'object' || alt === null) {
                    errors.push(`Questão ${numero}: Alternativa ${altIndex + 1} deve ser um objeto.`);
                } else {
                    if (!('id' in alt)) {
                        errors.push(`Questão ${numero}: Alternativa ${altIndex + 1} não possui campo 'id'.`);
                    } else {
                        if (typeof alt.id !== 'string') {
                            errors.push(`Questão ${numero}: ID da alternativa ${altIndex + 1} deve ser uma string.`);
                        } else {
                            alternativeIds.push(alt.id);
                        }
                    }

                    if (!('texto' in alt)) {
                        errors.push(`Questão ${numero}: Alternativa ${altIndex + 1} não possui campo 'texto'.`);
                    } else if (typeof alt.texto !== 'string') {
                        errors.push(`Questão ${numero}: Texto da alternativa ${altIndex + 1} deve ser uma string.`);
                    } else if (alt.texto.trim() === '') {
                        errors.push(`Questão ${numero}: Texto da alternativa ${altIndex + 1} não pode estar vazio.`);
                    }
                }
            });

            // Verificar IDs duplicados nas alternativas
            const duplicateAltIds = alternativeIds.filter((id, i) => alternativeIds.indexOf(id) !== i);
            if (duplicateAltIds.length > 0) {
                errors.push(`Questão ${numero}: IDs de alternativas duplicados: ${duplicateAltIds.join(', ')}`);
            }
        }
    }

    // Validar respostas corretas
    if (questao.respostasCorretas) {
        if (!Array.isArray(questao.respostasCorretas)) {
            errors.push(`Questão ${numero}: Campo 'respostasCorretas' deve ser um array.`);
        } else if (questao.respostasCorretas.length === 0) {
            errors.push(`Questão ${numero}: Deve haver pelo menos uma resposta correta.`);
        } else {
            // Validar que cada resposta correta é uma string
            questao.respostasCorretas.forEach((resp, respIndex) => {
                if (typeof resp !== 'string') {
                    errors.push(`Questão ${numero}: Resposta correta ${respIndex + 1} deve ser uma string.`);
                }
            });

            // Validar que as respostas corretas existem nas alternativas
            if (questao.alternativas && Array.isArray(questao.alternativas)) {
                const validIds = questao.alternativas.map(alt => alt.id);
                const invalidResponses = questao.respostasCorretas.filter(
                    resp => !validIds.includes(resp)
                );

                if (invalidResponses.length > 0) {
                    errors.push(
                        `Questão ${numero}: As respostas corretas "${invalidResponses.join(', ')}" não existem nas alternativas.`
                    );
                }
            }

            // Validar coerência entre tipo e quantidade de respostas
            if (questao.tipo === 'unica' && questao.respostasCorretas.length > 1) {
                warnings.push(
                    `Questão ${numero}: Tipo é 'unica' mas há ${questao.respostasCorretas.length} respostas corretas. Esperado: 1.`
                );
            }

            if (questao.tipo === 'multipla' && questao.respostasCorretas.length === 1) {
                warnings.push(
                    `Questão ${numero}: Tipo é 'multipla' mas há apenas 1 resposta correta. Considere mudar para 'unica'.`
                );
            }
        }
    }

    // Validar explicação
    if (questao.explicacao && typeof questao.explicacao !== 'string') {
        errors.push(`Questão ${numero}: Campo 'explicacao' deve ser uma string.`);
    } else if (questao.explicacao && questao.explicacao.trim() === '') {
        warnings.push(`Questão ${numero}: Campo 'explicacao' está vazio. Considere adicionar uma explicação.`);
    }

    return { errors, warnings };
}

/**
 * Valida a extensão do arquivo
 * @param {string} filename - Nome do arquivo
 * @returns {boolean} - true se a extensão for válida
 */
export function validateFileExtension(filename) {
    if (!filename) return false;
    const extension = filename.split('.').pop().toLowerCase();
    return extension === 'json';
}

/**
 * Tenta fazer parse de uma string JSON
 * @param {string} jsonString - String JSON
 * @returns {Object} - { valid: boolean, data: Object|null, error: string|null }
 */
export function parseJson(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        return {
            valid: true,
            data,
            error: null
        };
    } catch (error) {
        return {
            valid: false,
            data: null,
            error: `JSON inválido: ${error.message}`
        };
    }
}

/**
 * Sanitiza strings para prevenir XSS
 * @param {string} str - String a ser sanitizada
 * @returns {string} - String sanitizada
 */
export function sanitizeString(str) {
    if (typeof str !== 'string') return str;
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Sanitiza um objeto JSON completamente
 * @param {Object} obj - Objeto a ser sanitizado
 * @returns {Object} - Objeto sanitizado
 */
export function sanitizeJsonObject(obj) {
    if (typeof obj !== 'object' || obj === null) {
        return obj;
    }

    if (Array.isArray(obj)) {
        return obj.map(item => sanitizeJsonObject(item));
    }

    const sanitized = {};
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            if (typeof obj[key] === 'string') {
                sanitized[key] = sanitizeString(obj[key]);
            } else if (typeof obj[key] === 'object') {
                sanitized[key] = sanitizeJsonObject(obj[key]);
            } else {
                sanitized[key] = obj[key];
            }
        }
    }

    return sanitized;
}