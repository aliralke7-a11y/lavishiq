// Lavish Perfumes - Main JavaScript with Brands Support
// Enhanced with brand filtering and display

// Global variables
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const productsPerPage = 24;
let currentFilters = {
    search: '',
    category: 'all',
    subCategory: 'all',
    brand: 'all',
    sort: 'default'
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load products
    loadProducts();
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Load brands
    loadBrands();
    
    // Populate brand filter dropdown
    populateBrandFilter();
});

// Load products data
function loadProducts() {
    if (typeof productsData !== 'undefined' && productsData.length > 0) {
        allProducts = productsData;
        filteredProducts = [...allProducts];
        
        console.log(`✓ Loaded ${allProducts.length} products`);
        
        // Hide loading spinner
        document.getElementById('loadingSpinner').style.display = 'none';
        
        // Display products
        displayProducts();
        updateResultsCount();
    } else {
        console.error('❌ No products data found!');
        document.getElementById('loadingSpinner').innerHTML = '<p style="color: red;">خطأ في تحميل البيانات</p>';
    }
}

// Load and display brands
function loadBrands() {
    const brandsGrid = document.getElementById('brandsGrid');
    
    if (typeof brandsList !== 'undefined' && brandsList.length > 0) {
        console.log(`✓ Loaded ${brandsList.length} brands`);
        
        // Create brand cards
        brandsGrid.innerHTML = brandsList.map(brand => {
            const count = allProducts.filter(p => p.brandEN === brand).length;
            return `
                <div class="brand-card" data-brand="${brand}">
                    <div class="brand-card-content">
                        <div class="brand-name">${brand}</div>
                        <div class="brand-count">${count} منتج</div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Add click event to brand cards
        document.querySelectorAll('.brand-card').forEach(card => {
            card.addEventListener('click', function() {
                const brand = this.getAttribute('data-brand');
                filterByBrand(brand);
                
                // Highlight selected brand
                document.querySelectorAll('.brand-card').forEach(c => c.classList.remove('active'));
                this.classList.add('active');
                
                // Scroll to products section
                document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }
}

// Populate brand filter dropdown
function populateBrandFilter() {
    const brandFilter = document.getElementById('brandFilter');
    
    if (typeof brandsList !== 'undefined' && brandsList.length > 0) {
        const options = brandsList.map(brand => 
            `<option value="${brand}">${brand}</option>`
        ).join('');
        
        brandFilter.innerHTML = '<option value="all">جميع البراندات</option>' + options;
    }
}

// Filter by brand
function filterByBrand(brand) {
    currentFilters.brand = brand;
    currentFilters.category = 'all';
    currentFilters.subCategory = 'all';
    currentFilters.search = '';
    currentPage = 1;
    
    // Update UI
    document.getElementById('brandFilter').value = brand;
    document.getElementById('searchInput').value = '';
    
    // Reset other filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-category') === 'all' || 
            btn.getAttribute('data-subcategory') === 'all') {
            btn.classList.add('active');
        }
    });
    
    applyFilters();
}

// Initialize event listeners
function initializeEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', debounce(function(e) {
        currentFilters.search = e.target.value.toLowerCase();
        currentPage = 1;
        applyFilters();
    }, 300));
    
    // Brand search
    const brandSearchInput = document.getElementById('brandSearchInput');
    if (brandSearchInput) {
        brandSearchInput.addEventListener('input', debounce(function(e) {
            filterBrandCards(e.target.value.toLowerCase());
        }, 300));
    }
    
    // Brand filter dropdown
    const brandFilter = document.getElementById('brandFilter');
    brandFilter.addEventListener('change', function(e) {
        currentFilters.brand = e.target.value;
        currentPage = 1;
        applyFilters();
        
        // Remove active class from brand cards
        document.querySelectorAll('.brand-card').forEach(c => c.classList.remove('active'));
    });
    
    // Category filter buttons
    const categoryButtons = document.querySelectorAll('#categoryFilter .filter-btn');
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilters.category = this.getAttribute('data-category');
            currentPage = 1;
            applyFilters();
        });
    });
    
    // Sub-category filter buttons
    const subCategoryButtons = document.querySelectorAll('#subCategoryFilter .filter-btn');
    subCategoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            subCategoryButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilters.subCategory = this.getAttribute('data-subcategory');
            currentPage = 1;
            applyFilters();
        });
    });
    
    // Sort select
    const sortSelect = document.getElementById('sortSelect');
    sortSelect.addEventListener('change', function(e) {
        currentFilters.sort = e.target.value;
        applyFilters();
    });
    
    // Reset filters button
    const resetButton = document.getElementById('resetFilters');
    resetButton.addEventListener('click', resetFilters);
    
    // Load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    loadMoreBtn.addEventListener('click', function() {
        currentPage++;
        displayProducts();
    });
    
    // Mobile menu toggle
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mobileNav = document.getElementById('mobileNav');
    mobileMenuToggle.addEventListener('click', function() {
        mobileNav.classList.toggle('active');
    });
    
    // Modal close
    const modalClose = document.getElementById('modalClose');
    const modalOverlay = document.getElementById('modalOverlay');
    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
}

// Filter brand cards in brands section
function filterBrandCards(searchTerm) {
    const brandCards = document.querySelectorAll('.brand-card');
    
    brandCards.forEach(card => {
        const brandName = card.getAttribute('data-brand').toLowerCase();
        if (brandName.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Apply filters
function applyFilters() {
    filteredProducts = allProducts.filter(product => {
        // Search filter
        if (currentFilters.search) {
            const searchLower = currentFilters.search;
            const matchesSearch = 
                product.perfumeNameEN.toLowerCase().includes(searchLower) ||
                product.perfumeNameAR.includes(currentFilters.search) ||
                product.brandEN.toLowerCase().includes(searchLower) ||
                product.descriptionEN.toLowerCase().includes(searchLower) ||
                product.descriptionAR.includes(currentFilters.search);
            
            if (!matchesSearch) return false;
        }
        
        // Brand filter
        if (currentFilters.brand !== 'all') {
            if (product.brandEN !== currentFilters.brand) return false;
        }
        
        // Category filter
        if (currentFilters.category !== 'all') {
            if (product.category !== currentFilters.category) return false;
        }
        
        // Sub-category filter
        if (currentFilters.subCategory !== 'all') {
            if (product.subCategory !== currentFilters.subCategory) return false;
        }
        
        return true;
    });
    
    // Apply sorting
    applySorting();
    
    // Reset to first page
    currentPage = 1;
    
    // Display filtered products
    displayProducts();
    updateResultsCount();
}

// Apply sorting
function applySorting() {
    switch (currentFilters.sort) {
        case 'name-asc':
            filteredProducts.sort((a, b) => 
                a.perfumeNameAR.localeCompare(b.perfumeNameAR, 'ar')
            );
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => 
                b.perfumeNameAR.localeCompare(a.perfumeNameAR, 'ar')
            );
            break;
        case 'brand':
            filteredProducts.sort((a, b) => 
                a.brandEN.localeCompare(b.brandEN)
            );
            break;
        default:
            // Default order (as loaded)
            break;
    }
}

// Display products
function displayProducts() {
    const productsGrid = document.getElementById('productsGrid');
    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const noResults = document.getElementById('noResults');
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = '';
        noResults.style.display = 'block';
        loadMoreContainer.style.display = 'none';
        return;
    }
    
    noResults.style.display = 'none';
    
    // Calculate products to display
    const startIndex = 0;
    const endIndex = currentPage * productsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);
    
    // Generate product cards HTML
    const productsHTML = productsToShow.map(product => createProductCard(product)).join('');
    
    productsGrid.innerHTML = productsHTML;
    
    // Show/hide load more button
    if (endIndex < filteredProducts.length) {
        loadMoreContainer.style.display = 'block';
    } else {
        loadMoreContainer.style.display = 'none';
    }
    
    // Add click events to product cards
    addProductCardListeners();
}

// Create product card HTML
function createProductCard(product) {
    const imageUrl = product.images && product.images.length > 0 
        ? product.images[0] 
        : 'https://via.placeholder.com/300x400?text=No+Image';
    
    const perfumeNameAR = product.perfumeNameAR || product.perfumeNameEN;
    const perfumeNameEN = product.perfumeNameEN || '';
    const brandEN = product.brandEN || '';
    const category = product.subCategory || product.category;
    
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${imageUrl}" alt="${perfumeNameAR}" loading="lazy">
                <div class="product-overlay">
                    <button class="btn-view-details">عرض التفاصيل</button>
                </div>
            </div>
            <div class="product-info">
                <div class="product-brand">${brandEN}</div>
                <h3 class="product-name-ar">${perfumeNameAR}</h3>
                <p class="product-name-en">${perfumeNameEN}</p>
                <div class="product-meta">
                    <span class="product-category">${category}</span>
                </div>
            </div>
        </div>
    `;
}

// Add click listeners to product cards
function addProductCardListeners() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        card.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            showProductModal(productId);
        });
    });
}

// Show product modal
function showProductModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    
    if (!product) return;
    
    const modal = document.getElementById('productModal');
    const modalBody = document.getElementById('modalBody');
    
    const imageUrl = product.images && product.images.length > 0 
        ? product.images[0] 
        : 'https://via.placeholder.com/400x500?text=No+Image';
    
    modalBody.innerHTML = `
        <div class="modal-product">
            <div class="modal-product-image">
                <img src="${imageUrl}" alt="${product.perfumeNameAR}">
            </div>
            <div class="modal-product-details">
                <div class="modal-brand">${product.brandEN || ''}</div>
                <h2 class="modal-title-ar">${product.perfumeNameAR || product.perfumeNameEN}</h2>
                <p class="modal-title-en">${product.perfumeNameEN || ''}</p>
                
                <div class="modal-meta">
                    <span><i class="fas fa-tag"></i> ${product.category}</span>
                    <span><i class="fas fa-venus-mars"></i> ${product.subCategory}</span>
                </div>
                
                ${product.descriptionAR ? `
                    <div class="modal-section">
                        <h3>الوصف</h3>
                        <p>${product.descriptionAR}</p>
                    </div>
                ` : ''}
                
                ${product.topNotesAR ? `
                    <div class="modal-section">
                        <h3>النوتات العليا</h3>
                        <p>${product.topNotesAR}</p>
                    </div>
                ` : ''}
                
                ${product.heartNotesAR ? `
                    <div class="modal-section">
                        <h3>نوتات القلب</h3>
                        <p>${product.heartNotesAR}</p>
                    </div>
                ` : ''}
                
                ${product.baseNotesAR ? `
                    <div class="modal-section">
                        <h3>نوتات القاعدة</h3>
                        <p>${product.baseNotesAR}</p>
                    </div>
                ` : ''}
                
                ${product.seasonAR || product.timeAR ? `
                    <div class="modal-section">
                        <h3>مناسب لـ</h3>
                        <p>
                            ${product.seasonAR ? `<span>${product.seasonAR}</span>` : ''}
                            ${product.timeAR ? `<span>${product.timeAR}</span>` : ''}
                        </p>
                    </div>
                ` : ''}
                
                <div class="modal-actions">
                    <a href="https://instagram.com/lavish_perfumes_iraq" target="_blank" class="btn btn-primary">
                        <i class="fab fa-instagram"></i> تواصل للطلب
                    </a>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Reset filters
function resetFilters() {
    currentFilters = {
        search: '',
        category: 'all',
        subCategory: 'all',
        brand: 'all',
        sort: 'default'
    };
    currentPage = 1;
    
    // Reset UI
    document.getElementById('searchInput').value = '';
    document.getElementById('brandFilter').value = 'all';
    document.getElementById('sortSelect').value = 'default';
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-category') === 'all' || 
            btn.getAttribute('data-subcategory') === 'all') {
            btn.classList.add('active');
        }
    });
    
    document.querySelectorAll('.brand-card').forEach(c => c.classList.remove('active'));
    
    applyFilters();
}

// Update results count
function updateResultsCount() {
    const resultsCount = document.getElementById('resultsCount');
    resultsCount.textContent = filteredProducts.length;
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Close mobile menu if open
            const mobileNav = document.getElementById('mobileNav');
            if (mobileNav.classList.contains('active')) {
                mobileNav.classList.remove('active');
            }
        }
    });
});
