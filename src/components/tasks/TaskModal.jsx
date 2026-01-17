// src/components/tasks/TaskModal.jsx
import { X } from 'lucide-react';
import { useState, useEffect } from 'react';

import { useActivity } from '../../context/ActivityContext';
import { useAuth } from '../../context/AuthContext';
import { TASK_PRIORITIES } from '../../utils/constants';
import Button from '../common/Button';

function TaskModal({
    task,
    onClose,
    onSave,
    availableProjects = [],
    projectMembers = [],
    onProjectChange
}) {
    const isEditing = !!task;
    const { user } = useAuth();
    const { logActivity } = useActivity();

    const [title, setTitle] = useState(task?.title || '');
    const [description, setDescription] = useState(task?.description || '');
    const [priority, setPriority] = useState(task?.priority || 'medium');
    const [dueDate, setDueDate] = useState(task?.dueDate || '');
    const [projectId, setProjectId] = useState(
        task?.projectId ? String(task.projectId) : ''
    );

    const [assignedUser, setAssignedUser] = useState(
        task?.assigneeId ? String(task.assigneeId) : ''
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    // Reset members when project changes
    useEffect(() => {
        setAssignedUser('');
    }, [projectId]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isSubmitting) return; // 🛑 STOP duplicate submit
        setIsSubmitting(true);

        if (!projectId) {
           alert('Please select a project');
           setIsSubmitting(false);
           return;
}


        if (!title || !priority || !assignedUser || !dueDate) {
            alert('All required fields must be filled');
            setIsSubmitting(false);
            return;
        }

        const taskData = {
            title,
            description,
            priority,
            dueDate,
            projectId: parseInt(projectId, 10),
            assigneeId: parseInt(assignedUser, 10)
        };

        if (isEditing) {
            taskData.id = task.id;
            taskData.status = task.status;
        }

        logActivity(
            user?.username || 'User',
            isEditing ? 'updated a task' : 'created a task',
            title
        );
        await onSave(taskData, isEditing);
        setIsSubmitting(false);
        //onSave(taskData, isEditing);
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-lg">
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">
                        {isEditing ? 'Edit Task' : 'Create New Task'}
                    </h2>
                    <button onClick={onClose}>
                        <X />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Title"
                        className="w-full border rounded-xl p-3"
                        required
                    />

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Description"
                        className="w-full border rounded-xl p-3"
                    />

                    <select
                        value={projectId}
                        onChange={(e) => {
                            setProjectId(e.target.value);
                            onProjectChange?.(e.target.value);
                        }}
                        className="w-full border rounded-xl p-3"
                        required
                    >
                        <option value="">Select Project</option>
                        {availableProjects.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.title}
                            </option>
                        ))}
                    </select>

                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full border rounded-xl p-3"
                    >
                        {TASK_PRIORITIES.map((p) => (
                            <option key={p.value} value={p.value}>
                                {p.label}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full border rounded-xl p-3"
                        required
                    />

                    <select
                        value={assignedUser}
                        onChange={(e) => setAssignedUser(e.target.value)}
                        className="w-full border rounded-xl p-3"
                        required
                    >
                        <option value="">Assign To</option>
                        {projectMembers.map((m) => (
                            <option key={m.id} value={m.id}>
                                {m.username}
                            </option>
                        ))}
                    </select>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit">
                            {isEditing ? 'Save' : 'Create Task'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default TaskModal;
