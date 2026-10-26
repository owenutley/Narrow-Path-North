import { context, requestExpandedMode } from '@devvit/web/client';

export const initSplash = (): void => {
  const playButton = document.getElementById('play-button');
  if (playButton instanceof HTMLButtonElement) {
    playButton.addEventListener('click', (event: MouseEvent) => {
      requestExpandedMode(event, 'game');
    });
  }

  const userGreeting = document.getElementById('user-greeting');
  if (userGreeting instanceof HTMLElement) {
    try {
      const username = context?.username;
      if (typeof username === 'string' && username.length > 0) {
        userGreeting.textContent = `Traveler: u/${username}`;
      }
    } catch {
      // In local dev preview without Reddit context
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initSplash();
});
