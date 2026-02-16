const PHRASES = ["#goIndiGo", "On-Time, Everytime", "IndiGo CarGo", "6E Operations", "Indigo Pilot Training Flight Simulator"];
const HERO_IMAGES = ['image1.png', 'image2.png', 'image3.png']; 
const DIRECTORS = [
    { id: 2584824134, tileIndex: 3}, // AviaVey
    { id: 1739114234, tileIndex: 1 }, // Ragz
    { id: 2848225325, tileIndex: 2 }, // Lemoon
    { id: 10352700426, tileIndex: 3 }, // Peter
    { id: 2564116317, tileIndex: 4 }, // Nitro
    { id: 2884455801, tileIndex: 5 }  // Dhruv
];

const GIST_ID = "c93efda20f8323f525057d9ec906bcb7"; // Update this after Step 2
const GIST_URL = `https://api.github.com/gists/${GIST_ID}`;

class SiteEngine {
    constructor() {
        this.idx = 0;
        this.heroIdx = 0;
        this.el = document.getElementById('cycler');
        this.heroEl = document.querySelector('.hero');
        this.init();
    }

    init() {
        this.startCycle();
        this.startHeroSlider();
        this.fetchHeadshots();
        this.updateFlightBoard();
        this.startPromoCarousel(); // Correctly calling the method
        setInterval(() => this.updateFlightBoard(), 60000);
    }

    // This must be its own separate method outside of init()
    startPromoCarousel() {
        const slides = document.querySelectorAll('.carousel-img');
        let current = 0;
        
        // Ensure slides exist before starting timer to avoid errors
        if (slides.length === 0) return;

        setInterval(() => {
            slides[current].classList.remove('active');
            current = (current + 1) % slides.length;
            slides[current].classList.add('active');
        }, 4000); 
    }

    startCycle() {
        setInterval(() => {
            this.el.style.opacity = '0';
            this.el.style.filter = 'blur(10px)';
            this.el.style.transform = 'translateY(-10px)';
            setTimeout(() => {
                this.idx = (this.idx + 1) % PHRASES.length;
                this.el.innerText = PHRASES[this.idx];
                this.el.style.opacity = '1';
                this.el.style.filter = 'blur(0px)';
                this.el.style.transform = 'translateY(0)';
            }, 500);
        }, 5000);
    }

    startHeroSlider() {
        setInterval(() => {
            this.heroIdx = (this.heroIdx + 1) % HERO_IMAGES.length;
            this.heroEl.style.backgroundImage = `linear-gradient(to bottom, rgba(2, 6, 23, 0.3), #011364), url('${HERO_IMAGES[this.heroIdx]}')`;
        }, 5000);
    }

    async fetchHeadshots() {
        const ids = DIRECTORS.map(d => d.id).join(',');
        try {
            const response = await fetch(`https://thumbnails.roproxy.com/v1/users/avatar-headshot?userIds=${ids}&size=420x420&format=Png&isCircular=false`);
            const data = await response.json();
            const tiles = document.querySelectorAll('.pilot-tile img');
            data.data.forEach((imgData, index) => {
                if(tiles[index]) tiles[index].src = imgData.imageUrl;
            });
        } catch (e) { console.error("Headshot error:", e); }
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
                    <div class="f-action">
                        <span class="f-status ${f.status.toLowerCase()}">${f.status}</span>
                        <a href="${f.link}" class="btn-join-mini" target="_blank">JOIN</a>
                    </div>
                </div>
            `).join('');
        } catch (e) { 
            console.error("Board Error:", e);
            board.innerHTML = `<div class="flight-row">Waiting for first flight from Discord...</div>`; 
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new SiteEngine());