class GameManager {
    constructor() {
      this.memDuration = 12;
      this.ticketDuration = 10;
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
      if (el) {
        el.addEventListener(eventName, handler);
      }
    }
  
    _bindEvents() {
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
  
      const wrapEl = document.getElementById('distract-canvas-wrap');
      const alertEl = document.getElementById('snatch-alert');
      const subtitleEl = document.getElementById('run-subtitle');
  
      if (typeof DistractorFactory !== 'undefined' && typeof DistractorFactory.createRandom === 'function') {
        this.currentDistractor = DistractorFactory.createRandom(wrapEl, alertEl, subtitleEl);
      } else {
        this.currentDistractor = null;
        console.warn('DistractorFactory를 찾지 못했습니다. js/distractors/ 경로를 확인하세요.');
      }
  
      this.currentPhase = new MemorizePhase(
        this.memDuration,
        this.currentDistractor,
        (generatedPw) => {
          this._startDistractPhase(generatedPw);
        }
      );
      this.currentPhase.enter();
    }
  
    _startDistractPhase(password) {
      this.currentPassword = password;
      this.currentPhase = new DistractPhase(this.currentDistractor, () => {
        this._startTicketingPhase();
      });
      this.currentPhase.enter();
    }
  
    _startTicketingPhase() {
      this.currentPhase = new TicketingPhase(
        this.ticketDuration,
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
      document.getElementById('result-screen').classList.add('active');
  
      const titleEl = document.getElementById('result-title');
      titleEl.textContent = isSuccess ? '클리어 성공' : '티켓팅 실패';
      titleEl.style.color = isSuccess ? '#00e676' : '#ff5252';
      document.getElementById('result-desc').textContent = titleText;
      document.getElementById('result-detail').textContent = detailText || `정답 비밀번호: ${this.currentPassword}`;
    }
  
    _showMainScreen() {
      this._clearCurrentPhase();
      document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
      document.getElementById('main-screen').classList.add('active');
    }
  
    _clearCurrentPhase() {
      if (this.currentPhase) {
        this.currentPhase.exit();
        this.currentPhase = null;
      }
    }
  
    _toggleModal(modalId, isOpen) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.classList.toggle('active', isOpen);
      }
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