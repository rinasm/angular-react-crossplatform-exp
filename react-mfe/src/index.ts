/**
 * Bootstrap the application asynchronously
 * This is required for Module Federation to initialize shared dependencies
 *
 * For Module Federation: webpack exposes './src/bootstrap' directly
 * For standalone mode: dynamically import bootstrap to avoid eager consumption
 */
import('./bootstrap').then(({ mount }) => {
  const container = document.getElementById('root');
  if (container) {
    mount(container);
  }
}).catch(err => {
  console.error('Failed to bootstrap React MFE:', err);
});
