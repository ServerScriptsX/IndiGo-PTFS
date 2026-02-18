// Replace the entire script.js with this version
const PHRASES = ["#goIndiGo", "On-Time, Everytime", "IndiGo CarGo", "6E Operations"];
const HERO_IMAGES = ['image1.png', '2.jpg', '787 top.png']; 
const DIRECTORS = [
    { id: 2584824134, role: "Chairman", rank: 1 },
    { id: 1739114234, role: "Vice Chairman", rank: 2 },
    { id: 2848225325, role: "COO", rank: 3 },
    { id: 10352700426, role: "Managing Director", rank: 4 },
    { id: 2564116317, role: "Director", rank: 5 },
    { id: 2884455801, role: "Director", rank: 6 }
];

const GIST_ID = "c93efda20f8323f525057d9ec906bcb7";
const GIST_URL = `https://api.github.com/gists/${GIST_ID}`;

class SiteEngine {
    constructor() {
        this.idx = 0;
        this.init();
    }

    init() {
        this.fetchHeadshots();
        this.updateFlightBoard();
        this.syncAnnouncements(); // New: Pulls from Staff Portal updates
        setInterval(() => this.updateFlightBoard(), 60000);
    }

    async syncAnnouncements() {
        const hub = document.getElementById('announcement-feed');
        if(!hub) return;
        try {
            const res = await fetch(GIST_URL);
            const data = await res.json();
            const updates = JSON.parse(data.files["announcements.json"].content);
            
            hub.innerHTML = updates.map(upd => `
                <div class="update-card ${upd.type}">
                    <small>${upd.type.toUpperCase()} • ${upd.date}</small>
                    <p>${upd.content}</p>
                </div>
            `).join('');
        } catch (e) { console.error("Update Sync Error"); }
    }

    async fetchHeadshots() {
        // Sorts directors by rank before fetching images
        const sorted = DIRECTORS.sort((a, b) => a.rank - b.rank);
        const ids = sorted.map(d => d.id).join(',');
        const response = await fetch(`https://thumbnails.roproxy.com/v1/users/avatar-headshot?userIds=${ids}&size=420x420&format=Png&isCircular=false`);
        const data = await response.json();
        const tiles = document.querySelectorAll('.pilot-tile img');
        data.data.forEach((imgData, index) => {
            if(tiles[index]) tiles[index].src = imgData.imageUrl;
        });
    }

    async updateFlightBoard() {
        const board = document.getElementById('flight-list');
        try {
            const res = await fetch(GIST_URL);
            const data = await res.json();
            const flights = JSON.parse(data.files["flights.json"].content);
            board.innerHTML = flights.map(f => `
                <div class="flight-row">
                    <div class="f-time cal-sans">${f.time}</div>
                    <div class="f-dest">${f.dest.toUpperCase()}</div>
                    <div class="f-gate">GATE ${f.gate}</div>
                    <div class="f-status ${f.status.toLowerCase()}">${f.status}</div>
                </div>
            `).join('');
        } catch (e) { board.innerHTML = "Awaiting Dispatch..."; }
    }
}
document.addEventListener('DOMContentLoaded', () => new SiteEngine());