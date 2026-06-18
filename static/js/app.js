/**
 * BQ RELEASE PULSE - FRONTEND APPLICATION LOGIC
 * Plain Vanilla JavaScript, HTML5, and CSS3
 */

document.addEventListener('DOMContentLoaded', () => {
    // State Management
    let releasesData = [];
    let currentFilterType = 'all';
    let currentSearchQuery = '';
    let currentViewMode = 'grouped'; // 'grouped' or 'flat'
    
    // Modal State
    let activeUpdate = null;
    let activeTemplate = 'direct';

    // DOM Elements
    const btnRefresh = document.getElementById('btn-refresh');
    const statusText = document.getElementById('status-text');
    const statTotalDays = document.getElementById('stat-total-days');
    const statTotalFeatures = document.getElementById('stat-total-features');
    const statTotalAnnouncements = document.getElementById('stat-total-announcements');
    const statLastChecked = document.getElementById('stat-last-checked');
    
    const searchInput = document.getElementById('search-input');
    const btnClearSearch = document.getElementById('btn-clear-search');
    const typeFilters = document.getElementById('type-filters');
    const viewToggleGroup = document.querySelector('.view-toggle-group');
    const btnViewGrouped = document.getElementById('btn-view-grouped');
    const btnViewFlat = document.getElementById('btn-view-flat');
    
    const activeFiltersSummary = document.getElementById('active-filters-summary');
    const activeFiltersText = document.getElementById('active-filters-text');
    const btnResetAll = document.getElementById('btn-reset-all');
    
    const loaderState = document.getElementById('loader-state');
    const errorState = document.getElementById('error-state');
    const errorMessage = document.getElementById('error-message');
    const btnErrorRetry = document.getElementById('btn-error-retry');
    
    const emptyState = document.getElementById('empty-state');
    const btnClearFiltersEmpty = document.getElementById('btn-clear-filters-empty');
    
    const releasesContainer = document.getElementById('releases-container');
    
    // Tweet Modal Elements
    const tweetModal = document.getElementById('tweet-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelTweet = document.getElementById('btn-cancel-tweet');
    const btnPublishTweet = document.getElementById('btn-publish-tweet');
    const tweetTextarea = document.getElementById('tweet-textarea');
    const charCount = document.getElementById('char-count');
    const tweetWarningMsg = document.getElementById('tweet-warning-msg');
    const charProgressCircle = document.getElementById('char-progress-circle');
    const tplDirect = document.getElementById('tpl-direct');
    const tplExcited = document.getElementById('tpl-excited');
    const tplNews = document.getElementById('tpl-news');

    // Toast Container
    const toastContainer = document.getElementById('toast-container');

    // Initialize application
    fetchReleases();

    // ==========================================================================
    // DATA FETCHING & API INTERACTION
    // ==========================================================================

    async function fetchReleases(forceRefresh = false) {
        setLoadingState(true);
        let url = '/api/releases';
        if (forceRefresh) {
            url += '?refresh=true';
        }

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Server returned HTTP ${response.status}`);
            }
            const result = await response.json();
            
            if (result.success) {
                releasesData = result.data;
                updateStats(result);
                renderReleases();
                setLoadingState(false);
                
                // Set Header Connection Status
                if (result.source === 'network') {
                    statusText.textContent = 'Feed Updated';
                    showToast('Release notes successfully synced from Google!', 'success');
                } else if (result.source === 'cache_fallback') {
                    statusText.textContent = 'Offline (Cache)';
                    showToast('Connection failed. Loaded cached release notes.', 'error');
                } else {
                    statusText.textContent = 'Feed Cached';
                }
            } else {
                throw new Error(result.error || 'Failed to fetch release notes');
            }
        } catch (error) {
            console.error('Error fetching release notes:', error);
            showErrorState(error.message);
        }
    }

    function setLoadingState(isLoading) {
        if (isLoading) {
            btnRefresh.classList.add('loading');
            btnRefresh.disabled = true;
            loaderState.style.display = 'flex';
            releasesContainer.style.display = 'none';
            errorState.style.display = 'none';
            emptyState.style.display = 'none';
        } else {
            btnRefresh.classList.remove('loading');
            btnRefresh.disabled = false;
            loaderState.style.display = 'none';
        }
    }

    function showErrorState(message) {
        setLoadingState(false);
        errorMessage.textContent = message;
        errorState.style.display = 'flex';
        releasesContainer.style.display = 'none';
        emptyState.style.display = 'none';
        showToast('Error: ' + message, 'error');
    }

    // ==========================================================================
    // STATS DASHBOARD AGGREGATION
    // ==========================================================================

    function updateStats(apiResult) {
        const data = apiResult.data || [];
        statTotalDays.textContent = data.length;
        
        // Count specific update types
        let featuresCount = 0;
        let announcementsCount = 0;
        
        data.forEach(entry => {
            (entry.updates || []).forEach(update => {
                if (update.type === 'Feature') {
                    featuresCount++;
                } else if (update.type === 'Announcement') {
                    announcementsCount++;
                }
            });
        });

        statTotalFeatures.textContent = featuresCount;
        statTotalAnnouncements.textContent = announcementsCount;
        
        // Last checked time
        if (apiResult.last_updated) {
            // Format time a bit nicer
            const parts = apiResult.last_updated.split(' ');
            statLastChecked.textContent = parts[1] || apiResult.last_updated;
        } else {
            statLastChecked.textContent = 'Never';
        }
    }

    // ==========================================================================
    // FILTERING & SEARCHING LOGIC
    // ==========================================================================

    // Filter and slice data according to active search query and selected filter type
    function getFilteredData() {
        let matchedCount = 0;
        const filtered = [];

        releasesData.forEach(entry => {
            const matchedUpdates = [];
            
            (entry.updates || []).forEach(update => {
                // Type filter check
                const matchesType = (currentFilterType === 'all' || update.type.toLowerCase() === currentFilterType.toLowerCase());
                
                // Search query check
                let matchesSearch = true;
                if (currentSearchQuery) {
                    const query = currentSearchQuery.toLowerCase();
                    const textMatch = update.text.toLowerCase().includes(query);
                    const typeMatch = update.type.toLowerCase().includes(query);
                    const dateMatch = entry.date.toLowerCase().includes(query);
                    matchesSearch = textMatch || typeMatch || dateMatch;
                }
                
                if (matchesType && matchesSearch) {
                    matchedUpdates.push(update);
                    matchedCount++;
                }
            });

            if (matchedUpdates.length > 0) {
                // Return entry structure with filtered list of updates
                filtered.push({
                    ...entry,
                    updates: matchedUpdates
                });
            }
        });

        return { data: filtered, totalCount: matchedCount };
    }

    function renderReleases() {
        const { data: filtered, totalCount } = getFilteredData();
        
        // Handle filter summary state
        const isFiltering = currentFilterType !== 'all' || currentSearchQuery !== '';
        if (isFiltering) {
            activeFiltersSummary.style.display = 'flex';
            activeFiltersText.textContent = `Showing ${totalCount} update${totalCount === 1 ? '' : 's'} matching active filters`;
        } else {
            activeFiltersSummary.style.display = 'none';
        }

        // Handle empty state
        if (totalCount === 0) {
            releasesContainer.style.display = 'none';
            emptyState.style.display = 'flex';
            return;
        }

        emptyState.style.display = 'none';
        releasesContainer.innerHTML = '';
        releasesContainer.className = `releases-container ${currentViewMode}-view`;
        
        if (currentViewMode === 'grouped') {
            renderGroupedView(filtered);
        } else {
            renderFlatView(filtered);
        }

        releasesContainer.style.display = 'flex';
    }

    function renderGroupedView(groupedData) {
        groupedData.forEach(entry => {
            const block = document.createElement('section');
            block.className = 'release-date-block';
            
            // Generate unique date anchor for link
            const dateAnchor = entry.date.replace(/[^a-zA-Z0-9]/g, '_');
            
            block.innerHTML = `
                <div class="release-date-header">
                    <h2 class="date-badge">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>${entry.date}</span>
                    </h2>
                    <div class="date-line"></div>
                    <a href="${entry.link}" target="_blank" rel="noopener" class="date-meta-link" title="Open official release notes page">
                        <span>Official Notes</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <line x1="10" y1="14" x2="21" y2="3"></line>
                        </svg>
                    </a>
                </div>
                <div class="date-updates-list" style="display: flex; flex-direction: column; gap: 14px;">
                </div>
            `;

            const listContainer = block.querySelector('.date-updates-list');
            
            entry.updates.forEach(update => {
                const card = createUpdateCard(update, entry.date, entry.link, false);
                listContainer.appendChild(card);
            });

            releasesContainer.appendChild(block);
        });
    }

    function renderFlatView(flatData) {
        flatData.forEach(entry => {
            entry.updates.forEach(update => {
                const card = createUpdateCard(update, entry.date, entry.link, true);
                releasesContainer.appendChild(card);
            });
        });
    }

    function createUpdateCard(update, date, link, showDateInCard = false) {
        const card = document.createElement('article');
        card.className = 'update-card';
        card.setAttribute('data-type', update.type);
        
        let headerMetaHTML = `<span class="type-badge">${update.type}</span>`;
        if (showDateInCard) {
            headerMetaHTML += `<span class="update-flat-date">${date}</span>`;
        }

        card.innerHTML = `
            <div class="update-card-header">
                <div class="update-card-meta">
                    ${headerMetaHTML}
                </div>
                <div class="card-actions">
                    <button class="btn-icon btn-card-tweet" title="Compose tweet for this update">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                        </svg>
                    </button>
                    <button class="btn-icon btn-card-copy" title="Copy update text to clipboard">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="update-content">
                ${update.html}
            </div>
        `;

        // Event listener for tweet trigger
        card.querySelector('.btn-card-tweet').addEventListener('click', (e) => {
            e.stopPropagation();
            openTweetModal(update, date, link);
        });

        // Event listener for text copy trigger
        card.querySelector('.btn-card-copy').addEventListener('click', (e) => {
            e.stopPropagation();
            copyTextToClipboard(update.text);
        });

        return card;
    }

    function copyTextToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Update text copied to clipboard!', 'success');
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            showToast('Failed to copy text.', 'error');
        });
    }

    // ==========================================================================
    // TWEET COMPOSER MODAL LOGIC & AUTO TRUNCATE TEMPLATES
    // ==========================================================================

    function openTweetModal(update, date, link) {
        activeUpdate = { update, date, link };
        activeTemplate = 'direct';
        
        // Reset Template Button states
        [tplDirect, tplExcited, tplNews].forEach(btn => btn.classList.remove('active'));
        tplDirect.classList.add('active');
        
        // Build and display content
        refreshTweetText();
        
        // Show Modal
        tweetModal.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // Disable page scrolling behind modal
    }

    function closeTweetModal() {
        tweetModal.style.display = 'none';
        document.body.style.overflow = '';
        activeUpdate = null;
    }

    // Helper to construct tweet text based on template and enforce character bounds
    function generateTweetBody(template, update, date, link) {
        const type = update.type;
        const text = update.text;

        // Twitter counts any URL as 23 characters internally.
        // However, to keep it intuitive for the user in the textarea,
        // we can count characters based on actual link string length in the text area editor,
        // but ensure we truncate the text description to fit inside the limit.
        const tweetLimit = 280;
        
        // Define builders
        if (template === 'excited') {
            // Structure: 🚀 Huge update! BigQuery just released a new [Type]: "[Text]" Check it out here: [Link]
            const prefix = `🚀 Huge update! BigQuery just released a new ${type}: "`;
            const suffix = `" Check it out here: ${link}`;
            const overhead = prefix.length + suffix.length;
            const availableTextSpace = tweetLimit - overhead;
            
            let displayValText = text;
            if (text.length > availableTextSpace) {
                // If it needs to be truncated, truncate and add ellipsis
                displayValText = text.substring(0, availableTextSpace - 3) + '...';
            }
            return `${prefix}${displayValText}${suffix}`;
            
        } else if (template === 'news') {
            // Structure: 📰 [Date] | BigQuery [Type]: [Text] #BigQuery #GoogleCloud [Link]
            const prefix = `📰 ${date} | BigQuery ${type}: `;
            const suffix = ` #BigQuery #GoogleCloud ${link}`;
            const overhead = prefix.length + suffix.length;
            const availableTextSpace = tweetLimit - overhead;
            
            let displayValText = text;
            if (text.length > availableTextSpace) {
                displayValText = text.substring(0, availableTextSpace - 3) + '...';
            }
            return `${prefix}${displayValText}${suffix}`;
            
        } else {
            // Default template 'direct'
            // Structure: ⚡ BigQuery [Type]: [Text] ([Date]) [Link]
            const prefix = `⚡ BigQuery ${type}: `;
            const suffix = ` (${date}) ${link}`;
            const overhead = prefix.length + suffix.length;
            const availableTextSpace = tweetLimit - overhead;
            
            let displayValText = text;
            if (text.length > availableTextSpace) {
                displayValText = text.substring(0, availableTextSpace - 3) + '...';
            }
            return `${prefix}${displayValText}${suffix}`;
        }
    }

    function refreshTweetText() {
        if (!activeUpdate) return;
        
        const text = generateTweetBody(
            activeTemplate, 
            activeUpdate.update, 
            activeUpdate.date, 
            activeUpdate.link
        );
        
        tweetTextarea.value = text;
        updateCharCounter();
    }

    function updateCharCounter() {
        const length = tweetTextarea.value.length;
        charCount.textContent = `${length} / 280`;

        // Progress ring math (radius = 8, circumference = 2 * PI * r = 50.26)
        const radius = 8;
        const circumference = 2 * Math.PI * radius;
        const percent = Math.min(length / 280, 1);
        const offset = circumference - (percent * circumference);
        charProgressCircle.style.strokeDashoffset = offset;

        // Visual warnings and colors
        if (length > 280) {
            charCount.style.color = '#ef4444';
            tweetWarningMsg.style.display = 'block';
            charProgressCircle.style.stroke = '#ef4444';
            btnPublishTweet.disabled = true;
        } else {
            charCount.style.color = '';
            tweetWarningMsg.style.display = 'none';
            btnPublishTweet.disabled = false;
            
            if (length >= 260) {
                charProgressCircle.style.stroke = '#f59e0b'; // Amber warning color
            } else {
                charProgressCircle.style.stroke = '#00f2fe'; // Normal cyan accent
            }
        }
    }

    // ==========================================================================
    // TOAST NOTIFICATIONS HELPER
    // ==========================================================================

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let iconHTML = '';
        if (type === 'success') {
            iconHTML = `
                <svg class="toast-icon-success" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            `;
        } else {
            iconHTML = `
                <svg class="toast-icon-error" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
            `;
        }

        toast.innerHTML = `
            ${iconHTML}
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Slide out and destroy after 4 seconds
        setTimeout(() => {
            toast.classList.add('hiding');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 4000);
    }

    // ==========================================================================
    // EVENT LISTENERS & EVENT HANDLERS
    // ==========================================================================

    // Refresh Button Click
    btnRefresh.addEventListener('click', () => {
        fetchReleases(true);
    });

    // Error Retry Button Click
    btnErrorRetry.addEventListener('click', () => {
        fetchReleases(true);
    });

    // Empty state Clear Filters Click
    btnClearFiltersEmpty.addEventListener('click', resetAllFilters);

    // Live Keyword Search
    searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value;
        if (currentSearchQuery.length > 0) {
            btnClearSearch.style.style = 'block'; // Show clear button
            btnClearSearch.style.display = 'flex';
        } else {
            btnClearSearch.style.display = 'none';
        }
        renderReleases();
    });

    // Clear Search Input Button
    btnClearSearch.addEventListener('click', () => {
        searchInput.value = '';
        currentSearchQuery = '';
        btnClearSearch.style.display = 'none';
        renderReleases();
        searchInput.focus();
    });

    // Filter Chips Selection
    typeFilters.addEventListener('click', (e) => {
        const clickedChip = e.target.closest('.chip');
        if (!clickedChip) return;
        
        // Remove active class from all chips, add to selected
        typeFilters.querySelectorAll('.chip').forEach(chip => {
            chip.classList.remove('active');
        });
        clickedChip.classList.add('active');
        
        currentFilterType = clickedChip.getAttribute('data-filter');
        renderReleases();
    });

    // View Toggle Layout Buttons
    btnViewGrouped.addEventListener('click', () => {
        if (currentViewMode === 'grouped') return;
        btnViewFlat.classList.remove('active');
        btnViewGrouped.classList.add('active');
        currentViewMode = 'grouped';
        renderReleases();
    });

    btnViewFlat.addEventListener('click', () => {
        if (currentViewMode === 'flat') return;
        btnViewGrouped.classList.remove('active');
        btnViewFlat.classList.add('active');
        currentViewMode = 'flat';
        renderReleases();
    });

    // Reset Filters Link
    btnResetAll.addEventListener('click', resetAllFilters);

    function resetAllFilters() {
        searchInput.value = '';
        currentSearchQuery = '';
        btnClearSearch.style.display = 'none';
        
        typeFilters.querySelectorAll('.chip').forEach(chip => {
            chip.classList.remove('active');
        });
        typeFilters.querySelector('[data-filter="all"]').classList.add('active');
        currentFilterType = 'all';
        
        renderReleases();
    }

    // Modal Control Handlers
    btnCloseModal.addEventListener('click', closeTweetModal);
    btnCancelTweet.addEventListener('click', closeTweetModal);
    
    // Close modal when clicking outside the card
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) {
            closeTweetModal();
        }
    });

    // Handle manual text changes in modal textarea
    tweetTextarea.addEventListener('input', updateCharCounter);

    // Modal Template Toggle Clicks
    tplDirect.addEventListener('click', () => {
        if (activeTemplate === 'direct') return;
        tplExcited.classList.remove('active');
        tplNews.classList.remove('active');
        tplDirect.classList.add('active');
        activeTemplate = 'direct';
        refreshTweetText();
    });

    tplExcited.addEventListener('click', () => {
        if (activeTemplate === 'excited') return;
        tplDirect.classList.remove('active');
        tplNews.classList.remove('active');
        tplExcited.classList.add('active');
        activeTemplate = 'excited';
        refreshTweetText();
    });

    tplNews.addEventListener('click', () => {
        if (activeTemplate === 'news') return;
        tplDirect.classList.remove('active');
        tplExcited.classList.remove('active');
        tplNews.classList.add('active');
        activeTemplate = 'news';
        refreshTweetText();
    });

    // Post to X Publish Action
    btnPublishTweet.addEventListener('click', () => {
        const text = tweetTextarea.value;
        const encodedText = encodeURIComponent(text);
        const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
        
        // Open Twitter share intent in new tab
        window.open(twitterIntentUrl, '_blank', 'noopener,noreferrer');
        
        closeTweetModal();
        showToast('Redirected to Twitter web intent composer!', 'success');
    });
});
