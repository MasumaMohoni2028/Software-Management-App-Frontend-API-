// src/pages/Team/MemberID.jsx

const getLoggedInUserTeammates = (loggedInUserId, projects, membersList) => {
    const userId = Number(loggedInUserId);
    if (!userId) return [];

    const userProjects = projects.filter(project =>
        project.members.includes(userId)
    );

    const teammateIds = new Set();

    userProjects.forEach(project => {
        project.members.forEach(id => {
            if (id !== userId) teammateIds.add(id);
        });
    });

    return Array.from(teammateIds)
        .map(id => membersList.find(m => m.id === id))
        .filter(Boolean);
};

export default getLoggedInUserTeammates;
