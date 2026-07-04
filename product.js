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
// FELIXPEDIA API
// ============================================================
const API_KEY = 'fp_f4wzzv5k7fa05tyd7';
const BASE_URL = 'https://felixpedia.orderhostid.my.id';

// ============================================================
// WHATSAPP NOTIF
// ============================================================
const WA_NUMBER = '6281374765612';
const WA_API_URL = `https://api.callmebot.com/whatsapp.php?phone=${WA_NUMBER}&text=`;

// ============================================================
// DOM ELEMENTS
// ============================================================
const productDetail = document.getElementById('productDetail');
const variantSelector = document.getElementById('variantSelector');
const variantSelect = document.getElementById('variantSelect');
const buyBtn = document.getElementById('buyBtn');
const buyerName = document.getElementById('buyerName');
const checkStatusBtn = document.getElementById('checkStatusBtn');
const statusResult = document.getElementById('statusResult');
const statusCheckSection = document.getElementById('statusCheckSection');

const qrisModal = document.getElementById('qrisModal');
const qrisImage = document.getElementById('qrisImage');
const qrisStatus = document.getElementById('qrisStatus');
const qrisLoading = document.getElementById('qrisLoading');
const qrisCloseBtn = document.getElementById('qrisCloseBtn');
const modalClose = document.querySelector('.modal-close');

// ============================================================
// STATE
// ============================================================
let currentProduct = null;
let currentVariant = null;
let selectedVariantIndex = 0;
let currentTxId = null;
let isPaid = false;
let pollInterval = null;

const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// ============================================================
// LOAD PRODUCT
// ============================================================
async function loadProduct() {
  if (!productId) {
    productDetail.innerHTML = '<p style="color:rgba(255,255,255,0.3);">Produk tidak ditemukan</p>';
    return;
  }
  
  try {
    const doc = await db.collection('products').doc(productId).get();
    if (!doc.exists) {
      productDetail.innerHTML = '<p style="color:rgba(255,255,255,0.3);">Produk tidak ditemukan</p>';
      return;
    }
    currentProduct = { id: doc.id, ...doc.data() };
    renderProduct();
  } catch (error) {
    console.error('Error loading product:', error);
    productDetail.innerHTML = '<p style="color:rgba(255,255,255,0.3);">Gagal memuat produk</p>';
  }
}

// ============================================================
// RENDER PRODUCT
// ============================================================
function renderProduct() {
  const p = currentProduct;
  const isAlbum = p.type === 'album';
  const isStock = p.type === 'stock';
  const hasRandom = p.randomContents && p.randomContents.length > 0;
  const hasKeyList = p.keyList && p.keyList.length > 0;
  const isKeyEmpty = p.type === 'single' && p.keyList && p.keyList.length === 0;
  
  let html = `
    <div class="product-detail-image">
      ${p.image ? `<img src="${p.image}" alt="${p.name}" />` : ''}
    </div>
    <div class="product-detail-info">
      <h1>${p.name}</h1>
      <p class="product-detail-desc">${p.description || ''}</p>
      <div class="product-detail-price">
        ${isAlbum || isStock ? 'Mulai dari ' : ''}
        Rp ${getPrice().toLocaleString('id-ID')}
      </div>
      ${isStock ? `<div class="product-detail-stock" style="color:#4ade80;font-size:0.9rem;margin-top:0.3rem;">Stok tersedia: ${getTotalStock()}</div>` : ''}
      ${hasKeyList ? `<div style="color:#fbbf24;font-size:0.8rem;margin-top:0.3rem;">Sisa key: ${p.keyList.length}</div>` : ''}
      ${isKeyEmpty ? `<div style="color:#f87171;font-size:0.9rem;margin-top:0.3rem;font-weight:600;">Stok Key Habis!</div>` : ''}
      ${hasRandom ? `<div style="color:#fbbf24;font-size:0.8rem;margin-top:0.3rem;">Isi produk random</div>` : ''}
      ${isAlbum ? '<div class="badge-album">Multi Varian</div>' : ''}
      ${isStock ? '<div class="badge-album" style="background:rgba(74,222,128,0.12);color:#4ade80;">Stock</div>' : ''}
      ${hasKeyList ? '<div class="badge-album" style="background:rgba(251,191,36,0.12);color:#fbbf24;">License Key</div>' : ''}
    </div>
  `;
  
  productDetail.innerHTML = html;
  
  // CEK KEY HABIS — DISABLE TOMBOL
  if (isKeyEmpty) {
    buyBtn.disabled = true;
    buyBtn.textContent = 'Stok Key Habis';
    buyBtn.style.opacity = '0.5';
    buyBtn.style.cursor = 'not-allowed';
  } else {
    buyBtn.disabled = false;
    buyBtn.textContent = 'Beli Sekarang';
    buyBtn.style.opacity = '1';
    buyBtn.style.cursor = 'pointer';
  }
  
  if ((isAlbum || isStock) && p.variants && p.variants.length > 0) {
    variantSelector.style.display = 'block';
    variantSelect.innerHTML = p.variants.map((v, i) => {
      const stockText = isStock ? ` (Stok: ${v.stock || 0})` : '';
      return `<option value="${i}">${v.name} — Rp ${v.price.toLocaleString('id-ID')}${stockText}</option>`;
    }).join('');
    
    variantSelect.addEventListener('change', (e) => {
      selectedVariantIndex = parseInt(e.target.value);
      currentVariant = p.variants[selectedVariantIndex];
      updatePriceDisplay();
      updateStockDisplay();
    });
    
    selectedVariantIndex = 0;
    currentVariant = p.variants[0];
    updatePriceDisplay();
    updateStockDisplay();
  } else {
    variantSelector.style.display = 'none';
    currentVariant = { 
      name: 'Single', 
      price: p.price, 
      content: p.content || '',
      stock: null
    };
  }
}

function getPrice() {
  if (currentProduct.type === 'album' || currentProduct.type === 'stock') {
    if (currentProduct.variants) {
      const prices = currentProduct.variants.map(v => v.price);
      return Math.min(...prices);
    }
  }
  return currentProduct.price || 0;
}

function getTotalStock() {
  if (!currentProduct || currentProduct.type !== 'stock') return 0;
  return currentProduct.variants.reduce((total, v) => total + (v.stock || 0), 0);
}

function updatePriceDisplay() {
  const priceEl = document.querySelector('.product-detail-price');
  if (priceEl && currentVariant) {
    priceEl.textContent = 'Rp ' + currentVariant.price.toLocaleString('id-ID');
  }
}

function updateStockDisplay() {
  const stockEl = document.querySelector('.product-detail-stock');
  if (stockEl && currentVariant && currentProduct.type === 'stock') {
    stockEl.textContent = 'Stok tersedia: ' + (currentVariant.stock || 0);
    if (currentVariant.stock <= 0) {
      stockEl.style.color = '#f87171';
      buyBtn.disabled = true;
      buyBtn.textContent = 'Stok Habis';
    } else {
      stockEl.style.color = '#4ade80';
      buyBtn.disabled = false;
      buyBtn.textContent = 'Beli Sekarang';
    }
  }
}

// ============================================================
// SEND WHATSAPP NOTIFICATION
// ============================================================
async function sendWaNotif(name, product, variant, amount) {
  const msg = `[ZaxxStore] Transaksi Baru!\n\nNama: ${name}\nProduk: ${product}\nVarian: ${variant || 'Single'}\nJumlah: Rp ${amount.toLocaleString('id-ID')}\n\nSegera verifikasi di admin panel!`;
  const encoded = encodeURIComponent(msg);
  
  try {
    await fetch(WA_API_URL + encoded);
    console.log('WA notif terkirim!');
  } catch (error) {
    console.error('Error sending WA:', error);
  }
}

// ============================================================
// REDIRECT KE PRODUCT-CONTENT
// ============================================================
async function redirectToContent(txId) {
  closeQrisModal();
  setTimeout(() => {
    window.location.href = `product-content.html?tx=${txId}`;
  }, 500);
}

// ============================================================
// GET RANDOM CONTENT
// ============================================================
function getRandomContent() {
  if (currentVariant && currentVariant.content) {
    if (currentVariant.randomContents && currentVariant.randomContents.length > 0) {
      const idx = Math.floor(Math.random() * currentVariant.randomContents.length);
      return currentVariant.randomContents[idx];
    }
    return currentVariant.content;
  }
  
  if (currentProduct && currentProduct.randomContents && currentProduct.randomContents.length > 0) {
    const idx = Math.floor(Math.random() * currentProduct.randomContents.length);
    return currentProduct.randomContents[idx];
  }
  
  return currentProduct?.content || 'Tidak ada konten';
}

// ============================================================
// AMBIL 1 KEY & HAPUS DARI DAFTAR
// ============================================================
async function getAndRemoveKey() {
  if (!currentProduct.keyList || currentProduct.keyList.length === 0) {
    return null;
  }
  
  const key = currentProduct.keyList[0];
  const remainingKeys = currentProduct.keyList.slice(1);
  
  try {
    await db.collection('products').doc(productId).update({
      keyList: remainingKeys
    });
    console.log('Key diambil:', key);
    console.log('Sisa key:', remainingKeys.length);
  } catch (error) {
    console.error('Error updating key list:', error);
  }
  
  return key;
}

// ============================================================
// MARK AS PAID & DELETE PRODUCT
// ============================================================
async function markAsPaidAndDelete() {
  if (isPaid) return;
  isPaid = true;
  
  // AMBIL FINAL CONTENT
  let finalContent = '';
  
  // 1. Cek Key List
  if (currentProduct.keyList && currentProduct.keyList.length > 0) {
    const key = await getAndRemoveKey();
    if (key) {
      finalContent = key;
    } else {
      finalContent = 'Stok key habis!';
    }
  } 
  // 2. Cek Random Content
  else if (currentProduct.randomContents && currentProduct.randomContents.length > 0) {
    finalContent = getRandomContent();
  } 
  // 3. Fallback ke content biasa
  else {
    finalContent = currentVariant?.content || currentProduct?.content || 'Tidak ada konten';
  }
  
  // UPDATE TRANSACTION
  if (currentTxId) {
    await db.collection('transactions').doc(currentTxId).update({
      status: 'success',
      content: finalContent,
      updatedAt: new Date().toISOString()
    });
  }
  
  // UPDATE RIWAYAT LOKAL
  const riwayat = JSON.parse(localStorage.getItem('zaxxstore_riwayat') || '[]');
  const idx = riwayat.findIndex(r => r.txId === currentTxId);
  if (idx !== -1) {
    riwayat[idx].status = 'success';
    riwayat[idx].content = finalContent;
    localStorage.setItem('zaxxstore_riwayat', JSON.stringify(riwayat));
  }
  
  // KURANGI STOK (jika tipe stock)
  try {
    if (currentProduct.type === 'stock' && currentVariant) {
      const productRef = db.collection('products').doc(productId);
      const productDoc = await productRef.get();
      if (productDoc.exists) {
        const product = productDoc.data();
        const variants = product.variants.map(v => {
          if (v.name === currentVariant.name && v.stock > 0) {
            return { ...v, stock: v.stock - 1 };
          }
          return v;
        });
        await productRef.update({ variants });
        
        const allEmpty = variants.every(v => v.stock === 0);
        if (allEmpty) {
          await productRef.delete();
          console.log('Produk stock dihapus karena stok habis!');
        }
      }
    } 
    // JANGAN HAPUS PRODUK SINGLE/KEY — biarin aja
    else if (currentProduct.type === 'single') {
      // Produk key tetep ada, gak dihapus
      console.log('Produk single/key tetep ada');
    }
    // HAPUS PRODUK ALBUM
    else if (currentProduct.type === 'album') {
      await db.collection('products').doc(productId).delete();
      console.log('Produk album dihapus!');
    }
  } catch (error) {
    console.error('Error:', error);
  }
  
  // REDIRECT KE HALAMAN ISI PRODUK
  await redirectToContent(currentTxId);
}

// ============================================================
// CEK STATUS MANUAL
// ============================================================
if (checkStatusBtn) {
  checkStatusBtn.addEventListener('click', async () => {
    if (!currentTxId) {
      alert('Tidak ada transaksi yang sedang diproses');
      return;
    }
    
    if (isPaid) {
      alert('Pembayaran sudah berhasil!');
      return;
    }
    
    statusResult.textContent = 'Memeriksa...';
    statusResult.style.color = 'rgba(255,255,255,0.4)';
    
    try {
      const doc = await db.collection('transactions').doc(currentTxId).get();
      if (doc.exists) {
        const data = doc.data();
        if (data.status === 'success') {
          statusResult.textContent = 'Pembayaran BERHASIL!';
          statusResult.style.color = '#4ade80';
          await markAsPaidAndDelete();
        } else if (data.status === 'pending') {
          statusResult.textContent = 'Menunggu verifikasi admin...';
          statusResult.style.color = '#fbbf24';
        } else if (data.status === 'expired') {
          statusResult.textContent = 'Pembayaran EXPIRED. Silakan beli ulang.';
          statusResult.style.color = '#f87171';
        } else {
          statusResult.textContent = 'Status: ' + data.status;
          statusResult.style.color = 'rgba(255,255,255,0.4)';
        }
      }
    } catch (error) {
      console.error('Error checking status:', error);
      statusResult.textContent = 'Gagal cek status';
      statusResult.style.color = '#f87171';
    }
  });
}

// ============================================================
// POLLING STATUS
// ============================================================
function startPolling(depositId) {
  if (pollInterval) clearInterval(pollInterval);
  
  pollInterval = setInterval(async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/deposit/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY
        },
        body: JSON.stringify({ deposit_id: depositId })
      });
      
      const data = await res.json();
      console.log('Polling status:', data);
      
      if (data.success) {
        const status = data.deposit.status;
        qrisLoading.textContent = 'Status: ' + status;
        
        if (status === 'success') {
          clearInterval(pollInterval);
          qrisLoading.textContent = 'Pembayaran BERHASIL!';
          qrisLoading.style.color = '#4ade80';
          
          if (currentTxId) {
            await db.collection('transactions').doc(currentTxId).update({
              status: 'success',
              updatedAt: new Date().toISOString()
            });
          }
          
          await markAsPaidAndDelete();
          
        } else if (status === 'expired') {
          clearInterval(pollInterval);
          qrisLoading.textContent = 'Pembayaran EXPIRED. Silakan beli ulang.';
          qrisLoading.style.color = '#f87171';
        }
      }
    } catch (error) {
      console.error('Polling error:', error);
    }
  }, 5000);
}

// ============================================================
// BUY BUTTON
// ============================================================
buyBtn.addEventListener('click', async () => {
  if (!currentProduct) return;
  if (isPaid) {
    alert('Produk ini sudah dibeli!');
    return;
  }
  
  // CEK STOK (untuk tipe stock)
  if (currentProduct.type === 'stock' && currentVariant && currentVariant.stock <= 0) {
    alert('Stok habis!');
    return;
  }
  
  // CEK KEY (untuk tipe single dengan keyList)
  if (currentProduct.type === 'single' && currentProduct.keyList && currentProduct.keyList.length === 0) {
    alert('Stok key habis! Silakan tunggu restock.');
    return;
  }
  
  const name = buyerName.value.trim();
  if (!name) {
    alert('Masukkan nama kamu dulu!');
    buyerName.focus();
    return;
  }
  
  const price = currentVariant ? currentVariant.price : currentProduct.price;
  const content = currentVariant ? currentVariant.content : currentProduct.content;
  
  if (!price || price <= 0) {
    alert('Harga produk tidak valid');
    return;
  }
  
  buyBtn.disabled = true;
  buyBtn.textContent = 'Memproses...';
  
  try {
    console.log('📤 Mengirim request ke FelixPedia...');
    console.log('URL:', `${BASE_URL}/api/deposit/create`);
    console.log('Amount:', price);
    
    const res = await fetch(`${BASE_URL}/api/deposit/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: JSON.stringify({ amount: price })
    });
    
    console.log('📥 Response status:', res.status);
    const data = await res.json();
    console.log('📥 Response data:', data);
    
    if (data.success) {
      const variantName = currentVariant ? currentVariant.name : 'Single';
      
      const txRef = await db.collection('transactions').add({
        depositId: data.deposit.id,
        productId: productId,
        productName: currentProduct.name,
        variant: variantName,
        buyerName: name,
        amount: price,
        content: '',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      currentTxId = txRef.id;
      console.log('✅ Transaksi tersimpan! ID:', currentTxId);
      
      await sendWaNotif(name, currentProduct.name, variantName, price);
      
      qrisImage.src = data.deposit.qr_image;
      qrisStatus.textContent = 'Status: ' + data.deposit.status + ' | Expired: ' + new Date(data.deposit.expired_at).toLocaleString('id-ID');
      qrisLoading.textContent = 'Menunggu pembayaran...';
      qrisModal.classList.add('active');
      
      const riwayat = JSON.parse(localStorage.getItem('zaxxstore_riwayat') || '[]');
      riwayat.push({
        product: currentProduct.name,
        variant: variantName,
        buyerName: name,
        amount: price,
        status: 'pending',
        txId: currentTxId,
        date: new Date().toLocaleString('id-ID')
      });
      localStorage.setItem('zaxxstore_riwayat', JSON.stringify(riwayat));
      
      if (statusCheckSection) {
        statusCheckSection.style.display = 'block';
        statusResult.textContent = 'Menunggu pembayaran...';
        statusResult.style.color = '#fbbf24';
      }
      
      startPolling(data.deposit.id);
      
    } else {
      alert('Gagal membuat QRIS: ' + data.error);
    }
    
  } catch (error) {
    console.error('❌ ERROR DETAIL:', error);
    alert('Gagal memproses transaksi!\n\nError: ' + error.message + '\n\nCek console untuk detail.');
  }
  
  buyBtn.disabled = false;
  buyBtn.textContent = 'Beli Sekarang';
});

// ============================================================
// QRIS MODAL CONTROLS
// ============================================================
function closeQrisModal() {
  qrisModal.classList.remove('active');
  qrisImage.src = '';
  qrisStatus.textContent = '';
  qrisLoading.textContent = 'Menunggu pembayaran...';
  qrisLoading.style.color = 'rgba(255,255,255,0.4)';
  if (pollInterval) clearInterval(pollInterval);
}

if (modalClose) modalClose.addEventListener('click', closeQrisModal);
if (qrisCloseBtn) qrisCloseBtn.addEventListener('click', closeQrisModal);
if (qrisModal) {
  qrisModal.addEventListener('click', (e) => {
    if (e.target === qrisModal) closeQrisModal();
  });
}

loadProduct();
console.log('ZaxxStore — Product page siap!');