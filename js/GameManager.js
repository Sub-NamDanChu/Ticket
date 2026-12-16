class GameManager {
  constructor() {
    this.difficulty = 'mid';
    this.memDuration = 12;
    this.pcbangDuration = 3.5;
    this.ticketDuration = 14;

    this.currentPassword = '';
    this.currentDistractor = null;
    this.currentPhase = null;

    const seatContainer = document.getElementById('seat-canvas-container');
    this.ticketBoard = new TicketBoard3D(seatContainer, {
      onSeatSelected: (seat, msg) => {
        if (this.currentPhase instanceof TicketingPhase) {
          this.currentPhase.handleSeatSelection(seat, msg);
        }
      },
      onSelectedSeatSoldOut: () => {
        if (this.currentPhase instanceof TicketingPhase) {
          this.currentPhase.handleSelectedSeatSoldOut();
        }
      }
    });

    this._bindEvents();
  }

  _on(id, eventName, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(eventName, handler);
  }

  _bindEvents() {
    document.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.diff-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.difficulty = btn.getAttribute('data-diff') || 'mid';
      });
    });

    this._on('btn-start', 'click', () => this.startNewGame());
    this._on('btn-help', 'click', () => this._toggleModal('help-modal', true));
    this._on('btn-settings', 'click', () => this._toggleModal('settings-modal', true));

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const modalId = e.target.getAttribute('data-close');
        this._saveSettings();
        this._toggleModal(modalId, false);
      });
    });

    this._on('btn-submit-ticket', 'click', () => {
      if (this.currentPhase instanceof TicketingPhase) {
        this.currentPhase.verifyBooking();
      }
    });

    this._on('pw-input', 'keydown', (e) => {
      if (e.key === 'Enter' && this.currentPhase instanceof TicketingPhase) {
        this.currentPhase.verifyBooking();
      }
    });

    this._on('btn-retry', 'click', () => this.startNewGame());
    this._on('btn-home', 'click', () => this._showMainScreen());
  }

  startNewGame() {
    this._clearCurrentPhase();
    this.currentDistractor = typeof DistractorFactory !== 'undefined'
      ? DistractorFactory.createRandom()
      : null;

    this.currentPhase = new RunMemorizePhase(
      this.memDuration,
      this.difficulty,
      this.currentDistractor,
      (generatedPw) => {
        this._startPcBangCutscene(generatedPw);
      }
    );
    this.currentPhase.enter();
  }

  _startPcBangCutscene(password) {
    this.currentPassword = password;
    this.currentPhase = new PcBangCutscenePhase(
      this.pcbangDuration,
      this.currentDistractor,
      () => {
        this._startTicketingPhase();
      }
    );
    this.currentPhase.enter();
  }

  _startTicketingPhase() {
    this.currentPhase = new TicketingPhase(
      this.ticketDuration,
      this.difficulty,
      this.currentPassword,
      this.ticketBoard,
      (isSuccess, titleText, detailText) => {
        this._showResultScreen(isSuccess, titleText, detailText);
      }
    );
    this.currentPhase.enter();
  }

  _showResultScreen(isSuccess, titleText, detailText = '') {
    this.currentPhase = null;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    const resEl = document.getElementById('result-screen');
    if (resEl) resEl.classList.add('active');

    const titleEl = document.getElementById('result-title');
    if (titleEl) {
      titleEl.textContent = isSuccess ? '티켓팅 성공!' : '티켓팅 실패';
      titleEl.style.color = isSuccess ? '#00e676' : '#ff5252';
    }
    const descEl = document.getElementById('result-desc');
    if (descEl) descEl.textContent = titleText;
    const detailEl = document.getElementById('result-detail');
    if (detailEl) detailEl.textContent = detailText || `정답 인증번호: ${this.currentPassword}`;
  }

  _showMainScreen() {
    this._clearCurrentPhase();
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    const mainEl = document.getElementById('main-screen');
    if (mainEl) mainEl.classList.add('active');
  }

  _clearCurrentPhase() {
    if (this.currentPhase) {
      this.currentPhase.exit();
      this.currentPhase = null;
    }
  }

  _toggleModal(modalId, isOpen) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.toggle('active', isOpen);
  }

  _saveSettings() {
    const memEl = document.getElementById('set-mem-time');
    const ticketEl = document.getElementById('set-ticket-time');
    const memVal = memEl ? parseInt(memEl.value, 10) : NaN;
    const ticketVal = ticketEl ? parseInt(ticketEl.value, 10) : NaN;
    if (!Number.isNaN(memVal) && memVal >= 4) this.memDuration = memVal;
    if (!Number.isNaN(ticketVal) && ticketVal >= 5) this.ticketDuration = ticketVal;
  }
}

function initGame() {
  if (!window.gameApp) {
    window.gameApp = new GameManager();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}