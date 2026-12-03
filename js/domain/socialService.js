/**
 * socialService.js
 * Handles Mock Users, Friend Connections, and Seed Data
 */
export class SocialService {
    constructor() {
        this.currentUser = null;
        
        // HARDCODED FRIEND CONNECTIONS
        this.connections = [
            { user1: 'maria', user2: 'sarah', status: 'accepted' }
        ];
        // PENDING FRIEND REQUESTS (Alex has requested Maria)
        this.friendRequests = [
            { from: 'alex', to: 'maria', status: 'pending' }
        ];
        // HARDCODED SEED VISITS FOR user/friend ALEX AND SARAH
        this.seedVisits = {
            'sarah': [
                {
                    visitId: 'v_sarah_1',
                    placeName: 'Fruit Stand',
                    latitude: 41.5005, longitude: -81.6840,
                    visitedAt: Date.now() - (30 * 24 * 60 * 60 * 1000),// 30 days ago
                    visibility: 'public',
                    notes: 'their Pound cake bowl is to die for!!!!!'
                },
                {
                    visitId: 'v_sarah_2',
                    placeName: 'Yours truly',
                    latitude: 41.5010, longitude: -81.6825,
                    visitedAt: Date.now() - (4 * 24 * 60 * 60 * 1000), // 4 days ago
                    visibility: 'public',
                    notes: 'Playhouse Square. Had lunch here.'
                }
            ],
            'alex': [
                {
                    visitId: 'v_alex_1',
                    placeName: 'Gochujang',
                    latitude: 41.5012, longitude: -81.6830,
                    visitedAt: Date.now() - (25 * 24 * 60 * 60 * 1000), // 25days ago
                    visibility: 'public',
                    rating: 3, 
                    notes: ' Spicy and delicious!',
                    media: [{ mediaId: 'm_alex_1', mediaUri: 'gochujang.png' }] 
                },
                {
                    visitId: 'v_alex_2',
                    placeName: 'CSU West garage',
                    latitude: 41.4980, longitude: -81.6770,
                    visitedAt: Date.now(),
                    visibility: 'private', //is private!
                    rating: null,
                    notes: '1851 E 17th St, Cleveland, OH 44114'
                }
            ]
        };
    }

    login(username) {
        this.currentUser = username.toLowerCase();
        return this.currentUser;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isFriend(userA, userB) {
        return this.connections.some(c => 
            (c.user1 === userA && c.user2 === userB) || 
            (c.user1 === userB && c.user2 === userA)
        );
    }
    // ---  FRIEND REQUEST LOGIC ---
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

    // Gets ONLY public visits from friends
    // Gets ONLY public visits from friends
    getFeed() {
        if (!this.currentUser) return [];
        let feed = [];
        
        // 1. Loop through hardcoded seed visits (Sarah and Alex)
        Object.keys(this.seedVisits).forEach(userId => {
            if (this.isFriend(this.currentUser, userId)) {
                const userVisits = this.seedVisits[userId];
                const publicVisits = userVisits.filter(v => v.visibility === 'public');
                const visitsWithOwner = publicVisits.map(v => ({ ...v, owner: userId }));
                feed = [...feed, ...visitsWithOwner];
            }
        });

        // 2. Check the "Backend" (localStorage) for public visits created by friends
        const friendsToCheck = this.currentUser === 'maria' ? ['alex', 'sarah'] : ['maria', 'sarah'];

        friendsToCheck.forEach(friendId => {
            const savedData = localStorage.getItem(`ample_visits_${friendId}`);
            if (savedData) {
                const savedVisits = JSON.parse(savedData);
                const publicSavedVisits = savedVisits.filter(v => v.visibility === 'public');
                const visitsWithOwner = publicSavedVisits.map(v => ({ ...v, owner: friendId }));
                feed = [...feed, ...visitsWithOwner];
            }
        });
        
        // Sort feed by newest first
        return feed.sort((a, b) => b.visitedAt - a.visitedAt);
    }

    // Gets ALL visits for the logged-in user (including the hardcoded ones)
    getUserVisits() {
        if (!this.currentUser) return [];
        // If the user is alex or sarah, return their hardcoded visits + any new ones they saved
        return this.seedVisits[this.currentUser] || [];
    }
}

export const socialService = new SocialService();