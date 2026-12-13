class MemorizePhase extends GamePhase {
    constructor(duration, distractor, onComplete) {
      super('memorize-screen', duration, () => onComplete(this.password));
      this.distractor = distractor;
      this.password = '';
  
      this.pwDisplayEl = document.getElementById('pw-display');
      this.phoneEl = document.getElementById('hand-phone');
      this.batteryTextEl = document.getElementById('phone-battery-text');
      this.deadOverlayEl = document.getElementById('phone-dead-overlay');
      this.wrapEl = document.getElementById('street-canvas-wrap');
  
      this.renderer = null;
      this.animId = null;
    }
  
    enter() {
      this.password = this._generatePassword();
      const distractorId = this.distractor && this.distractor.id ? this.distractor.id : 'none';
      console.log(`[임시비밀번호]: ${this.password} | [방해 요소]: ${distractorId}`);
  
      if (this.pwDisplayEl) this.pwDisplayEl.textContent = this.password;
      if (this.phoneEl) {
        this.phoneEl.style.opacity = '1';
        this.phoneEl.classList.remove('snatched');
      }
  
      if (this.distractor && typeof this.distractor.prepareMemorizeUI === 'function') {
        this.distractor.prepareMemorizeUI(this.batteryTextEl, this.deadOverlayEl);
      } else if (this.deadOverlayEl && this.batteryTextEl) {
        this.deadOverlayEl.classList.remove('active');
        this.batteryTextEl.classList.remove('battery-low');
        this.batteryTextEl.textContent = '5G 🔋 48%';
      }
  
      this._initFixedCrosswalkScene();
      super.enter();
    }
  
    onTick(remain) {
      if (this.distractor && typeof this.distractor.onMemorizeTick === 'function') {
        this.distractor.onMemorizeTick(
          remain,
          this.duration,
          this.batteryTextEl,
          this.deadOverlayEl,
          this.phoneEl
        );
      }
    }
  
    exit() {
      super.exit();
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      if (this.renderer) {
        this.renderer.dispose();
        this.renderer = null;
      }
      if (this.wrapEl) this.wrapEl.innerHTML = '';
    }
  
    _initFixedCrosswalkScene() {
      if (!this.wrapEl) return;
      this.wrapEl.innerHTML = '';
      const width = this.wrapEl.clientWidth || window.innerWidth;
      const height = this.wrapEl.clientHeight || window.innerHeight;
  
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x090d16);
      scene.fog = new THREE.FogExp2(0x090d16, 0.025);
  
      const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 100);
      camera.position.set(0, 1.65, 2.5);
      camera.lookAt(0, 1.5, -10);
  
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setSize(width, height);
      this.wrapEl.appendChild(this.renderer.domElement);
  
      const ambient = new THREE.AmbientLight(0x526075, 1.0);
      scene.add(ambient);
  
      const nearSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      nearSidewalk.rotation.x = -Math.PI / 2;
      nearSidewalk.position.set(0, 0.04, 4);
      scene.add(nearSidewalk);
  
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 9),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0, -4.5);
      scene.add(road);
  
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
      for (let x = -3.2; x <= 3.2; x += 1.28) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 7.6), stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(x, 0.02, -4.5);
        scene.add(stripe);
      }
  
      const farSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 7),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      farSidewalk.rotation.x = -Math.PI / 2;
      farSidewalk.position.set(0, 0.04, -12.5);
      scene.add(farSidewalk);
  
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 3.6),
        new THREE.MeshStandardMaterial({ color: 0x64748b })
      );
      pole.position.set(3.8, 1.8, -9.5);
      const signalBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 1.0, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      signalBox.position.set(3.8, 3.1, -9.5);
      const redLamp = new THREE.Mesh(
        new THREE.CircleGeometry(0.16, 16),
        new THREE.MeshBasicMaterial({ color: 0xff1744 })
      );
      redLamp.position.set(3.8, 3.32, -9.3);
      scene.add(pole, signalBox, redLamp);
  
      let breath = 0;
      const animate = () => {
        this.animId = requestAnimationFrame(animate);
        breath += 0.035;
        camera.position.y = 1.65 + Math.sin(breath) * 0.015;
        if (this.renderer) {
          this.renderer.render(scene, camera);
        }
      };
      animate();
    }
  
    _generatePassword() {
      const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const lower = 'abcdefghijklmnopqrstuvwxyz';
      const nums = '0123456789';
      const specs = '@#$!';
      const all = upper + lower + nums + specs;
  
      const chars = [
        upper[Math.floor(Math.random() * upper.length)],
        lower[Math.floor(Math.random() * lower.length)],
        nums[Math.floor(Math.random() * nums.length)],
        specs[Math.floor(Math.random() * specs.length)]
      ];
  
      for (let i = 4; i < 8; i++) {
        chars.push(all[Math.floor(Math.random() * all.length)]);
      }
  
      for (let i = chars.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      return chars.join('');
    }
  }
  
  class DistractPhase extends GamePhase {
    constructor(distractor, onComplete) {
      const duration = 8.5;
      super('distract-screen', duration, onComplete);
      this.distractor = distractor;
      this.phoneEl = document.getElementById('hand-phone');
    }
  
    enter() {
      if (this.distractor && typeof this.distractor.initScene === 'function') {
        this.distractor.initScene();
        if (typeof this.distractor.takeOverDomPhone === 'function') {
          this.distractor.takeOverDomPhone(this.phoneEl);
        }
      }
      super.enter();
      this._startRenderLoop();
    }
  
    onTick() {}
  
    _startRenderLoop() {
      const startTime = performance.now();
      const step = () => {
        if (!this.isActive) return;
        if (!this.distractor) return;
        this.distractor.animId = requestAnimationFrame(step);
        const elapsed = (performance.now() - startTime) / 1000;
        if (typeof this.distractor.update === 'function') {
          this.distractor.update(elapsed, this.duration);
        }
        if (this.distractor.renderer && this.distractor.scene && this.distractor.camera) {
          this.distractor.renderer.render(this.distractor.scene, this.distractor.camera);
        }
      };
      step();
    }
  
    exit() {
      super.exit();
      if (this.distractor && typeof this.distractor.dispose === 'function') {
        this.distractor.dispose();
      }
    }
  }
  
  class TicketingPhase extends GamePhase {
    constructor(duration, targetPassword, board3D, onGameEnd) {
      super('ticketing-screen', duration, () => {
        this.onGameEnd(false, '시간 초과! 모든 좌석이 매진되었습니다.');
      });
      this.targetPassword = targetPassword;
      this.board3D = board3D;
      this.onGameEnd = onGameEnd;
  
      this.timerEl = document.getElementById('ticket-timer');
      this.stageDirTextEl = document.getElementById('stage-dir-text');
      this.stageBadgeEl = document.getElementById('stage-badge');
      this.remainCountEl = document.getElementById('remain-count');
      this.selNameEl = document.getElementById('sel-seat-name');
      this.selTierEl = document.getElementById('sel-seat-tier');
      this.selScoreEl = document.getElementById('sel-seat-score');
      this.alertEl = document.getElementById('alert-msg');
      this.pwInputEl = document.getElementById('pw-input');
    }
  
    enter() {
      this._resetBookingUI();
      const dirs = ['N', 'S', 'E', 'W'];
      const dirLabels = { N: '북쪽 (N)', S: '남쪽 (S)', E: '동쪽 (E)', W: '서쪽 (W)' };
      const randomDir = dirs[Math.floor(Math.random() * dirs.length)];
  
      if (this.stageDirTextEl) this.stageDirTextEl.textContent = dirLabels[randomDir];
      if (this.stageBadgeEl) this.stageBadgeEl.className = `stage-indicator stage-${randomDir}`;
  
      super.enter();
      requestAnimationFrame(() => {
        if (this.isActive && this.board3D) {
          this.board3D.init(randomDir);
        }
      });
    }
  
    onTick(remain, elapsed) {
      if (this.timerEl) this.timerEl.textContent = remain.toFixed(1);
      const progress = Math.min(1, elapsed / this.duration);
      const lockCount = Math.floor(progress * 100);
      if (this.board3D) {
        const remainSeats = this.board3D.lockSeatsUpTo(lockCount);
        if (this.remainCountEl) this.remainCountEl.textContent = remainSeats;
      }
    }
  
    exit() {
      super.exit();
      if (this.board3D) this.board3D.dispose();
    }
  
    verifyBooking() {
      if (!this.isActive) return;
  
      const seat = this.board3D ? this.board3D.selectedSeat : null;
      if (!seat || seat.locked) {
        if (this.alertEl) this.alertEl.textContent = '먼저 잔여 좌석을 선택해주세요.';
        return;
      }
  
      const inputVal = this.pwInputEl ? this.pwInputEl.value.trim() : '';
      if (inputVal !== this.targetPassword) {
        if (this.alertEl) this.alertEl.textContent = '임시비밀번호가 일치하지 않습니다! (대소문자 구분)';
        return;
      }
  
      this.exit();
      this.onGameEnd(
        true,
        `티켓팅 성공! (${seat.name} / ${seat.tier})`,
        `최종 획득 점수: ${seat.score}점`
      );
    }
  
    handleSeatSelection(seat, errorMsg) {
      if (errorMsg) {
        if (this.alertEl) this.alertEl.textContent = errorMsg;
        return;
      }
      if (this.selNameEl) this.selNameEl.textContent = seat.name;
      if (this.selTierEl) this.selTierEl.textContent = seat.tier;
      if (this.selScoreEl) this.selScoreEl.textContent = seat.score;
      if (this.alertEl) this.alertEl.textContent = '';
      if (this.pwInputEl) this.pwInputEl.focus();
    }
  
    handleSelectedSeatSoldOut() {
      if (this.selNameEl) this.selNameEl.textContent = '없음';
      if (this.selTierEl) this.selTierEl.textContent = '-';
      if (this.selScoreEl) this.selScoreEl.textContent = '0';
      if (this.alertEl) this.alertEl.textContent = '방금 매진된 좌석입니다! 다른 좌석을 선택하세요.';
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