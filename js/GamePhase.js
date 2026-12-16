class GamePhase {
  constructor(screenId, duration, onComplete) {
    if (new.target === GamePhase) {
      throw new Error('GamePhase는 추상 부모 클래스이므로 직접 인스턴스화할 수 없습니다.');
    }
    this.screenId = screenId;
    this.duration = duration;
    this.onComplete = onComplete;
    this.timerInterval = null;
    this.isActive = false;
  }

  enter() {
    this.isActive = true;
    this._switchScreen(this.screenId);
    this._startTimer();
  }

  onTick(remain, elapsed) {
    throw new Error('자식 클래스에서 onTick(remain, elapsed) 메서드를 구현해야 합니다.');
  }

  exit() {
    this.isActive = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  _switchScreen(targetId) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.classList.add('active');
    }
  }

  _startTimer() {
    const startTime = performance.now();
    this.onTick(this.duration, 0);
    this.timerInterval = setInterval(() => {
      if (!this.isActive) return;
      const elapsed = (performance.now() - startTime) / 1000;
      const remain = Math.max(0, this.duration - elapsed);
      this.onTick(remain, elapsed);
      if (remain <= 0) {
        this.exit();
        if (typeof this.onComplete === 'function') {
          this.onComplete();
        }
      }
    }, 50);
  }
}