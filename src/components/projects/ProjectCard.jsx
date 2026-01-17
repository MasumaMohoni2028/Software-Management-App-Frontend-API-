import { Calendar, Edit, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

function ProjectCard({ project, onEdit, onDelete }) {
  const members = Array.isArray(project?.members) ? project.members : [];

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <Link to={`/projects/${project.id}`} className="text-lg font-bold">
        {project?.title}
      </Link>

      <p className="text-sm text-gray-600">{project?.description}</p>

      <p className="text-xs mt-2">
        <b>Members:</b> {members.length}
      </p>

      <div className="text-xs mt-1 flex gap-1 items-center">
        <Calendar className="w-3 h-3" />
        <span>{project?.end_date || "No deadline"}</span>
      </div>

      <div className="flex gap-3 mt-3">
        {onEdit && (
          <button
            className="text-blue-600"
            onClick={() => onEdit(project)}   // ✅ pass project
          >
            <Edit />
          </button>
        )}

        {onDelete && (
          <button
            className="text-red-600"
            onClick={() => onDelete(project.id)}
          >
            <Trash2 />
          </button>
        )}
      </div>
    </div>
  );
}

export default ProjectCard;
