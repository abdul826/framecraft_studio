import { useParams } from 'react-router-dom';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { ProjectEditorForm } from '../../components/admin/ProjectEditorForm.jsx';
import { EmptyState } from '../../components/ui/index.js';
import { sampleProjects } from '../../data/siteData.js';

export function AdminProjectEditorPage({ mode = 'create' }) {
  const { id } = useParams();
  const initialProject = mode === 'edit' ? sampleProjects.find((p) => p.id === id) ?? null : null;

  if (mode === 'edit' && !initialProject) {
    return (
      <EmptyState
        title="Sample project not found"
        description={`No sample project matched ID "${id}". Select a project from the Projects list.`}
      />
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <BackendNotice />
      <ProjectEditorForm initialProject={initialProject} mode={mode} />
    </div>
  );
}
