// ==================== API Configuration ====================
const API_URL =
  window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : '';

// ==================== State Management ====================
let contacts = [];
let filteredContacts = [];
let currentFilter = 'all';
let currentView = 'grid';
let editingContactId = null;

// ==================== DOM Elements ====================
const elements = {
    contactsContainer: document.getElementById('contacts-container'),
    contactsTable: document.getElementById('contacts-table'),
    contactsGrid: document.getElementById('contacts-grid'),
    searchInput: document.getElementById('search-input'),
    totalContacts: document.getElementById('total-contacts'),
    recentContacts: document.getElementById('recent-contacts'),
    favoriteContacts: document.getElementById('favorite-contacts'),
    modalOverlay: document.getElementById('modal-overlay'),
    contactForm: document.getElementById('contact-form'),
    formTitle: document.getElementById('form-title'),
    alertContainer: document.getElementById('alert-container'),
    activityList: document.getElementById('activity-list'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    viewToggle: document.querySelectorAll('.view-toggle button')
};

// ==================== Utility Functions ====================
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    return formatDate(dateString);
}

// ==================== Alert System ====================
function showAlert(message, type = 'success') {
    const alertContainer = elements.alertContainer;
    if (!alertContainer) return;

    const alert = document.createElement('div');
    alert.className = `alert alert-${type} animate-fade-in`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    alertContainer.appendChild(alert);
    
    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

// ==================== API Functions ====================
async function fetchContacts() {
    try {
        const response = await fetch(`${API_URL}/contacts`);
        if (!response.ok) throw new Error('Failed to fetch contacts');
        contacts = await response.json();
        
        // Load favorites from localStorage
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        contacts.forEach(contact => {
            contact.favorite = favorites.includes(contact.id);
        });
        
        applyFilters();
        updateStats();
        renderActivity();
    } catch (error) {
        console.error('Error:', error);
        showAlert('Failed to load contacts. Make sure the server is running.', 'error');
        renderEmptyState();
    }
}

async function createContact(data) {
    try {
        const response = await fetch(`${API_URL}/contacts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create contact');
        }
        
        showAlert('Contact added successfully!', 'success');
        addActivity('added', data.name);
        closeModal();
        fetchContacts();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function updateContact(id, data) {
    try {
        const response = await fetch(`${API_URL}/contacts/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to update contact');
        }
        
        showAlert('Contact updated successfully!', 'success');
        addActivity('edited', data.name);
        closeModal();
        fetchContacts();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function deleteContact(id) {
    const contact = contacts.find(c => c.id === id);
    
    if (!confirm(`Are you sure you want to delete ${contact?.name || 'this contact'}?`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/contacts/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to delete contact');
        }
        
        showAlert('Contact deleted successfully!', 'success');
        addActivity('deleted', contact?.name || 'Contact');
        fetchContacts();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

// ==================== Favorites ====================
function toggleFavorite(id) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const index = favorites.indexOf(id);
    
    if (index === -1) {
        favorites.push(id);
    } else {
        favorites.splice(index, 1);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    const contact = contacts.find(c => c.id === id);
    if (contact) {
        contact.favorite = !contact.favorite;
    }
    
    applyFilters();
    updateStats();
}

// ==================== Filtering & Searching ====================
function applyFilters() {
    const searchTerm = elements.searchInput?.value.toLowerCase() || '';
    
    filteredContacts = contacts.filter(contact => {
        // Search filter
        const matchesSearch = 
            contact.name.toLowerCase().includes(searchTerm) ||
            contact.email.toLowerCase().includes(searchTerm) ||
            contact.phone.toLowerCase().includes(searchTerm);
        
        // Category filter
        let matchesFilter = true;
        if (currentFilter === 'favorites') {
            matchesFilter = contact.favorite;
        } else if (currentFilter === 'recent') {
            const date = new Date(contact.created_at);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            matchesFilter = date > weekAgo;
        }
        
        return matchesSearch && matchesFilter;
    });
    
    renderContacts();
}

function setFilter(filter) {
    currentFilter = filter;
    
    elements.filterTabs?.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.filter === filter);
    });
    
    applyFilters();
}

function setView(view) {
    currentView = view;
    
    elements.viewToggle?.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });
    
    if (elements.contactsTable) {
        elements.contactsTable.style.display = view === 'table' ? 'block' : 'none';
    }
    if (elements.contactsGrid) {
        elements.contactsGrid.style.display = view === 'grid' ? 'grid' : 'none';
    }
    
    renderContacts();
}

// ==================== Rendering ====================
function renderContacts() {
    if (filteredContacts.length === 0) {
        renderEmptyState();
        return;
    }
    
    if (currentView === 'grid') {
        renderContactsGrid();
    } else {
        renderContactsTable();
    }
}

function renderContactsGrid() {
    if (!elements.contactsGrid) return;
    
    elements.contactsGrid.innerHTML = filteredContacts.map(contact => `
        <div class="contact-card animate-fade-in">
            <button class="favorite-btn ${contact.favorite ? 'active' : ''}" onclick="toggleFavorite(${contact.id})">
                <i class="fa${contact.favorite ? 's' : 'r'} fa-star"></i>
            </button>
            <div class="contact-card-header">
                <div class="contact-card-avatar">${getInitials(contact.name)}</div>
                <div class="contact-card-info">
                    <h3>${escapeHtml(contact.name)}</h3>
                    <p>Added ${timeAgo(contact.created_at)}</p>
                </div>
            </div>
            <div class="contact-card-body">
                <div class="contact-detail">
                    <i class="fas fa-envelope"></i>
                    <span>${escapeHtml(contact.email)}</span>
                </div>
                <div class="contact-detail">
                    <i class="fas fa-phone"></i>
                    <span>${escapeHtml(contact.phone)}</span>
                </div>
            </div>
            <div class="contact-card-actions">
                <button class="btn btn-outline btn-sm" onclick="openEditModal(${contact.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteContact(${contact.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function renderContactsTable() {
    if (!elements.contactsTable) return;
    
    const tbody = elements.contactsTable.querySelector('tbody');
    if (!tbody) return;
    
    tbody.innerHTML = filteredContacts.map(contact => `
        <tr class="animate-fade-in">
            <td data-label="Contact">
                <div class="contact-cell">
                    <div class="contact-avatar">${getInitials(contact.name)}</div>
                    <div>
                        <div class="contact-name">${escapeHtml(contact.name)}</div>
                        <div class="contact-email">${escapeHtml(contact.email)}</div>
                    </div>
                </div>
            </td>
            <td data-label="Phone">${escapeHtml(contact.phone)}</td>
            <td data-label="Added">${formatDate(contact.created_at)}</td>
            <td data-label="Status">
                <span class="badge ${contact.favorite ? 'badge-warning' : 'badge-primary'}">
                    ${contact.favorite ? '⭐ Favorite' : 'Active'}
                </span>
            </td>
            <td data-label="Actions">
                <div class="actions-cell">
                    <button class="btn btn-icon btn-outline" onclick="toggleFavorite(${contact.id})" title="Toggle Favorite">
                        <i class="fa${contact.favorite ? 's' : 'r'} fa-star"></i>
                    </button>
                    <button class="btn btn-icon btn-outline" onclick="openEditModal(${contact.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-icon btn-danger" onclick="deleteContact(${contact.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderEmptyState() {
    const message = currentFilter === 'favorites' 
        ? "No favorite contacts yet. Star some contacts to see them here!"
        : currentFilter === 'recent'
        ? "No recent contacts. Contacts added in the last 7 days will appear here."
        : "No contacts found. Add your first contact to get started!";
    
    const html = `
        <div class="empty-state">
            <div class="empty-state-icon">
                <i class="fas fa-user-friends"></i>
            </div>
            <h3>No Contacts Found</h3>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="openAddModal()">
                <i class="fas fa-plus"></i> Add Contact
            </button>
        </div>
    `;
    
    if (elements.contactsGrid) {
        elements.contactsGrid.innerHTML = html;
    }
    if (elements.contactsTable) {
        const tbody = elements.contactsTable.querySelector('tbody');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5">${html}</td></tr>`;
        }
    }
}

// ==================== Statistics ====================
function updateStats() {
    if (elements.totalContacts) {
        elements.totalContacts.textContent = contacts.length;
    }
    
    if (elements.recentContacts) {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const recent = contacts.filter(c => new Date(c.created_at) > weekAgo).length;
        elements.recentContacts.textContent = recent;
    }
    
    if (elements.favoriteContacts) {
        const favorites = contacts.filter(c => c.favorite).length;
        elements.favoriteContacts.textContent = favorites;
    }
}

// ==================== Activity Log ====================
function addActivity(type, name) {
    const activities = JSON.parse(localStorage.getItem('activities') || '[]');
    activities.unshift({
        type,
        name,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 20 activities
    localStorage.setItem('activities', JSON.stringify(activities.slice(0, 20)));
    renderActivity();
}

function renderActivity() {
    if (!elements.activityList) return;
    
    const activities = JSON.parse(localStorage.getItem('activities') || '[]');
    
    if (activities.length === 0) {
        elements.activityList.innerHTML = '<p class="empty-state">No recent activity</p>';
        return;
    }
    
    elements.activityList.innerHTML = activities.slice(0, 5).map(activity => `
        <li class="activity-item">
            <div class="activity-icon ${activity.type}">
                <i class="fas fa-${activity.type === 'added' ? 'plus' : activity.type === 'edited' ? 'edit' : 'trash'}"></i>
            </div>
            <div class="activity-content">
                <p><strong>${escapeHtml(activity.name)}</strong> was ${activity.type}</p>
                <span>${timeAgo(activity.timestamp)}</span>
            </div>
        </li>
    `).join('');
}

// ==================== Modal Functions ====================
function openAddModal() {
    editingContactId = null;
    if (elements.formTitle) {
        elements.formTitle.textContent = 'Add New Contact';
    }
    if (elements.contactForm) {
        elements.contactForm.reset();
    }
    openModal();
}

function openEditModal(id) {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;
    
    editingContactId = id;
    
    if (elements.formTitle) {
        elements.formTitle.textContent = 'Edit Contact';
    }
    
    if (elements.contactForm) {
        document.getElementById('contact-name').value = contact.name;
        document.getElementById('contact-email').value = contact.email;
        document.getElementById('contact-phone').value = contact.phone;
    }
    
    openModal();
}

function openModal() {
    if (elements.modalOverlay) {
        elements.modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    if (elements.modalOverlay) {
        elements.modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
    editingContactId = null;
}

// ==================== Form Handling ====================
function handleFormSubmit(e) {
    e.preventDefault();
    
    const data = {
        name: document.getElementById('contact-name').value.trim(),
        email: document.getElementById('contact-email').value.trim(),
        phone: document.getElementById('contact-phone').value.trim()
    };
    
    if (!data.name || !data.email || !data.phone) {
        showAlert('Please fill in all fields', 'error');
        return;
    }
    
    if (editingContactId) {
        updateContact(editingContactId, data);
    } else {
        createContact(data);
    }
}

// ==================== Mobile Menu ====================
function toggleMobileMenu() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// ==================== Event Listeners ====================
function initializeEventListeners() {
    // Search
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', applyFilters);
    }
    
    // Filter tabs
    elements.filterTabs?.forEach(tab => {
        tab.addEventListener('click', () => setFilter(tab.dataset.filter));
    });
    
    // View toggle
    elements.viewToggle?.forEach(btn => {
        btn.addEventListener('click', () => setView(btn.dataset.view));
    });
    
    // Form submit
    if (elements.contactForm) {
        elements.contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Modal close
    if (elements.modalOverlay) {
        elements.modalOverlay.addEventListener('click', (e) => {
            if (e.target === elements.modalOverlay) {
                closeModal();
            }
        });
    }
    
    // Escape key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

// ==================== Initialize App ====================
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    fetchContacts();
    renderActivity();
});

// Make functions globally available
window.toggleFavorite = toggleFavorite;
window.deleteContact = deleteContact;
window.openAddModal = openAddModal;
window.openEditModal = openEditModal;
window.closeModal = closeModal;
window.toggleMobileMenu = toggleMobileMenu;
