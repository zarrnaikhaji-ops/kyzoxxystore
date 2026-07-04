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
// ADMIN CREDENTIALS
// ============================================================
const ADMIN_USERNAME = 'zaxxstr01';
const ADMIN_PASSWORD = '323';

// ============================================================
// DOM ELEMENTS
// ============================================================
const adminLogin = document.getElementById('adminLogin');
const adminDashboard = document.getElementById('adminDashboard');
const adminUsername = document.getElementById('adminUsername');
const adminPassword = document.getElementById('adminPassword');
const adminLoginBtn = document.getElementById('adminLoginBtn');
const loginError = document.getElementById('loginError');
const adminUserDisplay = document.getElementById('adminUserDisplay');
const adminLogoutBtn = document.getElementById('adminLogoutBtn');
const adminProductList = document.getElementById('adminProductList');
const adminOrderList = document.getElementById('adminOrderList');
const verifyList = document.getElementById('verifyList');
const restockList = document.getElementById('restockList');

const addProductForm = document.getElementById('addProductForm');
const prodName = document.getElementById('prodName');
const prodDesc = document.getElementById('prodDesc');
const prodImage = document.getElementById('prodImage');
const prodType = document.getElementById('prodType');
const prodPrice = document.getElementById('prodPrice');
const prodContent = document.getElementById('prodContent');
const useRandom = document.getElementById('useRandom');
const prodRandomContent = document.getElementById('prodRandomContent');
const useKeyList = document.getElementById('useKeyList');
const prodKeyList = document.getElementById('prodKeyList');
const singleFields = document.getElementById('singleFields');
const albumFields = document.getElementById('albumFields');
const stockFields = document.getElementById('stockFields');
const variantList = document.getElementById('variantList');
const addVariantBtn = document.getElementById('addVariantBtn');

const editModal = document.getElementById('editModal');
const editName = document.getElementById('editName');
const editDesc = document.getElementById('editDesc');
const editPrice = document.getElementById('editPrice');
const editContent = document.getElementById('editContent');
const editProductForm = document.getElementById('editProductForm');
const deleteProductBtn = document.getElementById('deleteProductBtn');
const modalClose = document.querySelectorAll('.modal-close');

let editProductId = null;

// ============================================================
// SHOW/HIDE RANDOM CONTENT
// ============================================================
useRandom.addEventListener('change', function() {
  prodRandomContent.style.display = this.checked ? 'block' : 'none';
});

// ============================================================
// SHOW/HIDE KEY LIST
// ============================================================
useKeyList.addEventListener('change', function() {
  prodKeyList.style.display = this.checked ? 'block' : 'none';
});

// ============================================================
// TABS
// ============================================================
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ============================================================
// ADMIN LOGIN
// ============================================================
adminLoginBtn.addEventListener('click', () => {
  const username = adminUsername.value.trim();
  const password = adminPassword.value.trim();
  
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    adminLogin.style.display = 'none';
    adminDashboard.style.display = 'block';
    adminUserDisplay.textContent = 'Admin';
    loadProducts();
    loadOrders();
    loadVerifications();
    loadRestock();
    loginError.style.display = 'none';
  } else {
    loginError.textContent = 'Username atau password salah!';
    loginError.style.display = 'block';
  }
});

adminLogoutBtn.addEventListener('click', () => {
  adminLogin.style.display = 'flex';
  adminDashboard.style.display = 'none';
  adminUsername.value = '';
  adminPassword.value = '';
});

// ============================================================
// LOAD PRODUCTS
// ============================================================
async function loadProducts() {
  try {
    const snapshot = await db.collection('products').get();
    
    if (snapshot.empty) {
      adminProductList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Belum ada produk</p>';
      return;
    }
    
    let html = '';
    snapshot.forEach(doc => {
      const p = doc.data();
      const isStock = p.type === 'stock';
      const hasRandom = p.randomContents && p.randomContents.length > 0;
      const hasKeyList = p.keyList && p.keyList.length > 0;
      
      html += `
        <div class="admin-product-item">
          <div class="info">
            <div class="name">${p.name || 'Produk'}</div>
            <div class="desc">${p.description || ''} ${p.type === 'album' ? '| Multi Varian' : ''} ${isStock ? '| Stock' : ''} ${hasRandom ? '| Random' : ''} ${hasKeyList ? '| Keys: ' + p.keyList.length : ''}</div>
          </div>
          <div class="actions">
            <button onclick="editProduct('${doc.id}')">Edit</button>
            <button class="btn-del" onclick="deleteProduct('${doc.id}')">Hapus</button>
          </div>
        </div>
      `;
    });
    
    adminProductList.innerHTML = html;
    
  } catch (error) {
    console.error('Error loading products:', error);
    adminProductList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Gagal memuat produk</p>';
  }
}

// ============================================================
// LOAD ORDERS
// ============================================================
async function loadOrders() {
  try {
    const snapshot = await db.collection('transactions').get();
    
    if (snapshot.empty) {
      adminOrderList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Belum ada transaksi</p>';
      return;
    }
    
    const transactions = [];
    snapshot.forEach(doc => {
      transactions.push({ id: doc.id, ...doc.data() });
    });
    transactions.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
      const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
      return dateB - dateA;
    });
    
    let html = '';
    transactions.forEach(tx => {
      html += `
        <div style="display:flex;justify-content:space-between;padding:0.6rem 0.8rem;background:rgba(255,255,255,0.02);border-radius:8px;margin-bottom:0.3rem;">
          <span>${tx.buyerName || 'Tanpa Nama'} - ${tx.productName || 'Produk'}</span>
          <span style="color:${tx.status === 'success' ? '#4ade80' : tx.status === 'pending' ? '#fbbf24' : '#f87171'}">
            Rp ${tx.amount ? tx.amount.toLocaleString('id-ID') : '0'} (${tx.status || 'pending'})
          </span>
        </div>
      `;
    });
    
    adminOrderList.innerHTML = html;
    
  } catch (error) {
    console.error('Error loading orders:', error);
    adminOrderList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Gagal memuat transaksi</p>';
  }
}

// ============================================================
// LOAD VERIFICATIONS
// ============================================================
async function loadVerifications() {
  try {
    const snapshot = await db.collection('transactions')
      .where('status', '==', 'pending')
      .get();
    
    if (snapshot.empty) {
      verifyList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Tidak ada transaksi pending</p>';
      return;
    }
    
    let html = '';
    snapshot.forEach(doc => {
      const tx = doc.data();
      html += `
        <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.04);border-radius:12px;padding:1rem;margin-bottom:0.8rem;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
            <div>
              <div style="font-weight:600;">${tx.buyerName || 'Tanpa Nama'}</div>
              <div style="font-size:0.8rem;color:rgba(255,255,255,0.3);">${tx.productName || 'Produk'} - ${tx.variant || 'Single'}</div>
              <div style="font-size:0.8rem;color:rgba(255,255,255,0.3);">Rp ${tx.amount ? tx.amount.toLocaleString('id-ID') : '0'}</div>
            </div>
            <div>
              <button onclick="confirmTransaction('${doc.id}')" class="btn-primary" style="padding:0.3rem 1.2rem;font-size:0.8rem;">Konfirmasi</button>
            </div>
          </div>
        </div>
      `;
    });
    
    verifyList.innerHTML = html;
    
  } catch (error) {
    console.error('Error loading verifications:', error);
    verifyList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Gagal memuat verifikasi: ' + error.message + '</p>';
  }
}

// ============================================================
// CONFIRM TRANSACTION (FIX — Produk Key Gak Kehapus)
// ============================================================
window.confirmTransaction = async function(txId) {
  if (!confirm('Yakin ingin mengkonfirmasi transaksi ini?')) return;
  
  try {
    const txDoc = await db.collection('transactions').doc(txId).get();
    if (!txDoc.exists) {
      alert('Transaksi tidak ditemukan!');
      return;
    }
    
    const tx = txDoc.data();
    
    // Update status transaksi
    await db.collection('transactions').doc(txId).update({
      status: 'success',
      updatedAt: new Date().toISOString()
    });
    
    // Proses produk terkait
    if (tx.productId) {
      const productDoc = await db.collection('products').doc(tx.productId).get();
      if (productDoc.exists) {
        const product = productDoc.data();
        
        // === TIPE STOCK ===
        if (product.type === 'stock' && product.variants) {
          const variants = product.variants.map(v => {
            if (v.name === tx.variant && v.stock > 0) {
              return { ...v, stock: v.stock - 1 };
            }
            return v;
          });
          await db.collection('products').doc(tx.productId).update({ variants });
          
          const allEmpty = variants.every(v => v.stock === 0);
          if (allEmpty) {
            await db.collection('products').doc(tx.productId).delete();
            console.log('Produk stock dihapus karena stok habis!');
          }
        }
        
        // === TIPE SINGLE dengan KEY LIST (FIX — GAK DIHAPUS) ===
        else if (product.type === 'single' && product.keyList && product.keyList.length > 0) {
          // Ambil 1 key dari depan
          const key = product.keyList[0];
          const remainingKeys = product.keyList.slice(1);
          
          // Update keyList di Firestore (key berkurang 1)
          await db.collection('products').doc(tx.productId).update({
            keyList: remainingKeys
          });
          
          // ✅ PRODUK TETAP ADA — GAK DIHAPUS
          // Kalo key habis, produk tetep ada tapi tombol disable di product.js
          console.log('Key diambil:', key);
          console.log('Sisa key:', remainingKeys.length);
        }
        
        // === TIPE SINGLE/ALBUM BIASA (TANPA KEY) ===
        else {
          // Hapus produk untuk single/album biasa
          await db.collection('products').doc(tx.productId).delete();
          console.log('Produk single/album biasa dihapus!');
        }
      }
    }
    
    alert('Transaksi berhasil dikonfirmasi!');
    loadVerifications();
    loadOrders();
    loadProducts();
    loadRestock();
    
  } catch (error) {
    console.error('Error confirming transaction:', error);
    alert('Gagal konfirmasi transaksi! Error: ' + error.message);
  }
};

// ============================================================
// LOAD RESTOCK (Termasuk Key)
// ============================================================
async function loadRestock() {
  try {
    // Ambil produk tipe stock
    const stockSnapshot = await db.collection('products')
      .where('type', '==', 'stock')
      .get();
    
    // Ambil produk tipe single yang punya keyList
    const keySnapshot = await db.collection('products')
      .where('type', '==', 'single')
      .get();
    
    let html = '';
    
    // === PRODUK STOCK ===
    if (!stockSnapshot.empty) {
      stockSnapshot.forEach(doc => {
        const p = doc.data();
        html += `
          <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.04);border-radius:12px;padding:1rem;margin-bottom:0.8rem;">
            <div style="font-weight:600;margin-bottom:0.5rem;">${p.name} (Stock)</div>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
              ${p.variants.map((v, idx) => `
                <div style="background:rgba(255,255,255,0.03);padding:0.5rem 0.8rem;border-radius:8px;display:flex;align-items:center;gap:0.5rem;">
                  <span style="font-size:0.85rem;">${v.name}</span>
                  <span style="color:${v.stock > 0 ? '#4ade80' : '#f87171'};font-weight:600;">Stok: ${v.stock}</span>
                  <button onclick="restockVariant('${doc.id}', ${idx})" class="btn-outline" style="padding:0.1rem 0.6rem;font-size:0.7rem;">+1</button>
                  <button onclick="restockVariant('${doc.id}', ${idx}, 10)" class="btn-outline" style="padding:0.1rem 0.6rem;font-size:0.7rem;">+10</button>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      });
    }
    
    // === PRODUK KEY ===
    if (!keySnapshot.empty) {
      keySnapshot.forEach(doc => {
        const p = doc.data();
        if (p.keyList && p.keyList.length > 0) {
          html += `
            <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.04);border-radius:12px;padding:1rem;margin-bottom:0.8rem;">
              <div style="font-weight:600;margin-bottom:0.5rem;">${p.name} (License Key)</div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;">
                <span style="color:${p.keyList.length > 0 ? '#4ade80' : '#f87171'};font-weight:600;">Sisa Key: ${p.keyList.length}</span>
                <button onclick="restockKey('${doc.id}')" class="btn-outline" style="padding:0.1rem 0.6rem;font-size:0.7rem;">Tambah Key</button>
              </div>
              ${p.keyList.length > 0 ? `
                <div style="margin-top:0.3rem;font-size:0.7rem;color:rgba(255,255,255,0.2);max-height:60px;overflow-y:auto;">
                  ${p.keyList.slice(0, 5).map(k => `<code style="display:inline-block;margin-right:0.3rem;">${k}</code>`).join('')}
                  ${p.keyList.length > 5 ? `<span>+${p.keyList.length - 5} lainnya</span>` : ''}
                </div>
              ` : `<div style="margin-top:0.3rem;font-size:0.7rem;color:#f87171;">Key habis!</div>`}
            </div>
          `;
        }
      });
    }
    
    if (html === '') {
      restockList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Tidak ada produk yang perlu restock</p>';
    } else {
      restockList.innerHTML = html;
    }
    
  } catch (error) {
    console.error('Error loading restock:', error);
    restockList.innerHTML = '<p style="color:rgba(255,255,255,0.2);">Gagal memuat restock</p>';
  }
}

// ============================================================
// RESTOCK KEY
// ============================================================
window.restockKey = async function(productId) {
  const newKeys = prompt('Masukkan daftar key (pisah dengan baris baru):');
  if (!newKeys) return;
  
  const keyArray = newKeys.split('\n').filter(s => s.trim() !== '');
  if (keyArray.length === 0) {
    alert('Key tidak boleh kosong!');
    return;
  }
  
  try {
    const doc = await db.collection('products').doc(productId).get();
    if (!doc.exists) return;
    
    const product = doc.data();
    const existingKeys = product.keyList || [];
    const updatedKeys = [...existingKeys, ...keyArray];
    
    await db.collection('products').doc(productId).update({
      keyList: updatedKeys
    });
    
    alert(`Berhasil menambah ${keyArray.length} key! Total key: ${updatedKeys.length}`);
    loadRestock();
    loadProducts();
    
  } catch (error) {
    console.error('Error restocking key:', error);
    alert('Gagal menambah key!');
  }
};

// ============================================================
// RESTOCK VARIANT
// ============================================================
window.restockVariant = async function(productId, variantIndex, amount = 1) {
  try {
    const doc = await db.collection('products').doc(productId).get();
    if (!doc.exists) return;
    
    const product = doc.data();
    if (product.type !== 'stock') {
      alert('Produk ini bukan tipe stock!');
      return;
    }
    
    const variants = [...product.variants];
    variants[variantIndex].stock = (variants[variantIndex].stock || 0) + amount;
    
    await db.collection('products').doc(productId).update({ variants });
    alert(`Stok ${variants[variantIndex].name} bertambah ${amount}!`);
    loadRestock();
    loadProducts();
    
  } catch (error) {
    console.error('Error restocking:', error);
    alert('Gagal menambah stok!');
  }
};

// ============================================================
// ADD PRODUCT
// ============================================================
prodType.addEventListener('change', function() {
  const type = this.value;
  
  if (type === 'album') {
    singleFields.style.display = 'none';
    albumFields.style.display = 'block';
    stockFields.style.display = 'none';
    document.querySelector('#albumFields h4').textContent = 'Varian Produk (Tanpa Stok)';
    document.querySelectorAll('.variant-item').forEach(el => {
      const stockInput = el.querySelector('.variant-stock');
      if (stockInput) stockInput.remove();
    });
  } else if (type === 'stock') {
    singleFields.style.display = 'none';
    albumFields.style.display = 'block';
    stockFields.style.display = 'block';
    document.querySelector('#albumFields h4').textContent = 'Varian + Stok';
    document.querySelectorAll('.variant-item').forEach(el => {
      if (!el.querySelector('.variant-stock')) {
        const stockInput = document.createElement('input');
        stockInput.type = 'number';
        stockInput.placeholder = 'Stok';
        stockInput.className = 'variant-stock';
        stockInput.value = '10';
        const priceInput = el.querySelector('.variant-price');
        priceInput.parentNode.insertBefore(stockInput, priceInput.nextSibling);
      }
    });
  } else {
    singleFields.style.display = 'block';
    albumFields.style.display = 'none';
    stockFields.style.display = 'none';
  }
});

addVariantBtn.addEventListener('click', function() {
  const isStock = prodType.value === 'stock';
  const div = document.createElement('div');
  div.className = 'variant-item';
  div.innerHTML = `
    <input type="text" placeholder="Nama varian" class="variant-name" />
    <input type="number" placeholder="Harga" class="variant-price" />
    ${isStock ? `<input type="number" placeholder="Stok" class="variant-stock" value="10" />` : ''}
    <textarea placeholder="Isi varian (text/link)" class="variant-content" rows="2"></textarea>
    <button type="button" class="btn-remove-variant">Hapus</button>
  `;
  div.querySelector('.btn-remove-variant').addEventListener('click', function() {
    div.remove();
  });
  variantList.appendChild(div);
});

addProductForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const name = prodName.value.trim();
  const description = prodDesc.value.trim();
  const image = prodImage.value.trim();
  const type = prodType.value;
  
  if (!name) {
    alert('Nama produk wajib diisi!');
    return;
  }
  
  let productData = { 
    name, 
    description, 
    image, 
    type,
    createdAt: new Date().toISOString()
  };
  
  if (type === 'single') {
    const price = parseInt(prodPrice.value);
    const content = prodContent.value.trim();
    if (!price || price <= 0) {
      alert('Harga wajib diisi!');
      return;
    }
    productData.price = price;
    productData.content = content || '';
    productData.variants = [];
    
    // Key List
    if (useKeyList.checked) {
      const keyList = prodKeyList.value || '';
      productData.keyList = keyList.split('\n').filter(s => s.trim() !== '');
    }
    
    // Random content
    if (useRandom.checked) {
      const randomText = prodRandomContent.value || '';
      productData.randomContents = randomText.split('\n').filter(s => s.trim() !== '');
    }
    
  } else {
    const variantItems = document.querySelectorAll('.variant-item');
    const variants = [];
    
    variantItems.forEach(el => {
      const vName = el.querySelector('.variant-name').value.trim();
      const vPrice = parseInt(el.querySelector('.variant-price').value);
      const vContent = el.querySelector('.variant-content').value.trim();
      let vStock = null;
      
      if (type === 'stock') {
        const stockInput = el.querySelector('.variant-stock');
        if (stockInput) {
          vStock = parseInt(stockInput.value) || 0;
          if (vStock < 0) vStock = 0;
        }
      }
      
      if (vName && vPrice) {
        const variant = { 
          name: vName, 
          price: vPrice, 
          content: vContent || '' 
        };
        if (type === 'stock') {
          variant.stock = vStock !== null ? vStock : 0;
        }
        variants.push(variant);
      }
    });
    
    if (variants.length === 0) {
      alert('Minimal satu varian wajib diisi!');
      return;
    }
    
    productData.variants = variants;
    productData.price = variants[0].price;
    productData.content = '';
  }
  
  try {
    await db.collection('products').add(productData);
    alert('Produk berhasil ditambahkan!');
    addProductForm.reset();
    useRandom.checked = false;
    prodRandomContent.style.display = 'none';
    useKeyList.checked = false;
    prodKeyList.style.display = 'none';
    document.querySelectorAll('.variant-item:not(:first-child)').forEach(el => el.remove());
    const firstVariant = document.querySelector('.variant-item');
    if (firstVariant) {
      firstVariant.querySelector('.variant-name').value = '';
      firstVariant.querySelector('.variant-price').value = '';
      firstVariant.querySelector('.variant-content').value = '';
      const stockInput = firstVariant.querySelector('.variant-stock');
      if (stockInput) stockInput.value = '10';
    }
    loadProducts();
    loadRestock();
  } catch (error) {
    console.error('Error adding product:', error);
    alert('Gagal menambahkan produk! Error: ' + error.message);
  }
});

// ============================================================
// EDIT PRODUCT
// ============================================================
window.editProduct = async function(id) {
  editProductId = id;
  try {
    const doc = await db.collection('products').doc(id).get();
    if (!doc.exists) return;
    
    const p = doc.data();
    editName.value = p.name || '';
    editDesc.value = p.description || '';
    editPrice.value = p.price || '';
    editContent.value = p.content || '';
    editModal.classList.add('active');
  } catch (error) {
    console.error('Error loading product:', error);
    alert('Gagal memuat produk!');
  }
};

editProductForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!editProductId) return;
  
  const name = editName.value.trim();
  const description = editDesc.value.trim();
  const price = parseInt(editPrice.value);
  const content = editContent.value.trim();
  
  if (!name) {
    alert('Nama wajib diisi!');
    return;
  }
  
  try {
    await db.collection('products').doc(editProductId).update({
      name,
      description,
      price: price || 0,
      content: content || ''
    });
    alert('Produk berhasil diupdate!');
    editModal.classList.remove('active');
    loadProducts();
    loadRestock();
  } catch (error) {
    console.error('Error updating product:', error);
    alert('Gagal update produk! Error: ' + error.message);
  }
});

// ============================================================
// DELETE PRODUCT
// ============================================================
window.deleteProduct = async function(id) {
  if (!confirm('Yakin ingin menghapus produk ini?')) return;
  
  try {
    await db.collection('products').doc(id).delete();
    alert('Produk berhasil dihapus!');
    loadProducts();
    loadRestock();
  } catch (error) {
    console.error('Error deleting product:', error);
    alert('Gagal menghapus produk!');
  }
};

deleteProductBtn.addEventListener('click', async () => {
  if (!editProductId) return;
  if (!confirm('Yakin ingin menghapus produk ini?')) return;
  
  try {
    await db.collection('products').doc(editProductId).delete();
    alert('Produk berhasil dihapus!');
    editModal.classList.remove('active');
    loadProducts();
    loadRestock();
  } catch (error) {
    console.error('Error deleting product:', error);
    alert('Gagal menghapus produk!');
  }
});

// ============================================================
// MODAL CONTROLS
// ============================================================
modalClose.forEach(btn => {
  btn.addEventListener('click', () => {
    editModal.classList.remove('active');
  });
});

editModal.addEventListener('click', (e) => {
  if (e.target === editModal) editModal.classList.remove('active');
});

console.log('ZaxxStore Admin siap!');