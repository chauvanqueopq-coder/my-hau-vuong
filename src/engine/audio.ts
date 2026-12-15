class AudioEngine {
  private bgm: HTMLAudioElement | null = null;
  private currentBgmKey: string | null = null;
  private muted = false;

  setMuted(m: boolean) {
    this.muted = m;
    if (this.bgm) {
      this.bgm.muted = m;
      if (!m && this.bgm.paused && this.currentBgmKey) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  playBgm(track: 'default' | 'battle') {
    const src = track === 'battle' ? './assets/music/bg/pvee.mp3' : './assets/music/bg/default.mp3';
    if (this.currentBgmKey === src && this.bgm) {
      if (!this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
      return;
    }
    if (this.bgm) {
      this.bgm.pause();
      this.bgm = null;
    }
    this.currentBgmKey = src;
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.35;
    audio.muted = this.muted;
    this.bgm = audio;
    if (!this.muted) {
      audio.play().catch(() => {});
    }
  }

  playSfx(
    name:
      | 'click'
      | 'award'
      | 'card'
      | 'upgrade'
      | 'win'
      | 'fail'
      | 'hit'
      | 'skill_fire'
      | 'skill_water'
      | 'skill_thunder'
      | 'skill_magic'
  ) {
    if (this.muted) return;
    const map: Record<string, string> = {
      click: './assets/music/ui/change_view.mp3',
      award: './assets/music/ui/get_award.mp3',
      card: './assets/music/ui/get_card.mp3',
      upgrade: './assets/music/ui/strengthen_success.mp3',
      win: './assets/music/ui/fight_win.mp3',
      fail: './assets/music/ui/fight_fail.mp3',
      hit: './assets/music/fight/single/normal_beat.mp3',
      skill_fire: './assets/music/fight/single/m/m_san_wei_zhen_huo_beat.mp3',
      skill_water: './assets/music/fight/single/m/m_ku_hai_wu_bian_beat.mp3',
      skill_thunder: './assets/music/fight/single/m/m_hun_dun_zhen_ya_beat.mp3',
      skill_magic: './assets/music/fight/single/m/m_fan_tian_yin_beat.mp3',
    };
    const src = map[name] || map.click;
    const a = new Audio(src);
    a.volume = 0.5;
    a.play().catch(() => {});
  }
}

export const audioEngine = new AudioEngine();
