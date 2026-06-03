// --- PWA SERVICE WORKER KAYDI ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').then(registration => {
            console.log('PWA ServiceWorker başarıyla kaydedildi! Kapsam: ', registration.scope);
        }).catch(err => {
            console.log('PWA ServiceWorker kayıt hatası: ', err);
        });
    });
}
// Gelişmiş Hiyerarşik Kategori Ağacı
const categoriesData = {
    "Elektronik": {
        "Telefon": ["Apple", "Samsung", "Xiaomi", "Huawei", "Diğer"],
        "Motor": ["Honda", "Yamaha", "Suzuki", "Vespa", "Diğer"],
        "Otomobil": ["Fiat", "Renault", "Volkswagen", "BMW", "Mercedes", "Diğer"],
        "Bilgisayar": ["Asus", "Apple", "Lenovo", "HP", "Diğer"]
    },
    "Ev Eşyası": {
        "Mobilya": ["IKEA", "Kelebek", "Doğtaş", "Vivense", "Diğer"],
        "Beyaz Eşya": ["Arçelik", "Vestel", "Bosch", "Samsung", "Diğer"]
    },
    "Giyim": {
        "Erkek Giyim": ["Nike", "Adidas", "Zara", "Mavi", "Diğer"],
        "Kadın Giyim": ["Zara", "Mango", "H&M", "Mavi", "Diğer"]
    }
};

const defaultProducts = [
    { id: 1, title: "iPhone 13 128GB", category: "Elektronik", subcategory: "Telefon", brand: "Apple", type: "ikisi", price: 32000, seller: "Ali C.", avatar: "img/indir.jpg", date: "02.06.2026", desc: "Pil sağlığı %89, kutusu var.", mediaImgs: ["https://picsum.photos/400/300?1", "https://picsum.photos/400/300?2"], mediaVid: "" },
    { id: 2, title: "PlayStation 5", category: "Elektronik", subcategory: "Oyun Konsolu", brand: "Sony", type: "takas", price: 0, seller: "Caner K.", avatar: "https://picsum.photos/50?11", date: "02.06.2026", desc: "Sadece PC ile takas olur.", mediaImgs: ["https://picsum.photos/400/300?11", "https://picsum.photos/400/300?12"], mediaVid: "" }
];

function initApp() {
    let currentProducts = JSON.parse(localStorage.getItem('products'));
    if (!currentProducts || currentProducts.length === 0) {
        localStorage.setItem('products', JSON.stringify(defaultProducts));
    }
    
    if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-mode');
    
    let user = JSON.parse(localStorage.getItem('user'));
    if (user && document.getElementById('userArea')) {
        let avatar = user.avatar || 'https://via.placeholder.com/30';
        document.getElementById('userArea').innerHTML = `
            <a href="profil.html" style="display:flex; align-items:center; gap:8px; color:var(--text); font-weight:600; text-decoration:none;">
                <img src="${avatar}" style="width:30px; height:30px; border-radius:50%; object-fit:cover;"> ${user.name}
            </a>`;
    }
}

function checkAuth(targetPage) {
    if(!localStorage.getItem('user')) { 
        alert("Bu işlemi yapmak için giriş yapmalısınız.");
        window.location.href = 'auth.html'; 
    } else if(targetPage) {
        window.location.href = targetPage;
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

// ANA SAYFA FİLTRE VE RENDER SİSTEMİ
function initFilterSelects() {
    let catSelect = document.getElementById('filterCategory');
    if(!catSelect) return;
    catSelect.innerHTML = '<option value="Tümü">Tüm Kategoriler</option>';
    Object.keys(categoriesData).forEach(cat => { catSelect.innerHTML += `<option value="${cat}">${cat}</option>`; });
    updateFilterSubcategories();
}

function updateFilterSubcategories() {
    let cat = document.getElementById('filterCategory').value;
    let subSelect = document.getElementById('filterSubcategory');
    let brandSelect = document.getElementById('filterBrand');
    if (cat === 'Tümü') {
        subSelect.innerHTML = '<option value="Tümü">Tüm Alt Kategoriler</option>';
        brandSelect.innerHTML = '<option value="Tümü">Tüm Markalar</option>';
        subSelect.disabled = brandSelect.disabled = true;
    } else {
        subSelect.disabled = false;
        subSelect.innerHTML = '<option value="Tümü">Tüm Alt Kategoriler</option>';
        Object.keys(categoriesData[cat]).forEach(sub => { subSelect.innerHTML += `<option value="${sub}">${sub}</option>`; });
        updateFilterBrands();
    }
    renderAnaSayfa();
}

function updateFilterBrands() {
    let cat = document.getElementById('filterCategory').value;
    let sub = document.getElementById('filterSubcategory').value;
    let brandSelect = document.getElementById('filterBrand');
    if (sub === 'Tümü') {
        brandSelect.innerHTML = '<option value="Tümü">Tüm Markalar</option>';
        brandSelect.disabled = true;
    } else {
        brandSelect.disabled = false;
        brandSelect.innerHTML = '<option value="Tümü">Tüm Markalar</option>';
        categoriesData[cat][sub].forEach(b => { brandSelect.innerHTML += `<option value="${b}">${b}</option>`; });
    }
    renderAnaSayfa();
}

function renderAnaSayfa() {
    let grid = document.getElementById('urunGrid');
    if (!grid) return;

    let products = JSON.parse(localStorage.getItem('products')) || [];
    let cat = document.getElementById('filterCategory')?.value || 'Tümü';
    let sub = document.getElementById('filterSubcategory')?.value || 'Tümü';
    let brand = document.getElementById('filterBrand')?.value || 'Tümü';
    let minPrice = parseFloat(document.getElementById('minPrice')?.value) || 0;
    let maxPrice = parseFloat(document.getElementById('maxPrice')?.value) || Infinity;
    let search = document.getElementById('searchInput')?.value.toLowerCase() || '';

    let filtered = products.filter(p => {
        let matchCat = (cat === 'Tümü' || p.category === cat);
        let matchSub = (sub === 'Tümü' || p.subcategory === sub);
        let matchBrand = (brand === 'Tümü' || p.brand === brand);
        let matchSearch = p.title.toLowerCase().includes(search) || p.desc.toLowerCase().includes(search);
        let itemPrice = parseFloat(p.price) || 0;
        let matchPrice = (itemPrice >= minPrice && itemPrice <= maxPrice);
        return matchCat && matchSub && matchBrand && matchSearch && matchPrice;
    });

    if(filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:40px; color:var(--text-light);">İlan bulunamadı.</div>`;
        return;
    }

    grid.innerHTML = filtered.map(p => {
        let displayImg = (p.mediaImgs && p.mediaImgs.length > 0) ? p.mediaImgs[0] : 'https://via.placeholder.com/400x300';
        return `
        <div class="card" style="cursor: pointer;" onclick="window.location.href='detay.html?id=${p.id}'">
            <img src="${displayImg}" style="width:100%; height:200px; object-fit:cover;">
            <div class="card-body">
                <div class="user-meta">
                    <img src="${p.avatar || 'https://via.placeholder.com/24'}" class="user-avatar">
                    <span>${p.seller} • ${p.date}</span>
                </div>
                <h3 class="card-title">${p.title}</h3>
                <div style="font-size:0.75rem; color:var(--text-light);">${p.category} > ${p.subcategory}</div>
                <div style="margin-top:auto; padding-top:10px;">
                    ${p.type === 'takas' ? '<span class="trade-tag">SADECE TAKAS</span>' : `<span class="price">${p.price.toLocaleString('tr-TR')} TL</span>`}
                </div>
            </div>
        </div>`;
    }).join('');
}

// İLAN EKLEME (ÇOKLU FOTOĞRAF)
function initListingSelects() {
    let catSelect = document.getElementById('listingCategory');
    if(!catSelect) return;
    catSelect.innerHTML = '<option value="">Seçiniz...</option>';
    Object.keys(categoriesData).forEach(cat => { catSelect.innerHTML += `<option value="${cat}">${cat}</option>`; });
}

function updateListingSubcategories() {
    let cat = document.getElementById('listingCategory').value;
    let subGroup = document.getElementById('subCategoryGroup');
    let subSelect = document.getElementById('listingSubcategory');
    document.getElementById('brandGroup').style.display = 'none';
    if(!cat) { subGroup.style.display = 'none'; } 
    else {
        subGroup.style.display = 'block';
        subSelect.innerHTML = '<option value="">Seçiniz...</option>';
        Object.keys(categoriesData[cat]).forEach(sub => { subSelect.innerHTML += `<option value="${sub}">${sub}</option>`; });
    }
}

function updateListingBrands() {
    let cat = document.getElementById('listingCategory').value;
    let sub = document.getElementById('listingSubcategory').value;
    let brandGroup = document.getElementById('brandGroup');
    let brandSelect = document.getElementById('listingBrand');
    if(!sub) { brandGroup.style.display = 'none'; } 
    else {
        brandGroup.style.display = 'block';
        brandSelect.innerHTML = '<option value="">Seçiniz...</option>';
        categoriesData[cat][sub].forEach(b => { brandSelect.innerHTML += `<option value="${b}">${b}</option>`; });
    }
}

async function saveNewListing() {
    let userStr = localStorage.getItem('user');
    if(!userStr) return alert("Lütfen giriş yapın.");
    let user = JSON.parse(userStr);

    let title = document.getElementById('title').value.trim();
    let cat = document.getElementById('listingCategory').value;
    let sub = document.getElementById('listingSubcategory').value;
    let brand = document.getElementById('listingBrand').value;
    let type = document.getElementById('type').value;
    let priceInput = document.getElementById('price').value;
    let desc = document.getElementById('desc').value.trim();
    
    if(!title || !cat || !sub || !brand) return alert("Lütfen gerekli alanları doldurun.");

    let imgFiles = document.getElementById('mediaImg').files;
    let vidFile = document.getElementById('mediaVid').files[0];
    
    let mediaImgs = [];
    let mediaVid = "";

    if(imgFiles.length > 0) {
        for(let i=0; i < imgFiles.length; i++) {
            await new Promise((resolve) => {
                let r = new FileReader();
                r.onload = (e) => { mediaImgs.push(e.target.result); resolve(); };
                r.readAsDataURL(imgFiles[i]);
            });
        }
    } else {
        mediaImgs.push("https://via.placeholder.com/400x300");
    }

    if(vidFile) {
        await new Promise((resolve) => {
            let r = new FileReader();
            r.onload = (e) => { mediaVid = e.target.result; resolve(); };
            r.readAsDataURL(vidFile);
        });
    }

    let products = JSON.parse(localStorage.getItem('products')) || [];
    products.unshift({
        id: Date.now(), title: title, category: cat, subcategory: sub, brand: brand, type: type,
        price: type === 'takas' ? 0 : (parseFloat(priceInput) || 0),
        seller: user.name, avatar: user.avatar || 'https://via.placeholder.com/50', date: new Date().toLocaleDateString('tr-TR'),
        desc: desc, mediaImgs: mediaImgs, mediaVid: mediaVid
    });
    
    localStorage.setItem('products', JSON.stringify(products));
    window.location.href = 'index.html';
}

// SLIDER YÖNETİMİ
let slideIndex = 0;
function showSlides(n) {
    let slides = document.getElementsByClassName("slide-item");
    if (slides.length === 0) return;
    if (n >= slides.length) {slideIndex = 0}
    if (n < 0) {slideIndex = slides.length - 1}
    for (let i = 0; i < slides.length; i++) { slides[i].classList.remove("active"); }
    slides[slideIndex].classList.add("active");
}
function plusSlides(n) { showSlides(slideIndex += n); }

// DEĞERLENDİRMELER
function renderReviews(id) {
    let reviews = JSON.parse(localStorage.getItem('reviews_' + id)) || [
        { name: "Sistem", rate: 5, text: "Kullanıcılar arası güvenli takas odası aktif.", date: "02.06.2026" }
    ];
    let html = `<div style="margin-top:40px; border-top:1px solid var(--border); padding-top:20px; width: 100%;">
        <h3>Ürün & Satıcı Değerlendirmeleri</h3>
        <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:20px;">` + 
        reviews.map(r => `
            <div style="background:var(--card-bg); padding:15px; border-radius:8px; border:1px solid var(--border);">
                <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                    <strong>${r.name}</strong> <span style="color:var(--text-light); font-size:0.8rem;">${r.date}</span>
                </div>
                <div style="color:#f59e0b; margin-bottom:5px;">${"★".repeat(r.rate)}${"☆".repeat(5-r.rate)}</div>
                <p style="margin:0; font-size:0.9rem;">${r.text}</p>
            </div>`).join('') + `</div>
        <div class="card" style="padding:20px; width:100%; box-sizing:border-box;">
            <h4>Yorum Yap</h4>
            <select id="reviewRate" style="width:100%; padding:10px; border:1px solid var(--border); border-radius:8px; margin-bottom:10px; background:var(--bg); color:var(--text);">
                <option value="5">⭐⭐⭐⭐⭐ Harika</option>
                <option value="4">⭐⭐⭐⭐ İyi</option>
                <option value="3">⭐⭐⭐ Orta</option>
            </select>
            <textarea id="reviewText" rows="2" placeholder="Görüşlerinizi paylaşın..." style="width:100%; box-sizing:border-box; padding:10px; border-radius:8px; border:1px solid var(--border); background:var(--bg); color:var(--text); margin-bottom:10px;"></textarea>
            <button class="btn" onclick="addReview(${id})">Yayınla</button>
        </div></div>`;
    return html;
}

function addReview(id) {
    let text = document.getElementById('reviewText').value.trim();
    let rate = document.getElementById('reviewRate').value;
    if(!text) return;
    let user = JSON.parse(localStorage.getItem('user'));
    let reviews = JSON.parse(localStorage.getItem('reviews_' + id)) || [];
    reviews.push({ name: user ? user.name : "Ziyaretçi", rate: parseInt(rate), text: text, date: new Date().toLocaleDateString('tr-TR') });
    localStorage.setItem('reviews_' + id, JSON.stringify(reviews));
    window.location.reload();
}

// SOHBET VE GELEN KUTUSU SİSTEMİ
let chatInterval = null;
function getChatRoomKey() {
    const urlParams = new URLSearchParams(window.location.search);
    const pId = urlParams.get('productId');
    const buyer = urlParams.get('buyer');
    if (!pId || !buyer) return null;
    return `room_${pId}_${buyer}`;
}

function initChat() {
    let key = getChatRoomKey();
    if(key) {
        let chatData = JSON.parse(localStorage.getItem(key));
        if (!chatData) {
            chatData = { messages: [], buyerOffers: [], sellerOffers: [], buyerApproved: false, sellerApproved: false };
            localStorage.setItem(key, JSON.stringify(chatData));
        }
    }
    
    renderInbox();
    if(!key) return;
    
    syncChatData();
    chatInterval = setInterval(syncChatData, 1000);
}

function renderInbox() {
    let user = JSON.parse(localStorage.getItem('user'));
    if(!user) return;
    let prods = JSON.parse(localStorage.getItem('products')) || [];
    let inboxContainer = document.getElementById('inboxList');
    if(!inboxContainer) return;
    
    inboxContainer.innerHTML = '';
    let hasChats = false;

    for (let i = 0; i < localStorage.length; i++){
        let key = localStorage.key(i);
        if(key.startsWith("room_")) {
            let parts = key.split("_"); 
            let pId = parseInt(parts[1]);
            let buyerName = parts.slice(2).join("_"); 
            let linkedProd = prods.find(x => x.id === pId);

            if(linkedProd && (user.name === buyerName || user.name === linkedProd.seller)) {
                hasChats = true;
                let otherPerson = user.name === buyerName ? linkedProd.seller : buyerName;
                inboxContainer.innerHTML += `
                <div style="padding:10px; margin-bottom:5px; background:var(--card-bg); border-radius:6px; cursor:pointer; border:1px solid var(--border);" onclick="window.location.href='chat.html?productId=${pId}&buyer=${encodeURIComponent(buyerName)}'">
                    <strong style="display:block; font-size:0.9rem;">${otherPerson}</strong>
                    <span style="font-size:0.75rem; color:var(--text-light); text-overflow:ellipsis; overflow:hidden; white-space:nowrap; display:block;">İlan: ${linkedProd.title}</span>
                </div>`;
            }
        }
    }
    if(!hasChats) {
        inboxContainer.innerHTML = '<p style="font-size:0.8rem; color:var(--text-light); text-align:center;">Henüz bir sohbetiniz yok.</p>';
    }
}

function syncChatData() {
    let key = getChatRoomKey();
    if(!key) return;
    let user = JSON.parse(localStorage.getItem('user'));
    if(!user) return;

    let chatData = JSON.parse(localStorage.getItem(key)) || { messages: [], buyerOffers: [], sellerOffers: [], buyerApproved: false, sellerApproved: false };

    let objDiv = document.getElementById('chatMsgs');
    if(objDiv) {
        let oldScrollHeight = objDiv.scrollHeight;
        objDiv.innerHTML = chatData.messages.map(m => `
            <div class="msg ${m.sender === user.name ? 'sent' : 'received'}">
                <span style="font-size:0.7rem; font-weight:bold; display:block; margin-bottom:3px;">${m.sender}</span>
                ${m.text}
            </div>
        `).join('');
        if(objDiv.scrollHeight > oldScrollHeight) { objDiv.scrollTop = objDiv.scrollHeight; }
    }

    if(document.getElementById('myOffersList')) {
        document.getElementById('myOffersList').innerHTML = chatData.buyerOffers.map(o => `<p>• ${o}</p>`).join('');
        document.getElementById('theirOffersList').innerHTML = chatData.sellerOffers.map(o => `<p>• ${o}</p>`).join('');
    }

    let statusBox = document.getElementById('statusBox');
    let lockBtn = document.getElementById('lockBtn');

    if(statusBox && lockBtn) {
        if(chatData.buyerApproved && chatData.sellerApproved) {
            statusBox.innerHTML = "<span style='color:var(--success); font-weight:bold;'>🎉 TAKAS ANLAŞMASI TAMAMLANDI!</span>";
            lockBtn.disabled = true;
            lockBtn.innerText = "İşlem Tamamlandı";
        } else {
            const urlParams = new URLSearchParams(window.location.search);
            let buyerName = urlParams.get('buyer');
            let isBuyer = (user.name === buyerName);
            let myAuthApproved = isBuyer ? chatData.buyerApproved : chatData.sellerApproved;

            lockBtn.innerText = myAuthApproved ? "Onayı Kaldır" : "Teklifi Onayla";
            statusBox.innerHTML = `Alıcı: ${chatData.buyerApproved ? '✔️' : '❌'} | Satıcı: ${chatData.sellerApproved ? '✔️' : '❌'}`;
        }
    }
}

function sendMsg() {
    let input = document.getElementById('chatInput');
    let text = input.value.trim();
    if(!text) return;

    let user = JSON.parse(localStorage.getItem('user'));
    let key = getChatRoomKey();
    if(!key) return;
    
    let chatData = JSON.parse(localStorage.getItem(key)) || { messages: [], buyerOffers: [], sellerOffers: [], buyerApproved: false, sellerApproved: false };
    chatData.messages.push({ sender: user.name, text: text });
    localStorage.setItem(key, JSON.stringify(chatData));
    input.value = '';
    syncChatData();
    renderInbox();
}

function addOfferToPool() {
    let input = document.getElementById('sidebarOfferInput');
    let text = input.value.trim();
    if(!text) return;

    let user = JSON.parse(localStorage.getItem('user'));
    const urlParams = new URLSearchParams(window.location.search);
    let buyerName = urlParams.get('buyer');
    let key = getChatRoomKey();
    if(!key) return;
    
    let chatData = JSON.parse(localStorage.getItem(key)) || { messages: [], buyerOffers: [], sellerOffers: [], buyerApproved: false, sellerApproved: false };

    if(user.name === buyerName) { chatData.buyerOffers.push(text); } 
    else { chatData.sellerOffers.push(text); }
    
    chatData.buyerApproved = chatData.sellerApproved = false;
    localStorage.setItem(key, JSON.stringify(chatData));
    input.value = '';
    syncChatData();
}

function acceptTrade() {
    let user = JSON.parse(localStorage.getItem('user'));
    const urlParams = new URLSearchParams(window.location.search);
    let buyerName = urlParams.get('buyer');
    let key = getChatRoomKey();
    if(!key) return;
    
    let chatData = JSON.parse(localStorage.getItem(key)) || { messages: [], buyerOffers: [], sellerOffers: [], buyerApproved: false, sellerApproved: false };

    if(user.name === buyerName) { chatData.buyerApproved = !chatData.buyerApproved; } 
    else { chatData.sellerApproved = !chatData.sellerApproved; }

    localStorage.setItem(key, JSON.stringify(chatData));
    syncChatData();
}

// PROFİL
function renderProfil() {
    let user = JSON.parse(localStorage.getItem('user'));
    if(!user) return;
    document.getElementById('profileName').innerText = user.name;
    document.getElementById('profileEmail').innerText = "E-Posta: " + user.email;
    document.getElementById('profileTel').innerText = "Telefon: " + user.tel;
    document.getElementById('profileAdres').innerText = "Adres: " + user.adres;

    let prods = JSON.parse(localStorage.getItem('products')) || [];
    let myProds = prods.filter(p => p.seller === user.name);
    
    document.getElementById('myListings').innerHTML = myProds.map(p => `
        <div class="card">
            <img src="${(p.mediaImgs && p.mediaImgs.length > 0) ? p.mediaImgs[0] : 'https://via.placeholder.com/400x300'}" style="width:100%; height:150px; object-fit:cover;">
            <div class="card-body">
                <h4>${p.title}</h4>
                <button class="btn btn-danger" style="background:#ef4444; width:100%; justify-content:center;" onclick="ilanSil(${p.id})">Kaldır</button>
            </div>
        </div>
    `).join('');
}

function ilanSil(id) {
    let prods = JSON.parse(localStorage.getItem('products'));
    localStorage.setItem('products', JSON.stringify(prods.filter(p => p.id !== id)));
    renderProfil();
}

function cikisYap() { localStorage.removeItem('user'); window.location.href = 'index.html'; }

// HESAP SİSTEMİ (GİRİŞ & KAYIT)
function toggleAuthView() {
    let l = document.getElementById('loginBox'); let r = document.getElementById('registerBox');
    if(l.style.display === 'none') { l.style.display='block'; r.style.display='none'; } 
    else { l.style.display='none'; r.style.display='block'; }
}

function kayitIslemi() {
    let ad = document.getElementById('regAd').value.trim();
    let email = document.getElementById('regEmail').value.trim();
    let sifre = document.getElementById('regSifre').value;
    if(!ad || !email || !sifre) return alert("Lütfen gerekli alanları doldurun.");

    let usersList = JSON.parse(localStorage.getItem('usersList')) || [];
    if(usersList.find(u => u.email === email)) return alert("Bu e-posta zaten kayıtlı!");

    let newUser = { name: ad, email: email, sifre: sifre, tel: 'Girilmedi', adres: 'Girilmedi', avatar: '' };
    usersList.push(newUser);
    localStorage.setItem('usersList', JSON.stringify(usersList));

    let sessionUser = { ...newUser }; delete sessionUser.sifre;
    localStorage.setItem('user', JSON.stringify(sessionUser));
    window.location.href = 'index.html';
}

function loginIslemi() {
    let email = document.getElementById('loginEmail').value.trim();
    let sifre = document.getElementById('loginSifre').value;
    if(!email || !sifre) return alert("E-posta ve şifrenizi yazın.");

    let usersList = JSON.parse(localStorage.getItem('usersList')) || [];
    let foundUser = usersList.find(u => u.email === email);

    if(!foundUser || foundUser.sifre !== sifre) return alert("E-posta veya şifre hatalı!");

    let sessionUser = { ...foundUser }; delete sessionUser.sifre;
    localStorage.setItem('user', JSON.stringify(sessionUser));
    window.location.href = 'index.html';
}

window.onload = () => {
    initApp();
    if (document.getElementById('filterCategory')) initFilterSelects();
    if (document.getElementById('listingCategory')) initListingSelects();
    if (document.getElementById('inboxList')) initChat();
    if (document.getElementById('profileName')) renderProfil();
};