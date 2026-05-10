// Mock Database
const restaurants = [
    { id: 1, name: "역전우동", category: "Korean", price: 6000, distance: 5, vibe: "solo", rating: 4.2, reviews: 120, emoji: "🍜" },
    { id: 2, name: "김밥천국", category: "Korean", price: 5000, distance: 5, vibe: "quick", rating: 4.0, reviews: 300, emoji: "🍙" },
    { id: 3, name: "홍콩반점", category: "Chinese", price: 8000, distance: 10, vibe: "team", rating: 4.3, reviews: 250, emoji: "짬뽕" }, // Will use emoji character
    { id: 4, name: "마라공방", category: "Chinese", price: 12000, distance: 10, vibe: "team", rating: 4.5, reviews: 180, emoji: "🍲" },
    { id: 5, name: "스시마이우", category: "Japanese", price: 15000, distance: 15, vibe: "date", rating: 4.6, reviews: 400, emoji: "🍣" },
    { id: 6, name: "돈카츠윤", category: "Japanese", price: 11000, distance: 10, vibe: "solo", rating: 4.7, reviews: 320, emoji: "🍱" },
    { id: 7, name: "아웃백", category: "Western", price: 30000, distance: 15, vibe: "team", rating: 4.4, reviews: 800, emoji: "🥩" },
    { id: 8, name: "롤링파스타", category: "Western", price: 9000, distance: 5, vibe: "date", rating: 4.1, reviews: 150, emoji: "🍝" },
    { id: 9, name: "포메인", category: "Asian", price: 10000, distance: 10, vibe: "solo", rating: 4.3, reviews: 210, emoji: "🍜" },
    { id: 10, name: "쉑쉑버거", category: "Fastfood", price: 12000, distance: 10, vibe: "quick", rating: 4.5, reviews: 500, emoji: "🍔" },
    { id: 11, name: "맥도날드", category: "Fastfood", price: 6000, distance: 5, vibe: "quick", rating: 4.0, reviews: 1000, emoji: "🍟" },
    { id: 12, name: "스타벅스", category: "Cafe", price: 7000, distance: 5, vibe: "solo", rating: 4.5, reviews: 900, emoji: "☕" },
    { id: 13, name: "이삭토스트", category: "Fastfood", price: 4000, distance: 5, vibe: "quick", rating: 4.4, reviews: 200, emoji: "🥪" },
    { id: 14, name: "순대국밥명가", category: "Korean", price: 9000, distance: 10, vibe: "solo", rating: 4.6, reviews: 340, emoji: "🥘" },
    { id: 15, name: "인도커리하우스", category: "Asian", price: 14000, distance: 15, vibe: "date", rating: 4.4, reviews: 120, emoji: "🍛" }
];

// Fix emoji for id 3
restaurants[2].emoji = "🍜";

// DOM Elements
const priceRange = document.getElementById('price-range');
const priceDisplay = document.getElementById('price-display');
const spinBtn = document.getElementById('spin-btn');
const retryBtn = document.getElementById('retry-btn');

const filterPanel = document.querySelector('.filter-panel');
const slotSection = document.getElementById('slot-section');
const resultSection = document.getElementById('result-section');

const slotReel = document.getElementById('slot-reel');
const slotMessage = document.getElementById('slot-message');

const winnerContainer = document.getElementById('winner-card-container');
const altTitle = document.getElementById('alt-title');
const altContainer = document.getElementById('alt-cards-container');

// State
let isSpinning = false;

// Format Price
const formatPrice = (value) => {
    if (value == 30000) return "전체";
    return `${parseInt(value).toLocaleString()}원 이하`;
};

// Event Listeners
priceRange.addEventListener('input', (e) => {
    priceDisplay.textContent = formatPrice(e.target.value);
});

spinBtn.addEventListener('click', startRoulette);
retryBtn.addEventListener('click', () => {
    resultSection.classList.add('hidden');
    filterPanel.classList.remove('hidden');
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

function getFilteredRestaurants() {
    // Get filter values
    const locationInput = document.getElementById('location-input').value.toLowerCase();
    
    // Categories
    const checkedCategories = Array.from(document.querySelectorAll('#category-group input:checked')).map(cb => cb.value);
    
    const maxPrice = parseInt(priceRange.value);
    const maxDistance = document.getElementById('distance-select').value;
    const selectedVibe = document.getElementById('vibe-select').value;

    return restaurants.filter(r => {
        // Mock Location logic (Normally would use map API, here just random or skip if empty)
        // Skip location check for mock DB unless it strictly matches something (we just ignore it for now to ensure results)
        
        // Category
        if (checkedCategories.length > 0 && !checkedCategories.includes(r.category)) return false;
        
        // Price
        if (maxPrice < 30000 && r.price > maxPrice) return false;
        
        // Distance
        if (maxDistance !== 'any' && r.distance > parseInt(maxDistance)) return false;
        
        // Vibe
        if (selectedVibe !== 'any' && r.vibe !== selectedVibe) return false;
        
        return true;
    });
}

function startRoulette() {
    if (isSpinning) return;
    
    const candidates = getFilteredRestaurants();
    
    if (candidates.length === 0) {
        alert('조건에 맞는 식당이 없습니다. 필터를 조금 완화해보세요!');
        return;
    }
    
    isSpinning = true;
    
    // UI Transitions
    filterPanel.classList.add('hidden');
    slotSection.classList.remove('hidden');
    resultSection.classList.add('hidden');
    
    slotMessage.textContent = "운명의 메뉴를 고르는 중...";
    
    // Shuffle candidates to create reel items
    const shuffled = [...candidates].sort(() => 0.5 - Math.random());
    // Ensure we have enough items for a good spin animation (duplicate if needed)
    let reelItems = [...shuffled];
    while(reelItems.length < 20) {
        reelItems = reelItems.concat([...shuffled].sort(() => 0.5 - Math.random()));
    }
    
    // The final winner will be the last item (or 3rd to last so it centers)
    // We will pick the 15th item as the target
    const targetIndex = 15;
    const winner = reelItems[targetIndex];
    
    // Alternatives (next 2 unique items)
    const alternatives = [];
    for (let i = 0; i < shuffled.length; i++) {
        if (shuffled[i].id !== winner.id && alternatives.length < 2) {
            alternatives.push(shuffled[i]);
        }
    }

    // Build the reel DOM
    slotReel.innerHTML = '';
    reelItems.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'slot-item';
        div.innerHTML = `<span class="emoji">${item.emoji}</span> ${item.name}`;
        slotReel.appendChild(div);
    });

    // Animate
    // The height of one slot item is 150px
    const itemHeight = 150;
    // We want to land on targetIndex. Since the window is 150px high, landing on it means it's at top 0 relative to window.
    // Calculate final Y position
    const finalY = -(targetIndex * itemHeight);
    
    // Reset reel position
    slotReel.style.transform = `translateY(0px)`;
    slotReel.style.transition = 'none';
    
    // Force reflow
    slotReel.offsetHeight; 
    
    // Start animation
    slotReel.style.transition = 'transform 3s cubic-bezier(0.15, 0.85, 0.35, 1)';
    slotReel.style.transform = `translateY(${finalY}px)`;
    
    // End animation
    setTimeout(() => {
        slotMessage.textContent = "메뉴 선정 완료!";
        setTimeout(() => {
            showResults(winner, alternatives);
            isSpinning = false;
        }, 800);
    }, 3000);
}

function showResults(winner, alternatives) {
    slotSection.classList.add('hidden');
    resultSection.classList.remove('hidden');
    
    // Render Winner
    winnerContainer.innerHTML = createCardHTML(winner, true);
    
    // Render Alternatives
    if (alternatives.length > 0) {
        altTitle.classList.remove('hidden');
        altContainer.innerHTML = alternatives.map(alt => createCardHTML(alt, false)).join('');
    } else {
        altTitle.classList.add('hidden');
        altContainer.innerHTML = '';
    }
    
    // Scroll to results
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function createCardHTML(restaurant, isWinner) {
    const categoryNames = {
        'Korean': '한식',
        'Chinese': '중식',
        'Japanese': '일식',
        'Western': '양식',
        'Asian': '아시안',
        'Fastfood': '패스트푸드',
        'Cafe': '카페'
    };
    
    const bgColors = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
    const randomBg = isWinner ? 'linear-gradient(45deg, #e11d48, #f59e0b)' : `linear-gradient(45deg, #1e293b, ${bgColors[restaurant.id % bgColors.length]})`;
    
    return `
        <div class="restaurant-card">
            <div class="card-img-placeholder" style="background: ${randomBg}">
                ${restaurant.emoji}
                <div class="card-badge">${categoryNames[restaurant.category]}</div>
            </div>
            <div class="card-content">
                <div class="card-header">
                    <div class="card-title">${restaurant.name}</div>
                    <div class="card-rating"><i class="fa-solid fa-star"></i> ${restaurant.rating.toFixed(1)}</div>
                </div>
                <div class="card-meta">
                    <span><i class="fa-solid fa-person-walking"></i> 도보 ${restaurant.distance}분</span>
                    <span><i class="fa-solid fa-won-sign"></i> ${restaurant.price.toLocaleString()}원</span>
                </div>
                <div class="tags">
                    <span class="tag">#${restaurant.vibe === 'solo' ? '혼밥최고' : restaurant.vibe === 'team' ? '회식추천' : restaurant.vibe === 'date' ? '분위기좋은' : '빠른식사'}</span>
                    <span class="tag">리뷰 ${restaurant.reviews}+</span>
                </div>
                <div class="card-actions">
                    <a href="https://map.naver.com/v5/search/${encodeURIComponent(restaurant.name)}" target="_blank" class="action-btn btn-map">
                        <i class="fa-solid fa-map-location-dot"></i> 지도/길찾기
                    </a>
                    <a href="tel:02-123-4567" class="action-btn btn-call">
                        <i class="fa-solid fa-phone"></i> 전화하기
                    </a>
                </div>
            </div>
        </div>
    `;
}
