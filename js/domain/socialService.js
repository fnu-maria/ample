/**
 * socialService.js
 * Handles Mock Users, Friend Connections, and Seed Data
 */
export class SocialService {
    constructor() {
        this.currentUser = null;
        
        // 1. HARDCODED USERS (For login dropdown)
        this.availableUsers = ['maria', 'alex', 'sarah', 'john', 'emily'];

        // 2. DYNAMIC CONNECTIONS (Stored in memory for the demo)
        // Start with Alex having sent Maria a request
        this.friendRequests = [
            { from: 'alex', to: 'maria', status: 'pending' }
        ];
        
        // Start with Maria and Sarah being friends
        this.connections = [
            { user1: 'maria', user2: 'sarah', status: 'accepted' }
        ];

        // 3. HARDCODED SEED VISITS
        this.seedVisits = {
            'sarah': [
                { visitId: 'v_sarah_1', placeName: 'Fruit Stand', latitude: 41.501134 , longitude: -81.681009, visitedAt: Date.now() - (4 * 24 * 60 * 60 * 1000), visibility: 'public', rating: 4, notes: '1501 Euclid Ave, Cleveland, OH 44115' },
                { visitId: 'v_sarah_2', placeName: 'Yours truly', latitude: 41.5005, longitude: -81.6839, visitedAt: Date.now() - (6 * 24 * 60 * 60 * 1000), visibility: 'public', rating: 5, notes: 'Playhouse Square, 1228 Euclid Ave, Cleveland, OH 44115' }
            ],
            'alex': [
                { visitId: 'v_alex_1', placeName: 'Gochujang', latitude: 41.4993, longitude: -81.6862, visitedAt: Date.now() - (2 * 24 * 60 * 60 * 1000), visibility: 'public', rating: 3, notes: '1350 Euclid Ave Ste 110. Spicy and delicious!', media: [{ mediaId: 'm_alex_1', mediaUri: 'gochujang.png' }] },
                { visitId: 'v_alex_2', placeName: 'CSU West garage', latitude: 41.49800, longitude: -81.67370, visitedAt: Date.now() - (8 * 24 * 60 * 60 * 1000), visibility: 'private', rating: null, notes: '1851 E 17th St, Cleveland, OH 44114' }
            ],
            'john': [
                { visitId: 'v_john_1', placeName: 'CSU Library', latitude: 41.5020, longitude: -81.6750, visitedAt: Date.now() - (1 * 24 * 60 * 60 * 1000), visibility: 'public', rating: 5, notes: 'Studying for finals.' }
            ]
        };
    }

    login(username) {
        this.currentUser = username.toLowerCase();
        return this.currentUser;
    }

    logout() {
        this.currentUser = null;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getAvailableUsers() {
        return this.availableUsers;
    }

    isFriend(userA, userB) {
        return this.connections.some(c => 
            (c.user1 === userA && c.user2 === userB) || 
            (c.user1 === userB && c.user2 === userA)
        );
    }

    // --- FRIEND REQUESTS ---
    getPendingRequestForCurrentUser() {
        return this.friendRequests.find(req => req.to === this.currentUser && req.status === 'pending');
    }

    acceptFriendRequest(fromUser) {
        const req = this.friendRequests.find(r => r.from === fromUser && r.to === this.currentUser);
        if (req) {
            req.status = 'accepted';
            this.connections.push({ user1: fromUser, user2: this.currentUser, status: 'accepted' });
            return true;
        }
        return false;
    }

    sendFriendRequest(toUser) {
        toUser = toUser.toLowerCase();
        
        // Validation Checks
        if (!this.availableUsers.includes(toUser)) return { ok: false, error: "User does not exist." };
        if (toUser === this.currentUser) return { ok: false, error: "You cannot add yourself." };
        if (this.isFriend(this.currentUser, toUser)) return { ok: false, error: "You are already friends." };
        
        const existingReq = this.friendRequests.find(r => r.from === this.currentUser && r.to === toUser && r.status === 'pending');
        if (existingReq) return { ok: false, error: "Friend request already pending." };

        // Create Request
        this.friendRequests.push({ from: this.currentUser, to: toUser, status: 'pending' });
        return { ok: true, message: `Request sent to ${toUser}` };
    }

    // --- FEED ---
    getFeed() {
        if (!this.currentUser) return [];
        let feed = [];
        
        // 1. Hardcoded seed visits from friends
        Object.keys(this.seedVisits).forEach(userId => {
            if (this.isFriend(this.currentUser, userId)) {
                const userVisits = this.seedVisits[userId];
                const publicVisits = userVisits.filter(v => v.visibility === 'public');
                const visitsWithOwner = publicVisits.map(v => ({ ...v, owner: userId }));
                feed = [...feed, ...visitsWithOwner];
            }
        });

        // 2. Local storage visits from friends
        this.availableUsers.forEach(userId => {
            if (userId !== this.currentUser && this.isFriend(this.currentUser, userId)) {
                const savedData = localStorage.getItem(`ample_visits_${userId}`);
                if (savedData) {
                    const savedVisits = JSON.parse(savedData);
                    const publicSavedVisits = savedVisits.filter(v => v.visibility === 'public');
                    const visitsWithOwner = publicSavedVisits.map(v => ({ ...v, owner: userId }));
                    feed = [...feed, ...visitsWithOwner];
                }
            }
        });
        
        return feed.sort((a, b) => b.visitedAt - a.visitedAt);
    }

    getUserVisits() {
        if (!this.currentUser) return [];
        return this.seedVisits[this.currentUser] || [];
    }
}

export const socialService = new SocialService();