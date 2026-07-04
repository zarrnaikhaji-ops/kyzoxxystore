// ============================================================
// FIREBASE CONFIG
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyCyeV6owY2lISDm5pjMAJTZfh91_gMtYWg",
  authDomain: "zaxxxx-6bf16.firebaseapp.com",
  databaseURL: "https://zaxxxx-6bf16-default-rtdb.firebaseio.com",
  projectId: "zaxxxx-6bf16",
  storageBucket: "zaxxxx-6bf16.firebasestorage.app",
  messagingSenderId: "927659178653",
  appId: "1:927659178653:web:b23fbd8335552abcc87274",
  measurementId: "G-N474Y9RK1Q"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ============================================================
// DOM ELEMENTS
// ============================================================
const productGrid = document.getElementById('productGrid');

// ============================================================
// LOAD PRODUCTS
// ============================================================
async function loadProducts() {
  try {
    const snapshot = await db.collection('products').get();
    
    if (snapshot.empty) {
      productGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:3rem;color:rgba(255,255,255,0.2);">
          Belum ada produk
        </div>
      `;
      return;
    }
    
    let html = '';
    snapshot.forEach(doc => {
      const p = doc.data();
      const price = p.type === 'album' ? p.variants?.[0]?.price || 0 : p.price || 0;
      const isAlbum = p.type === 'album';
      
      html += `
        <div class="product-card" onclick="window.location.href='product.html?id=${doc.id}'">
          <div class="image">
            ${p.image ? `<img src="${p.image}" alt="${p.name}" />` : ''}
          </div>
          <div class="name">${p.name || 'Produk'}</div>
          <div class="desc">${p.description || ''}</div>
          <div class="price">Rp ${price.toLocaleString('id-ID')}</div>
          ${isAlbum ? `<div class="badge-album">Multi Varian</div>` : ''}
        </div>
      `;
    });
    
    productGrid.innerHTML = html;
    
  } catch (error) {
    console.error('Error loading products:', error);
    productGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem;color:rgba(255,255,255,0.2);">
        Gagal memuat produk
      </div>
    `;
  }
}

loadProducts();
console.log('ZaxxStore — Home siap!');