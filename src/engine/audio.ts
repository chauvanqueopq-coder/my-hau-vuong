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

  playRoundSfx(round: number) {
    if (this.muted) return;
    const r = Math.min(3, Math.max(1, round));
    const a = new Audio(`./assets/music/fight/Round${r}.mp3`);
    a.volume = 0.55;
    a.play().catch(() => {});
  }

  playSkillSfx(skillName?: string, element?: number) {
    if (this.muted) return;
    const s = (skillName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const rules: [string[], string][] = [
      [['nhu lai', 'than chuong', 'phat chuong'], 'm_ru_lai_shen_zhang_beat.mp3'],
      [['72 bien', 'that thap nhi', 'te thien', 'kim co'], 'm_qi_shi_er_bian_beat.mp3'],
      [['tam dau', 'sau tay', 'luc ty'], 'm_san_tou_liu_bi_beat.mp3'],
      [['tam muoi', 'chan hoa', 'hoa diem', 'hoa long'], 'm_san_wei_zhen_huo_beat.mp3'],
      [['kho hai', 'vo bien', 'bien kho'], 'm_ku_hai_wu_bian_beat.mp3'],
      [['thuy man', 'kim son', 'hong thuy'], 'm_shui_man_jin_shan_beat.mp3'],
      [['van loi', 'loi dien', 'thien loi'], 'm_wan_lei_zhi_yan_beat.mp3'],
      [['ngu loi', 'oanh dinh', 'set'], 'm_wu_lei_hong_ding_beat.mp3'],
      [['diet the', 'hac lien', 'ma vuc', 'ta de'], 'm_mie_shi_hei_lian_beat.mp3'],
      [['hon don', 'tran ap'], 'm_hun_dun_zhen_ya_beat.mp3'],
      [['tram tien', 'phi dao'], 'm_zhan_xian_fei_dao_beat.mp3'],
      [['tu kim', 'ho lo', 'hong ho'], 'm_zi_jin_hong_hu_lu_beat.mp3'],
      [['linh lung', 'bao thap', 'hoang kim thap'], 'm_huang_jin_ling_long_ta_beat.mp3'],
      [['hon thien', 'lang'], 'm_hun_tian_ling_beat.mp3'],
      [['can khon', 'vong can'], 'm_qian_kun_quan_beat.mp3'],
      [['khon tien', 'thung'], 'm_kun_xian_shen_beat.mp3'],
      [['chieu yeu', 'kinh'], 'm_zhao_yao_jing_beat.mp3'],
      [['am duong'], 'm_yin_yang_jing_beat.mp3'],
      [['dinh hai', 'than chau'], 'm_ding_hai_zhu_beat.mp3'],
      [['dinh phong'], 'm_ding_feng_zhu_beat.mp3'],
      [['kim giao', 'tien'], 'm_jin_jiao_jian_beat.mp3'],
      [['kim cang', 'trac'], 'm_jin_gang_zhuo_beat.mp3'],
      [['phien thien', 'an'], 'm_fan_tian_yin_beat.mp3'],
      [['lac bao', 'kim tien'], 'm_luo_bao_jin_qian_beat.mp3'],
      [['bai son', 'dao hai'], 'm_pai_shan_dao_hai_beat.mp3'],
      [['pho do', 'chung sinh'], 'm_pu_du_zhong_sheng_beat.mp3'],
      [['liet thien', 'kiem khi', 'kiem'], 'm_lie_tian_jian_qi_beat.mp3'],
      [['tu tuong'], 'm_si_xiang_ta_beat.mp3'],
      [['tran hon', 'toa'], 'm_zhen_hun_suo_beat.mp3'],
      [['tu kim linh', 'linh'], 'm_zi_jin_ling_beat.mp3'],
      [['nhat nguyet'], 'm_ri_yue_zhu_beat.mp3'],
      [['nhan chung'], 'm_ren_zhong_dai_beat.mp3'],
      [['thuy hoa'], 'm_shui_huo_hua_lan_beat.mp3'],
      [['toan tam', 'dinh'], 'm_zuan_xin_ding_beat.mp3'],
      [['hon nguyen', 'kim dau'], 'm_hun_yuan_jin_dou_beat.mp3'],
      [['kim nao', 'bat'], 'm_jin_nao_beat.mp3'],
      [['don long', 'trang'], 'm_dun_long_zhuang_beat.mp3'],
      [['quy truc'], 'm_gui_zhu_beat.mp3'],
      [['phu yeu'], 'm_fu_yao_suo_beat.mp3'],
      [['hoang kim thang'], 'm_huang_jin_sheng_beat.mp3'],
    ];

    let file: string | null = null;
    for (const [keys, mp3] of rules) {
      if (keys.some((k) => s.includes(k))) {
        file = mp3;
        break;
      }
    }
    if (!file) {
      const byEl: Record<number, string> = {
        1: 'm_san_wei_zhen_huo_beat.mp3',
        2: 'm_ku_hai_wu_bian_beat.mp3',
        3: 'm_hun_dun_zhen_ya_beat.mp3',
        4: 'm_fan_tian_yin_beat.mp3',
      };
      file = byEl[element || 1] || 'm_fan_tian_yin_beat.mp3';
    }
    const a = new Audio(`./assets/music/fight/single/m/${file}`);
    a.volume = 0.52;
    a.play().catch(() => {});
  }
}

export const audioEngine = new AudioEngine();
