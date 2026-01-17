import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import userAPI from '../../api/userAPI';

function AllMembersView() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const res = await userAPI.getAllUsers();
                setMembers(res.data.results || res.data);
            } catch (err) {
                console.error('Failed to load users', err);
            } finally {
                setLoading(false);
            }
        };

        loadUsers();
    }, []);

    const handleMemberClick = (id) => {
        navigate(`/members/${id}`);
    };

    if (loading) {
        return <div className="p-6">Loading members...</div>;
    }

    return (
        <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-extrabold text-gray-800 mb-6">All Members</h1>

                {members.length === 0 ? (
                    <p className="text-gray-500">No members found.</p>
                ) : (
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {members.map((member) => {
                            const fullName =
                                member.first_name || member.last_name
                                    ? `${member.first_name} ${member.last_name}`.trim()
                                    : member.username;

                            return (
                                <div
                                    key={member.id}
                                    onClick={() => handleMemberClick(member.id)}
                                    className="cursor-pointer bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition"
                                >
                                    {/* Avatar (letter fallback) */}
                                    <div className="h-48 bg-indigo-100 flex items-center justify-center overflow-hidden">
                                        {member.profile_image ? (
                                            <img
                                                src={member.profile_image}
                                                alt={fullName}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-6xl font-bold text-indigo-600">
                                                {fullName.charAt(0)}
                                            </span>
                                        )}
                                    </div>

                                    <div className="p-4 text-center">
                                        <h3 className="text-xl font-bold text-gray-800">
                                            {fullName}
                                        </h3>
                                        <p className="text-sm text-gray-500 uppercase mt-1">
                                            {member.role}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AllMembersView;
