// Único lugar para renombrar el proyecto: client y admin leen de aquí su
// nombre visible y sus metadatos. Tras cambiarlo, reconstruye (`npx turbo build`).
export interface ProjectIdentity {
  name: string;
  description: string;
}

export const projectIdentity: ProjectIdentity = {
  name: 'Fullstack Template',
  description: 'Plantilla fullstack de Avila Tek.',
};
