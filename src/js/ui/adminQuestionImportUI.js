import { validateQuestionImportPackage } from '../../../supabase/functions/_shared/questionImport.js';
import { importAdminQuestionPackage } from '../admin/adminUsersService.js';
import { getAllCertificationsWithDomains } from '../repositories/certificationRepository.js';
import { isSupabaseConfigured } from '../repositories/supabaseClient.js';

const MAX_FILE_BYTES = 1_000_000;
const MAX_QUESTIONS = 250;

export function createQuestionAuthoringPrompt(certification) {
  const domains = (certification.domains || []).map((domain) => ({
    slug: domain.domain_id,
    nome: domain.name,
  }));
  const template = {
    nomeSimulado: `Questões autorais para ${certification.code}`,
    descricao: 'Questões originais para estudo.',
    tags: ['AWS', certification.code],
    questoes: [
      {
        id: 1,
        dominio: domains[0]?.slug || 'slug-do-dominio',
        enunciado: 'Enunciado da questão.',
        tipo: 'unica',
        alternativas: [
          { id: 'a', texto: 'Alternativa A' },
          { id: 'b', texto: 'Alternativa B' },
          { id: 'c', texto: 'Alternativa C' },
          { id: 'd', texto: 'Alternativa D' },
        ],
        respostasCorretas: ['a'],
        explicacao:
          'a: correta porque [...]. b: incorreta porque [...]. c: incorreta porque [...]. d: incorreta porque [...].',
      },
    ],
  };

  return [
    'Crie um pacote de questões para estudo da certificação AWS abaixo.',
    'Use os documentos e demais materiais anexados como fontes de referência e/ou use documentação oficial AWS e materiais oficiais AWS como fonte de referência. Formule perguntas e alternativas, confira a exatidão técnica e não invente fatos. Distribua as questões pelos domínios permitidos.',
    `Certificação: ${certification.name} (${certification.code}).`,
    `Domínios permitidos (use exatamente o slug): ${JSON.stringify(domains)}.`,
    'Regras: cada questão precisa ter um id único no pacote, o dominio precisa ser um dos slugs acima, tipo deve ser "unica" ou "multipla", alternativas devem usar IDs únicos entre "a" e "h", respostasCorretas deve referenciar IDs existentes, questões "unica" têm exatamente uma resposta correta e questões "multipla" têm duas ou mais. No campo "explicacao", justifique objetivamente cada alternativa: por que cada opção correta está correta e por que cada opção incorreta está errada, identificando-as pelo ID. Relacione cada justificativa ao enunciado; não use explicações genéricas, não se limite a repetir o gabarito e não deixe alternativas sem justificativa.',
    'Retorne somente um objeto JSON válido, sem Markdown, comentários, texto antes ou depois, nem campos fora do formato abaixo:',
    JSON.stringify(template, null, 2),
  ].join('\n\n');
}

export class AdminQuestionImportUI {
  constructor() {
    this.certificationSelect = document.getElementById('admin-question-certification');
    this.fileInput = document.getElementById('admin-question-file');
    this.validateButton = document.getElementById('admin-question-validate');
    this.copyPromptButton = document.getElementById('admin-question-copy-prompt');
    this.importButton = document.getElementById('admin-question-import');
    this.status = document.getElementById('admin-question-import-status');
    this.preview = document.getElementById('admin-question-import-preview');
    this.certifications = [];
    this.pendingImport = null;
    this.isBusy = false;
    this.initialized = false;

    this.certificationSelect.addEventListener('change', () => {
      this.clearPreview();
      this.updateControls();
    });
    this.fileInput.addEventListener('change', () => {
      this.clearPreview();
      this.updateControls();
    });
    this.validateButton.addEventListener('click', () => this.validateFile());
    this.copyPromptButton.addEventListener('click', () => this.copyPrompt());
    this.importButton.addEventListener('click', () => this.importFile());
    this.updateControls();
  }

  async initialize() {
    if (this.initialized) return;
    if (!isSupabaseConfigured()) {
      this.setStatus(
        'Configure o Supabase antes de usar a importação administrativa.',
        'danger',
      );
      return;
    }

    this.setStatus('Carregando certificações e domínios...', 'info');
    try {
      this.certifications = await getAllCertificationsWithDomains();
      this.certificationSelect.replaceChildren(
        new Option('Selecione uma certificação', ''),
      );
      this.certifications.forEach((certification) => {
        this.certificationSelect.add(
          new Option(`${certification.code} — ${certification.name}`, certification.id),
        );
      });
      this.initialized = true;
      this.status.classList.add('d-none');
      this.updateControls();
    } catch (error) {
      console.error('Falha ao carregar certificações para importação:', error);
      this.setStatus(
        `Não foi possível carregar as certificações: ${error.message}`,
        'danger',
      );
    }
  }

  async validateFile() {
    const certification = this.getSelectedCertification();
    const file = this.fileInput.files?.[0];
    if (!certification || !file) return;

    this.isBusy = true;
    this.clearPreview();
    this.setStatus(
      'Lendo e validando o pacote. Nenhuma alteração foi feita no banco.',
      'info',
    );
    this.updateControls();
    try {
      if (!file.name.toLowerCase().endsWith('.json')) {
        throw new Error('Selecione um arquivo com extensão .json.');
      }
      if (file.name.length > 120) {
        throw new Error('O nome do arquivo deve ter no máximo 120 caracteres.');
      }
      if (file.size > MAX_FILE_BYTES) {
        throw new Error('O arquivo deve ter no máximo 1 MB.');
      }

      let packageData;
      try {
        packageData = JSON.parse(await file.text());
      } catch (error) {
        throw new Error(`O arquivo não contém JSON válido: ${error.message}`);
      }
      if (
        !Array.isArray(packageData?.questoes) ||
        packageData.questoes.length < 1 ||
        packageData.questoes.length > MAX_QUESTIONS
      ) {
        throw new Error('O pacote deve conter de 1 a 250 questões.');
      }

      const domainSlugs = (certification.domains || []).map((domain) => domain.domain_id);
      const validation = validateQuestionImportPackage(packageData, domainSlugs);
      if (!validation.valid) {
        this.renderMessages(
          'Corrija os problemas abaixo antes de importar:',
          validation.errors,
        );
        this.setStatus(
          'A validação encontrou erros. Nenhuma alteração foi feita no banco.',
          'danger',
        );
        return;
      }

      this.pendingImport = {
        certificationId: certification.id,
        fileName: file.name,
        packageData,
        questionCount: packageData.questoes.length,
      };
      this.renderMessages(
        `${file.name}: ${packageData.questoes.length} questões válidas para ${certification.code}.`,
        validation.warnings,
      );
      this.setStatus(
        'Prévia validada. Confirme “Enviar para o banco” para gravar as questões.',
        'success',
      );
    } catch (error) {
      this.setStatus(error.message, 'danger');
    } finally {
      this.isBusy = false;
      this.updateControls();
    }
  }

  async importFile() {
    const pending = this.pendingImport;
    if (
      !pending ||
      pending.certificationId !== this.certificationSelect.value ||
      pending.fileName !== this.fileInput.files?.[0]?.name
    ) {
      this.clearPreview();
      this.setStatus(
        'Valide novamente o arquivo e a certificação antes de importar.',
        'warning',
      );
      this.updateControls();
      return;
    }

    this.isBusy = true;
    this.setStatus(
      `Enviando ${pending.questionCount} questões para o Supabase...`,
      'info',
    );
    this.updateControls();
    try {
      const result = await importAdminQuestionPackage({
        certificationId: pending.certificationId,
        sourceFile: pending.fileName,
        packageData: pending.packageData,
      });
      if (result.success !== true || result.importedCount !== pending.questionCount) {
        throw new Error('O serviço não confirmou a importação de todas as questões.');
      }

      this.pendingImport = null;
      this.fileInput.value = '';
      this.renderMessages(
        `Importadas ${result.importedCount} questões para ${result.certificationCode}. Reimportar o mesmo arquivo atualiza os registros existentes.`,
      );
      this.setStatus('Importação concluída com sucesso.', 'success');
    } catch (error) {
      console.error('Falha ao importar questões pelo painel administrativo:', error);
      this.setStatus(
        `Não foi possível concluir a importação: ${error.message}`,
        'danger',
      );
    } finally {
      this.isBusy = false;
      this.updateControls();
    }
  }

  async copyPrompt() {
    const certification = this.getSelectedCertification();
    if (!certification) return;

    try {
      await navigator.clipboard.writeText(createQuestionAuthoringPrompt(certification));
      this.setStatus(
        'Prompt e estrutura JSON copiados. Anexe os materiais de referência à IA.',
        'success',
      );
    } catch (error) {
      console.error('Falha ao copiar o prompt de criação de questões:', error);
      this.setStatus(`Não foi possível copiar o prompt: ${error.message}`, 'danger');
    }
  }

  getSelectedCertification() {
    return (
      this.certifications.find(
        (certification) => certification.id === this.certificationSelect.value,
      ) || null
    );
  }

  clearPreview() {
    this.pendingImport = null;
    this.preview.replaceChildren();
    this.preview.classList.add('d-none');
    this.status.classList.add('d-none');
  }

  renderMessages(message, details = []) {
    this.preview.replaceChildren();
    const summary = document.createElement('p');
    summary.className = 'mb-2';
    summary.textContent = message;
    this.preview.appendChild(summary);

    if (details.length > 0) {
      const list = document.createElement('ul');
      list.className = 'mb-0';
      details.forEach((detail) => {
        const item = document.createElement('li');
        item.textContent = detail;
        list.appendChild(item);
      });
      this.preview.appendChild(list);
    }

    this.preview.classList.remove('d-none');
  }

  setStatus(message, variant) {
    this.status.textContent = message;
    this.status.className = `alert alert-${variant} mt-3`;
    this.status.classList.remove('d-none');
  }

  updateControls() {
    const certification = this.getSelectedCertification();
    const hasDomains = Boolean(certification?.domains?.length);
    const hasFile = Boolean(this.fileInput.files?.length);
    this.certificationSelect.disabled = this.isBusy;
    this.fileInput.disabled = this.isBusy || !hasDomains;
    this.validateButton.disabled = this.isBusy || !hasDomains || !hasFile;
    this.copyPromptButton.disabled = this.isBusy || !hasDomains;
    this.importButton.disabled = this.isBusy || !this.pendingImport;
  }
}
