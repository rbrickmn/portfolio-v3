class ViewerCounter {
  constructor() {
    this.viewerId = this.generateViewerId();
    this.apiUrl = '/api/viewers';
    this.pollInterval = 5000; // 5 seconds
    this.pollTimer = null;
    this.unloadHandler = null;
    this.init();
  }

  generateViewerId() {
    // Generate a unique ID for this session
    return `viewer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async registerViewer() {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ viewerId: this.viewerId }),
      });

      if (response.ok) {
        const data = await response.json();
        this.updateCount(data.count);
      }
    } catch (error) {
      console.error('Error registering viewer:', error);
    }
  }

  async fetchViewerCount() {
    try {
      const response = await fetch(this.apiUrl);
      if (response.ok) {
        const data = await response.json();
        this.updateCount(data.count);
      }
    } catch (error) {
      console.error('Error fetching viewer count:', error);
    }
  }

  updateCount(count) {
    const counterElement = document.getElementById('viewer-counter');
    if (counterElement) {
      counterElement.textContent = `${count} ${count === 1 ? 'viewer' : 'viewers'}`;
    }
  }

  handleUnload() {
    // Note: This is best-effort. Browsers may not always send the request
    // For production, consider using the Beacon API or just rely on timeout
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        this.apiUrl,
        JSON.stringify({ viewerId: this.viewerId, action: 'unregister' })
      );
    }
  }

  init() {
    // Register immediately on load
    this.registerViewer();

    // Poll for updates every 5 seconds
    this.pollTimer = setInterval(() => {
      this.registerViewer(); // Re-register to keep session alive
    }, this.pollInterval);

    // Handle page unload
    this.unloadHandler = () => this.handleUnload();
    window.addEventListener('beforeunload', this.unloadHandler);
    window.addEventListener('pagehide', this.unloadHandler);
  }

  destroy() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
    }
    if (this.unloadHandler) {
      window.removeEventListener('beforeunload', this.unloadHandler);
      window.removeEventListener('pagehide', this.unloadHandler);
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ViewerCounter();
  });
} else {
  new ViewerCounter();
}
