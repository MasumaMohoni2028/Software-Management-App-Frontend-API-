import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import Button from "../../components/common/Button";
import ProjectForm from "../../components/projects/ProjectForm";
import ProjectCard from "../../components/projects/ProjectCard";
import projectAPI from "../../api/projectAPI";

function ProjectListPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  // 🔄 load projects
  const loadProjects = async () => {
    try {
      const res = await projectAPI.getProjects();
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.results || [];
      setProjects(list);
    } catch (err) {
      setError("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // 💾 create / update
  const handleSave = async (payload) => {
    try {
      if (editingProject) {
        await projectAPI.updateProject(editingProject.id, payload);
      } else {
        await projectAPI.createProject(payload);
      }

      setIsModalOpen(false);
      setEditingProject(null);
      loadProjects();
    } catch (err) {
      console.error(err);
      alert("Failed to save project");
    }
  };

  // 🗑 delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;

    try {
      await projectAPI.deleteProject(id);
      loadProjects();
    } catch (err) {
      alert("Failed to delete project");
    }
  };

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Projects</h1>

        {/* ✅ CREATE BUTTON FIXED */}
        <Button
          onClick={() => {
            setEditingProject(null);
            setIsModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4 mr-1" />
          Create Project
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onEdit={(proj) => {
              setEditingProject(proj);
              setIsModalOpen(true);
            }}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* ✅ MODAL RENDER */}
      {isModalOpen && (
        <ProjectForm
          project={editingProject}
          onClose={() => {
            setIsModalOpen(false);
            setEditingProject(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default ProjectListPage;
