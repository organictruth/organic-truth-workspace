let openedFromLink = false;

export function noteLaunchUrl(url: string | null | undefined): void {
  if (url) {
    openedFromLink = true;
  }
}

export function sessionOpenedFromLink(): boolean {
  return openedFromLink;
}

export function resetLaunchSession(): void {
  openedFromLink = false;
}

export function shouldHideWelcome(input: {
  launchChecked: boolean;
  openedFromLink: boolean;
  suppressWelcome: boolean;
}): boolean {
  return !input.launchChecked || input.openedFromLink || input.suppressWelcome;
}
