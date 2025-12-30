document.addEventListener('DOMContentLoaded', function() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  // Function to switch tabs
  function switchTab(tabName) {
    // Hide all tab contents
    tabContents.forEach(content => {
      content.style.display = 'none';
      content.classList.remove('active');
    });

    // Show selected tab content
    const activeTab = document.getElementById(tabName + '-tab');
    if (activeTab) {
      activeTab.style.display = 'block';
      activeTab.classList.add('active');
    }
    
    // Update active tab
    tabButtons.forEach(btn => {
      if (btn.getAttribute('data-tab') === tabName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // Add click event listeners to tab buttons
  tabButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const tabName = this.getAttribute('data-tab');
      if (tabName) {
        switchTab(tabName);

        const newUrl = window.location.pathname + '?tab=' + tabName;
        window.history.pushState({ tab: tabName }, '', newUrl);
      }
    });
  });

  function setActiveTabFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get('tab');
    const allowedTabs = ['users', 'projects'];

    if (tabParam && allowedTabs.includes(tabParam)) {
      switchTab(tabParam);
      return;
    }

    if (tabButtons.length > 0) {
      const firstTab = tabButtons[0].getAttribute('data-tab');
      if (firstTab) switchTab(firstTab);
    }
  }
  
  // Initialize with the first tab active
  setActiveTabFromUrl();

  // Handle browser back/forward buttons
  window.addEventListener('popstate', setActiveTabFromUrl);
});
