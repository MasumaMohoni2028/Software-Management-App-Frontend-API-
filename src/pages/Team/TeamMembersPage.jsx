import { MessageSquareMore } from 'lucide-react';
import { useEffect, useState } from 'react';

import ChatWidget from '../../components/Chat/ChatWidget';
import { useAuth } from '../../context/AuthContext';
import userAPI from '../../api/userAPI';

function TeamMembersPage() {
    const { user } = useAuth();

    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isGroupChatOpen, setIsGroupChatOpen] = useState(false);

    useEffect(() => {
        const loadMembers = async () => {
            try {
                const res = await userAPI.getMyTeammates();
                console.log('TEAMMATES RESPONSE:', res.data);
                setMembers(res.data || []);
            } catch (err) {
                console.error('Failed to load members', err);
            } finally {
                setLoading(false);
            }
        };

        loadMembers();
    }, []);

    if (loading) {
        return <div className="p-10">Loading team members...</div>;
    }

    return (
        <div className="p-6 md:p-10 bg-gray-50 min-h-screen relative">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-800 mb-2 pt-4">
                            My Teammates
                        </h1>
                        <p className="text-gray-500">Active team members</p>
                        <div className="w-16 h-1 bg-red-500 mt-4" />
                    </div>

                    {/* Chat Button */}
                    <button
                        onClick={() => setIsGroupChatOpen(true)}
                        className="flex items-center gap-2 bg-red-500 text-white px-5 py-2.5 rounded-full font-bold shadow-lg hover:bg-red-600"
                    >
                        <MessageSquareMore className="w-5 h-5" />
                        Chat
                    </button>
                </div>

                {/* Members Grid */}
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {members.map((m) => (
                        <div
                            key={m.id}
                            className="relative bg-white shadow-xl rounded-xl overflow-hidden"
                        >
                            <div className="aspect-square bg-indigo-100 flex items-center justify-center overflow-hidden">
                                {m.profile_image ? (
                                    <img
                                        src={m.profile_image}
                                        alt={m.first_name || m.username}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="text-6xl font-bold text-indigo-600">
                                        {m.first_name
                                            ? m.first_name.charAt(0)
                                            : m.username.charAt(0)}
                                    </span>
                                )}
                            </div>

                            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-center">
                                <h3 className="text-xl font-bold text-white">
                                    {m.first_name || m.username}
                                </h3>
                                <p className="text-sm text-gray-200 uppercase">{m.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat Popup */}
            {isGroupChatOpen && (
                <ChatWidget
                    user={user}
                    teammates={members}
                    projectId={1}
                    onClose={() => setIsGroupChatOpen(false)}
                />
            )}
        </div>
    );
}

export default TeamMembersPage;
