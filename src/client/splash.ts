import { navigateTo, context, requestExpandedMode } from '@devvit/web/client';

export const initSplash = (): void => {
  const startButton = document.getElementById('start-button');
  if (startButton instanceof HTMLButtonElement) {
    startButton.addEventListener('click', (event: MouseEvent) => {
      requestExpandedMode(event, 'game');
    });
  }

  const docsLink = document.getElementById('docs-link');
  if (docsLink instanceof HTMLButtonElement) {
    docsLink.addEventListener('click', () => {
      navigateTo('https://developers.reddit.com/docs');
    });
  }

  const playtestLink = document.getElementById('playtest-link');
  if (playtestLink instanceof HTMLButtonElement) {
    playtestLink.addEventListener('click', () => {
      navigateTo('https://www.reddit.com/r/Devvit');
    });
  }

  const discordLink = document.getElementById('discord-link');
  if (discordLink instanceof HTMLButtonElement) {
    discordLink.addEventListener('click', () => {
      navigateTo('https://discord.com/invite/R7yu2wh9Qz');
    });
  }

  const greetingElement = document.getElementById('user-greeting');
  if (greetingElement instanceof HTMLElement) {
    const username = context?.username;
    if (typeof username === 'string' && username.length > 0) {
      greetingElement.textContent = `Commander: u/${username}`;
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initSplash();
});

