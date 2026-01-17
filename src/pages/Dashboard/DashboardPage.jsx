import { useEffect, useState } from 'react';
import taskAPI from '../../api/taskAPI';
import projectAPI from '../../api/projectAPI';
import { fetchNotifications } from '../../api/notificationAPI';

function DashboardPage() {
    // --------------------
    // STATE
    // --------------------
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    // --------------------
    // LOAD DATA FROM BACKEND
    // --------------------
    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                const [taskRes, projectRes, notifRes] = await Promise.all([
                    taskAPI.getTasks(),
                    projectAPI.getProjects(),
                    fetchNotifications()
                ]);

                const taskList = taskRes.data?.results || taskRes.data || [];
                const projectList = projectRes.data?.results || projectRes.data || [];
                const notifList = notifRes.data?.results || notifRes.data || [];

                setTasks(taskList);
                setProjects(projectList);
                setActivities(notifList.slice(0, 5)); // recent 5 activities
            } catch (error) {
                console.error('Dashboard load failed:', error);
            } finally {
                setLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    // --------------------
    // LOADING STATE
    // --------------------
    if (loading) {
        return <div className="p-6">Loading dashboard...</div>;
    }

    // --------------------
    // SUMMARY CALCULATIONS
    // --------------------
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'done').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
    const projectCount = projects.length;

    const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // --------------------
    // UPCOMING DEADLINES
    // --------------------
    const pendingTasks = tasks.filter((t) => t.status !== 'done' && t.due_date);

    // --------------------
    // PROJECT PROGRESS
    // --------------------
    const projectProgress = (projectId) => {
        const projectTasks = tasks.filter(
            (t) => t.project?.id === projectId || t.project === projectId
        );

        if (projectTasks.length === 0) return 0;

        const done = projectTasks.filter((t) => t.status === 'done').length;
        return Math.round((done / projectTasks.length) * 100);
    };

    // --------------------
    // JSX (UI)
    // --------------------
    return (
        <div className="p-6 space-y-8">
            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-5 gap-4">
                <SummaryCard title="TOTAL TASKS" value={totalTasks} />
                <SummaryCard title="COMPLETED" value={completedTasks} />
                <SummaryCard title="IN PROGRESS" value={inProgressTasks} />
                <SummaryCard title="COMP. RATE" value={`${completionRate}%`} />
                <SummaryCard title="PROJECTS" value={projectCount} />
            </div>

            {/* UPCOMING DEADLINES */}
            <div className="bg-red-50 rounded-xl p-4">
                <h3 className="font-bold text-lg text-red-600">Upcoming Deadlines</h3>
                <p className="text-red-500">You have {pendingTasks.length} pending tasks</p>
            </div>

            {/* PROJECT LIST */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg">Your Projects</h3>

                {projects.length === 0 ? (
                    <p className="text-gray-500">No projects found</p>
                ) : (
                    projects.map((p) => (
                        <div key={p.id} className="bg-white rounded-xl p-4 shadow">
                            <div className="flex justify-between mb-2">
                                <div>
                                    <h4 className="font-semibold">{p.title}</h4>
                                    <p className="text-sm text-gray-500">
                                        Due: {p.end_date || 'N/A'}
                                    </p>
                                </div>
                                <span className="text-sm font-bold">{projectProgress(p.id)}%</span>
                            </div>

                            <div className="h-2 bg-gray-200 rounded">
                                <div
                                    className="h-2 bg-green-500 rounded"
                                    style={{
                                        width: `${projectProgress(p.id)}%`
                                    }}
                                />
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* RECENT ACTIVITY */}
            <div className="bg-white rounded-xl p-4 shadow">
                <h3 className="font-bold text-lg mb-3">Recent Activity</h3>

                {activities.length === 0 ? (
                    <p className="text-gray-500">No recent activity</p>
                ) : (
                    <ul className="space-y-2">
                        {activities.map((a) => (
                            <li key={a.id} className="text-sm text-gray-700">
                                <strong>{a.actor?.username}</strong> {a.verb}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

// --------------------
// REUSABLE SUMMARY CARD
// --------------------
function SummaryCard({ title, value }) {
    return (
        <div className="bg-white rounded-xl shadow p-4 text-center">
            <div className="text-gray-500 text-sm">{title}</div>
            <div className="text-2xl font-bold">{value}</div>
        </div>
    );
}

export default DashboardPage;
