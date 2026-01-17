import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import projectAPI from '../../api/projectAPI';

function ProjectDetailsPage() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadDetails() {
      try {
        const res = await projectAPI.getProject(projectId);
        const data = res?.data || res;

        setProject({
          ...data,
          members: Array.isArray(data?.members) ? data.members : [],
        });
      } catch (err) {
        console.error(err);
        setError('Failed to load project');
      } finally {
        setLoading(false);
      }
    }

    loadDetails();
  }, [projectId]);

  if (loading) return <p className="p-6">Loading...</p>;
  if (error) return <p className="p-6 text-red-500">{error}</p>;
  if (!project) return <p className="p-6">Project not found</p>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
      <p className="text-gray-600 mb-4">{project.description}</p>

      <p><strong>Start:</strong> {project.start_date}</p>
      <p><strong>End:</strong> {project.end_date}</p>

      <h2 className="mt-4 font-semibold">Members</h2>
      <ul className="list-disc ml-6">
        {project.members.map((m) => (
          <li key={m.id}>
            {m.first_name || m.username} — {m.role}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ProjectDetailsPage;
