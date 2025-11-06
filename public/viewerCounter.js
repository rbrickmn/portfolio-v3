const viewerId = `viewer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const updateCount = (count) => {
  const counter = document.getElementById('viewer-counter');
  if (counter) {
    counter.textContent = `${count} ${count === 1 ? 'viewer' : 'viewers'}`;
  }
};

const registerViewer = async () => {
  try {
    const response = await fetch('/api/viewers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ viewerId }),
    });

    if (response.ok) {
      const data = await response.json();
      updateCount(data.count);
    }
  } catch (error) {
    console.error('Error registering viewer:', error);
  }
};

// Register on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', registerViewer);
} else {
  registerViewer();
}
