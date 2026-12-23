import { supabase } from '../repositories/supabaseClient.js';

async function invokeAdminFunction(body) {
  if (!supabase) {
    throw new Error('Supabase não está configurado.');
  }

  const { data, error } = await supabase.functions.invoke('admin-users', { body });
  if (error) {
    let message = error.message;
    if (error.context instanceof Response) {
      try {
        const details = await error.context.clone().json();
        if (typeof details?.error === 'string') {
          message = details.error;
          if (Array.isArray(details.details) && details.details.length > 0) {
            const visibleDetails = details.details.slice(0, 8).join(' · ');
            const hiddenCount = details.details.length - 8;
            message += ` ${visibleDetails}${hiddenCount > 0 ? ` · e mais ${hiddenCount} erro(s)` : ''}`;
          }
        }
      } catch {
        // Keep the Functions client error when the response is not JSON.
      }
    }
    throw new Error(message);
  }
  if (!data) {
    throw new Error('O serviço administrativo retornou uma resposta vazia.');
  }
  return data;
}

export function getAdminUserProfiles(page, pageSize = 25) {
  return invokeAdminFunction({ action: 'list', page, pageSize });
}

export function deleteAdminUserProfile(userId) {
  return invokeAdminFunction({ action: 'delete', userId });
}

export function importAdminQuestionPackage({ certificationId, sourceFile, packageData }) {
  return invokeAdminFunction({
    action: 'import-questions',
    certificationId,
    sourceFile,
    package: packageData
  });
}
