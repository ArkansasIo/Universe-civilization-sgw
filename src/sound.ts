/**
 * Audio manager for Universe Civilization: Empire at Wars
 */

class SoundController {
  private enabled: boolean = true;
  private audioCache: Map<string, HTMLAudioElement> = new Map();

  constructor() {
    // Check localStorage
    const saved = localStorage.getItem('uc_sound_enabled');
    if (saved !== null) {
      this.enabled = saved === 'true';
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    localStorage.setItem('uc_sound_enabled', String(this.enabled));
    if (this.enabled) {
      this.play('click');
    }
    return this.enabled;
  }

  public play(soundName: 'click' | 'confirm' | 'warning' | 'combat' | 'success' | 'research' | 'trade' | 'ping') {
    if (!this.enabled) return;

    const fileMap: Record<string, string> = {
      click: '/audio/ui_click.wav',
      confirm: '/audio/ui_confirm.wav',
      warning: '/audio/ui_warning.wav',
      combat: '/audio/combat_alert.wav',
      success: '/audio/mission_success.wav',
      research: '/audio/research_complete.wav',
      trade: '/audio/market_trade.wav',
      ping: '/audio/notification_ping.wav',
    };

    const url = fileMap[soundName];
    if (!url) return;

    try {
      let audio = this.audioCache.get(url);
      if (!audio) {
        audio = new Audio(url);
        audio.volume = 0.4;
        this.audioCache.set(url, audio);
      } else {
        audio.currentTime = 0;
      }
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Browser audio autoplay policy may silence until user gesture
        });
      }
    } catch {
      // Audio playback gracefully ignored
    }
  }
}

export const sound = new SoundController();
