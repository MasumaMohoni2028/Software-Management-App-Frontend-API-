import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import projectAPI from '../../api/projectAPI';
import taskAPI from '../../api/taskAPI';

import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import TaskFilterSortBar from './TaskFilterSortBar';
import CommentSection from './CommentSection';

function TaskBoard() {
    // 🔹 Data state
    const { user } = useAuth();
    if (!user) {
        return <p className="p-6">Loading user...</p>;
    }

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [projectMembers, setProjectMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    // 🔹 UI state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [commentTask, setCommentTask] = useState(null);

    const role = user?.role?.toLowerCase();
    const canCreateTask = role === 'admin' || role === 'projectmanager' || role === 'pm';

    const [filters, setFilters] = useState({
        priority: null,
        assigneeId: null,
        searchTerm: '',
        sortBy: 'dueDate',
        sortOrder: 'asc'
    });

    // ADD inside TaskBoard component
    const handleDeleteTask = async (taskId) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;

        try {
            await taskAPI.deleteTask(taskId);
            await loadTasks();
        } catch (err) {
            console.error(err);
            alert('Failed to delete task');
        }
    };
    // =========================
    // UPDATE STATUS  ✅ FIX
    // =========================
    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await taskAPI.patchTask(taskId, { status: newStatus });
            await loadTasks();
        } catch (err) {
            console.error(err);
            alert('Failed to update task status');
        }
    };
    // =========================
    // LOAD TASKS
    // =========================
    useEffect(() => {
        loadTasks();
    }, []);

    const loadTasks = async () => {
        try {
            const res = await taskAPI.getTasks();
            const list = Array.isArray(res.data) ? res.data : res.data?.results || [];

            const mapped = list.map((t) => ({
                id: t.id,
                title: t.title,
                description: t.description,
                status: t.status,
                priority: t.priority,
                dueDate: t.due_date,
                assigneeId: t.assigned_to?.id || null,
                assignee: t.assigned_to?.username || 'Unassigned',
                assigneeAvatar: t.assigned_to?.profile_image || null,
                projectId: t.project?.id,
                projectName: t.project?.title
            }));

            setTasks(mapped);
        } catch (err) {
            console.error(err);
            alert('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };
    // =========================
    // LOAD PROJECTS (for modal)
    // =========================
    const loadProjects = async () => {
        try {
            const res = await projectAPI.getProjects();
            const list = Array.isArray(res.data) ? res.data : res.data?.results || [];

            setProjects(list);
        } catch (err) {
            console.error('Failed to load projects', err);
        }
    };
    // =========================
    // LOAD PROJECT MEMBERS (REQUIRED)
    // =========================
    const loadProjectMembers = async (projectId) => {
        if (!projectId) {
            setProjectMembers([]);
            return;
        }

        try {
            const res = await projectAPI.getProjectMembers(projectId);
            setProjectMembers(res.data || []);
        } catch (err) {
            console.error('Failed to load project members', err);
            setProjectMembers([]);
        }
    };

    // =========================
    // CREATE / UPDATE TASK
    // =========================
    // =========================
    // SAVE TASK (CREATE / UPDATE)
    // =========================
    const handleSaveTask = async (taskData, isEditing) => {
        try {
            // 🔁 Backend expects different field names
            const payload = {
                title: taskData.title,
                description: taskData.description,
                priority: taskData.priority,
                due_date: taskData.dueDate, // ✅ snake_case
                project_id: taskData.projectId,
                assigned_to_id: taskData.assigneeId

            };

            if (isEditing) {
                await taskAPI.updateTask(taskData.id, payload);
            } else {
                await taskAPI.createTask(payload);
            }

            // 🔄 Reload tasks after save
            await loadTasks();

            // 🔒 Close modal
            setIsModalOpen(false);
            setEditingTask(null);
            setProjectMembers([]);
        } catch (err) {
            console.error(err);

            // 🧠 Show backend validation error clearly
            if (err.response?.data) {
                alert(JSON.stringify(err.response.data, null, 2));
            } else {
                alert('Failed to save task');
            }
        }
    };

    // =========================
    // ASSIGNEES
    // =========================
    const assignees = [
        ...new Map(
            tasks
                .filter((t) => t.assigneeId)
                .map((t) => [t.assigneeId, { id: t.assigneeId, username: t.assignee }])
        ).values()
    ];

    // =========================
    // FILTERED TASKS
    // =========================
    const getFilteredTasks = () => {
        let filtered = [...tasks];

        // 🔍 Search
        if (filters.searchTerm) {
            const q = filters.searchTerm.toLowerCase();
            filtered = filtered.filter(
                (t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
            );
        }

        // 🎯 Priority
        if (filters.priority) {
            filtered = filtered.filter((t) => t.priority === filters.priority);
        }

        // 👤 Assignee
        if (filters.assigneeId) {
            filtered = filtered.filter((t) => t.assigneeId === filters.assigneeId);
        }

        // 🔃 Sort — Due Date
        if (filters.sortBy === 'dueDate') {
            filtered.sort((a, b) =>
                filters.sortOrder === 'asc'
                    ? new Date(a.dueDate) - new Date(b.dueDate)
                    : new Date(b.dueDate) - new Date(a.dueDate)
            );
        }

        // 🔃 Sort — Priority
        if (filters.sortBy === 'priority') {
            const order = { low: 1, medium: 2, high: 3, critical: 4 };
            filtered.sort((a, b) =>
                filters.sortOrder === 'asc'
                    ? order[a.priority] - order[b.priority]
                    : order[b.priority] - order[a.priority]
            );
        }

        // 🔃 Sort — Title
        if (filters.sortBy === 'title') {
            filtered.sort((a, b) =>
                filters.sortOrder === 'asc'
                    ? a.title.localeCompare(b.title)
                    : b.title.localeCompare(a.title)
            );
        }

        return filtered;
    };

    if (loading) return <p className="p-6">Loading tasks...</p>;

    return (
        <div className="p-6 space-y-4">
            <TaskFilterSortBar filters={filters} setFilters={setFilters} assignees={assignees} />

            {canCreateTask && (
                <div className="flex justify-end mt-4">
                    <button
                        onClick={() => {
                            loadProjects();
                            setIsModalOpen(true);
                        }}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700"
                    >
                        + Create Task
                    </button>
                </div>
            )}

            <div className="grid grid-cols-3 gap-4">
                {getFilteredTasks().map((task) => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={(t) => setEditingTask(t)}
                        onDelete={() =>  handleDeleteTask(task.id)}
                        onStatusChange={handleStatusChange}
                        onCommentClick={(t) => setCommentTask(t)}
                    />
                ))}
            </div>

            {/* ✅ ADDED MODAL BLOCK */}
            {isModalOpen && canCreateTask && (
                <TaskModal
                    task={editingTask}
                    onClose={() => {
                        setIsModalOpen(false);
                        setEditingTask(null);
                        setProjectMembers([]);
                    }}
                    onSave={handleSaveTask}
                    availableProjects={projects}
                    projectMembers={projectMembers}
                    onProjectChange={loadProjectMembers}
                />
            )}

            {commentTask && (
                <CommentSection task={commentTask} onClose={() => setCommentTask(null)} />
            )}
        </div>
    );
}

export default TaskBoard;
