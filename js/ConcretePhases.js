class RunMemorizePhase extends GamePhase {
  constructor(duration, difficulty, distractor, onComplete) {
    super('memorize-screen', duration, () => onComplete(this.password));
    this.difficulty = difficulty;
    this.distractor = distractor;
    this.password = '';
    this.elapsedSec = 0;

    this.timerEl = document.getElementById('mem-timer');
    this.diffBadgeEl = document.getElementById('diff-label-badge');
    this.ruleDescEl = document.getElementById('pw-rule-desc');
    this.pwDisplayEl = document.getElementById('pw-display');
    this.wrapEl = document.getElementById('run-canvas-wrap');
  }

  enter() {
    const spec = this._getDifficultySpec(this.difficulty);
    this.password = this._generatePasswordByDifficulty(this.difficulty);
    this.elapsedSec = 0;

    const dId = this.distractor ? this.distractor.id : 'none';
    console.log(`[인증번호 (${this.difficulty})]: ${this.password} | [방해물]: ${dId}`);

    if (this.diffBadgeEl) this.diffBadgeEl.textContent = spec.badge;
    if (this.ruleDescEl) this.ruleDescEl.textContent = spec.ruleDesc;
    if (this.pwDisplayEl) this.pwDisplayEl.textContent = this.password;

    if (this.distractor && typeof this.distractor.initStreetScene === 'function') {
      this.distractor.initStreetScene(this.wrapEl, () => this.elapsedSec);
    }
    super.enter();
  }

  onTick(remain, elapsed) {
    this.elapsedSec = elapsed;
    if (this.timerEl) this.timerEl.textContent = remain.toFixed(1);
  }

  exit() {
    super.exit();
    if (this.distractor && typeof this.distractor.dispose === 'function') {
      this.distractor.dispose();
    }
    if (this.wrapEl) this.wrapEl.innerHTML = '';
  }

  _getDifficultySpec(diff) {
    if (diff === 'low') {
      return {
        badge: '난이도: 하',
        ruleDesc: '알파벳 1글자 + 숫자 4자리 (총 5자리)'
      };
    }
    if (diff === 'high') {
      return {
        badge: '난이도: 상',
        ruleDesc: '맨 앞 대문자 알파벳 + 중간 5자리 + 맨 뒤 특수문자(@#$!) (총 7자리)'
      };
    }
    return {
      badge: '난이도: 중',
      ruleDesc: '알파벳 - 숫자 - 알파벳 조합 6자리 (대·소문자 구분 없음)'
    };
  }

  _generatePasswordByDifficulty(diff) {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghjkmnpqrstuvwxyz';
    const letters = upper + lower;
    const digits = '0123456789';
    const specs = '@#$!';
    const pick = (str) => str[Math.floor(Math.random() * str.length)];

    if (diff === 'low') {
      return pick(letters) + pick(digits) + pick(digits) + pick(digits) + pick(digits);
    }
    if (diff === 'high') {
      const midPool = letters + digits;
      let mid = '';
      for (let i = 0; i < 5; i++) mid += pick(midPool);
      return pick(upper) + mid + pick(specs);
    }
    return pick(letters) + pick(letters) + pick(digits) + pick(digits) + pick(letters) + pick(letters);
  }
}

class PcBangCutscenePhase extends GamePhase {
  constructor(duration, distractor, onComplete) {
    super('distract-screen', duration, onComplete);
    this.distractor = distractor;
    this.timerEl = document.getElementById('pcbang-timer');
    this.captionEl = document.getElementById('pcbang-caption');
    this.wrapEl = document.getElementById('pcbang-canvas-wrap');
  }

  enter() {
    if (this.distractor && typeof this.distractor.initPcBangEnterAndSitScene === 'function') {
      this.distractor.initPcBangEnterAndSitScene(this.wrapEl, this.duration, (text) => {
        if (this.captionEl) this.captionEl.textContent = text;
      });
    }
    super.enter();
  }

  onTick(remain) {
    if (this.timerEl) this.timerEl.textContent = remain.toFixed(1);
  }

  exit() {
    super.exit();
    if (this.distractor && typeof this.distractor.dispose === 'function') {
      this.distractor.dispose();
    }
    if (this.wrapEl) this.wrapEl.innerHTML = '';
  }
}

class TicketingPhase extends GamePhase {
  constructor(duration, difficulty, targetPassword, board3D, onGameEnd) {
    super('ticketing-screen', duration, () => {
      this.onGameEnd(false, '타임 리미트 아웃. 당신은 티켓팅에 실패하였읍니다 ㄱ-');
    });
    this.difficulty = difficulty;
    this.targetPassword = targetPassword;
    this.board3D = board3D;
    this.onGameEnd = onGameEnd;
    this.startPerf = 0;

    this.timerEl = document.getElementById('ticket-timer');
    this.remainCountEl = document.getElementById('remain-count');
    this.totalCountEl = document.getElementById('total-count');
    this.selNameEl = document.getElementById('sel-seat-name');
    this.selTierEl = document.getElementById('sel-seat-tier');
    this.selScoreEl = document.getElementById('sel-seat-score');
    this.alertEl = document.getElementById('alert-msg');
    this.pwInputEl = document.getElementById('pw-input');
  }

  enter() {
    this._resetBookingUI();
    this.startPerf = performance.now();

    super.enter();
    requestAnimationFrame(() => {
      if (this.isActive && this.board3D) {
        const count = this.board3D.init(this.difficulty);
        if (this.totalCountEl) this.totalCountEl.textContent = count;
        if (this.remainCountEl) this.remainCountEl.textContent = count;
      }
    });
  }

  onTick(remain, elapsed) {
    if (this.timerEl) this.timerEl.textContent = remain.toFixed(1);
    const progress = Math.min(1, elapsed / this.duration);
    if (this.board3D) {
      const remainSeats = this.board3D.lockByProgress(progress);
      if (this.remainCountEl) this.remainCountEl.textContent = remainSeats;
    }
  }

  exit() {
    super.exit();
    if (this.board3D) this.board3D.dispose();
  }

  _isPasswordValid(rawInput) {
    const val = rawInput.trim();
    if (this.difficulty === 'mid') {
      return val.toLowerCase() === this.targetPassword.toLowerCase();
    }
    return val === this.targetPassword;
  }

  verifyBooking() {
    if (!this.isActive) return;

    const seat = this.board3D ? this.board3D.selectedSeat : null;
    if (!seat || seat.locked) {
      if (this.alertEl) this.alertEl.textContent = '먼저 잔여 좌석을 선택해주세요.';
      return;
    }

    const inputVal = this.pwInputEl ? this.pwInputEl.value : '';
    if (!this._isPasswordValid(inputVal)) {
      const caseNote = this.difficulty === 'mid' ? '' : ' (대·소문자/특수문자 확인)';
      if (this.alertEl) this.alertEl.textContent = `인증번호가 일치하지 않습니다!${caseNote}`;
      return;
    }

    const elapsedSec = (performance.now() - this.startPerf) / 1000;
    const speedBonus = Math.max(0, Math.round((this.duration - elapsedSec) * 80));
    const finalScore = seat.baseScore + speedBonus;

    this.exit();
    this.onGameEnd(
      true,
      `티켓팅 성공! (${seat.name} / ${seat.tier})`,
      `좌석점수 ${seat.baseScore} + 속도보너스 ${speedBonus} = 최종 ${finalScore}점`
    );
  }

  handleSeatSelection(seat, errorMsg) {
    if (errorMsg) {
      if (this.alertEl) this.alertEl.textContent = errorMsg;
      return;
    }
    if (this.selNameEl) this.selNameEl.textContent = seat.name;
    if (this.selTierEl) this.selTierEl.textContent = seat.tier;
    if (this.selScoreEl) this.selScoreEl.textContent = seat.baseScore;
    if (this.alertEl) this.alertEl.textContent = '';
    if (this.pwInputEl) this.pwInputEl.focus();
  }

  handleSelectedSeatSoldOut() {
    if (this.selNameEl) this.selNameEl.textContent = '없음';
    if (this.selTierEl) this.selTierEl.textContent = '-';
    if (this.selScoreEl) this.selScoreEl.textContent = '0';
    if (this.alertEl) this.alertEl.textContent = '선택 중이던 좌석이 방금 매진되었습니다!';
  }

  _resetBookingUI() {
    if (this.remainCountEl) this.remainCountEl.textContent = '100';
    if (this.selNameEl) this.selNameEl.textContent = '없음';
    if (this.selTierEl) this.selTierEl.textContent = '-';
    if (this.selScoreEl) this.selScoreEl.textContent = '0';
    if (this.alertEl) this.alertEl.textContent = '';
    if (this.pwInputEl) this.pwInputEl.value = '';
  }
}