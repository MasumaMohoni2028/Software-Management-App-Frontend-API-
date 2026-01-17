import { Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import Button from '../common/Button';
import userAPI from '../../api/userAPI';

function ProjectForm({ project, onClose, onSave }) {
    const isEditing = !!project;

    const [formData, setFormData] = useState({
        title: project?.title || '',
        description: project?.description || '',
        start_date: project?.start_date || '',
        end_date: project?.end_date || '',
        members: Array.isArray(project?.members) ? project.members.map((m) => m.id) : []
    });

    const [allUsers, setAllUsers] = useState([]); // ✅ always array

    /* ===========================
       LOAD USERS (FIXED)
    ============================ */
    useEffect(() => {
        userAPI
            .getAllUsers()
            .then((res) => {
                setAllUsers(res.data.results || res.data);
            })

            .catch((err) => {
                console.error('Failed to load users', err);
            });
    }, []);

    /* ===========================
       LOAD PROJECT DATA
    ============================ */
    useEffect(() => {
        if (project) {
            setFormData({
                title: project.title || '',
                description: project.description || '',
                start_date: project.start_date || '',
                end_date: project.end_date || '',
                members: Array.isArray(project.members) ? project.members.map((m) => m.id) : []
            });
        }
    }, [project]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleMembersChange = (e) => {
        const selected = Array.from(e.target.selectedOptions).map((opt) => Number(opt.value));

        setFormData({
            ...formData,
            members: selected
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.title) return alert('Title required');
        if (!formData.end_date) return alert('End date required');

        const payload = {
            title: formData.title,
            description: formData.description,
            start_date: formData.start_date || null,
            end_date: formData.end_date
        };

        if (formData.members.length > 0) {
            payload.members_ids = formData.members;
        }

        onSave(payload);
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-xl font-bold">
                        {isEditing ? 'Edit Project' : 'Create Project'}
                    </h2>

                    <button onClick={onClose} className="text-gray-500">
                        <X />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                        <label>Title</label>
                        <input
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                        />
                    </div>

                    <div>
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                        />
                    </div>

                    <div>
                        <label>Start date</label>
                        <input
                            type="date"
                            name="start_date"
                            value={formData.start_date || ''}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                        />
                    </div>

                    <div>
                        <label>End date *</label>
                        <input
                            type="date"
                            name="end_date"
                            value={formData.end_date || ''}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                        />
                    </div>

                    {/* ✅ MEMBERS MULTI SELECT */}
                    <div>
                        <label>Members</label>
                        <select
                            multiple
                            value={formData.members}
                            onChange={handleMembersChange}
                            className="w-full border p-2 rounded h-32"
                        >
                            {allUsers.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.username} ({u.role})
                                </option>
                            ))}
                        </select>

                        <p className="text-xs text-gray-500 mt-1">
                            Hold Ctrl / Cmd to select multiple members
                        </p>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border rounded"
                        >
                            Cancel
                        </button>

                        <Button type="submit">
                            <Save className="w-4 h-4 mr-1" />
                            {isEditing ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProjectForm;
