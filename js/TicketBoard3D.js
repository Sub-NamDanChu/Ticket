/**
 * ============================================================================
 * 파일명: js/TicketBoard3D.js
 * 역할: Three.js를 사용하여 PC 모니터 내부의 10x10(100좌석) 3D 배치를 렌더링하고,
 *       동·서·남·북 랜덤 무대 위치에 따른 점수 산정, 마우스 레이캐스팅 클릭 감지,
 *       그리고 시간 경과에 따른 앞줄 순차 매진(잠김) 처리를 전담합니다.
 * ============================================================================
 */
class TicketBoard3D {
    constructor(containerEl, callbacks = {}) {
      this.container = containerEl;
      this.onSeatSelected = callbacks.onSeatSelected || (() => {});
      this.onSelectedSeatSoldOut = callbacks.onSelectedSeatSoldOut || (() => {});
  
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.raycaster = new THREE.Raycaster();
      this.mouse = new THREE.Vector2();
      this.animId = null;
      this.viewSize = 15;
  
      this.stageDir = 'N';
      this.seatsData = [];
      this.soldOutOrder = [];
      this.selectedSeat = null;
  
      this._boundClickHandler = this._handleCanvasClick.bind(this);
      this._boundResizeHandler = this._handleResize.bind(this);
    }
  
    init(stageDir) {
      this.dispose();
      this.stageDir = stageDir;
      this.seatsData = [];
      this.selectedSeat = null;
  
      const width = Math.max(this.container.clientWidth, 400);
      const height = Math.max(this.container.clientHeight, 300);
  
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x18181b);
  
      const aspect = width / height;
      this.camera = new THREE.OrthographicCamera(
        (-this.viewSize * aspect) / 2,
        (this.viewSize * aspect) / 2,
        this.viewSize / 2,
        -this.viewSize / 2,
        0.1,
        100
      );
      this.camera.position.set(0, 15, 0);
      this.camera.lookAt(0, 0, 0);
  
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setPixelRatio(window.devicePixelRatio || 1);
      this.renderer.setSize(width, height);
      this.renderer.domElement.style.display = 'block';
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.container.appendChild(this.renderer.domElement);
  
      this._createSeatsGrid();
      this._calculateSoldOutOrder();
  
      this.renderer.domElement.addEventListener('click', this._boundClickHandler);
      window.addEventListener('resize', this._boundResizeHandler);
  
      // 1프레임 즉시 렌더링 후 루프 시작
      this.renderer.render(this.scene, this.camera);
      this._animate();
    }
  
    _handleResize() {
      if (!this.renderer || !this.camera || !this.container) return;
      const width = Math.max(this.container.clientWidth, 200);
      const height = Math.max(this.container.clientHeight, 200);
      const aspect = width / height;
  
      this.camera.left = (-this.viewSize * aspect) / 2;
      this.camera.right = (this.viewSize * aspect) / 2;
      this.camera.top = this.viewSize / 2;
      this.camera.bottom = -this.viewSize / 2;
      this.camera.updateProjectionMatrix();
  
      this.renderer.setSize(width, height);
    }
  
    _createSeatsGrid() {
      const rows = 10;
      const cols = 10;
      const spacing = 1.08;
      const offset = ((rows - 1) * spacing) / 2;
      const rowNames = 'ABCDEFGHIJ';
  
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let distFromStage = 0;
          if (this.stageDir === 'N') distFromStage = r;
          else if (this.stageDir === 'S') distFromStage = 9 - r;
          else if (this.stageDir === 'W') distFromStage = c;
          else if (this.stageDir === 'E') distFromStage = 9 - c;
  
          const { tier, baseColor, score } = this._getSeatSpecByDistance(distFromStage);
          const geo = new THREE.BoxGeometry(0.84, 0.35, 0.84);
          const mat = new THREE.MeshBasicMaterial({ color: baseColor });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(c * spacing - offset, 0, r * spacing - offset);
  
          const edges = new THREE.EdgesGeometry(geo);
          const line = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: 0x09090b })
          );
          mesh.add(line);
          this.scene.add(mesh);
  
          const seatObj = {
            id: this.seatsData.length,
            name: `${rowNames[r]}열 ${c + 1}번`,
            dist: distFromStage,
            tier,
            baseColor,
            score,
            locked: false,
            mesh
          };
          mesh.userData = seatObj;
          this.seatsData.push(seatObj);
        }
      }
    }
  
    _getSeatSpecByDistance(dist) {
      if (dist <= 2) {
        return { tier: '앞쪽 구역 (VIP)', baseColor: 0xffd600, score: 1000 - dist * 70 };
      }
      if (dist <= 6) {
        return { tier: '중간 구역 (R석)', baseColor: 0x2979ff, score: 750 - (dist - 3) * 60 };
      }
      return { tier: '바깥쪽 구역 (S석)', baseColor: 0xffffff, score: 450 - (dist - 7) * 80 };
    }
  
    _calculateSoldOutOrder() {
      this.soldOutOrder = [...this.seatsData]
        .sort((a, b) => {
          if (a.dist !== b.dist) return a.dist - b.dist;
          return Math.random() - 0.5;
        })
        .map((s) => s.id);
    }
  
    lockSeatsUpTo(lockCount) {
      let wasSelectedSeatLocked = false;
      const clampedCount = Math.min(100, Math.max(0, lockCount));
  
      for (let i = 0; i < clampedCount; i++) {
        const seat = this.seatsData[this.soldOutOrder[i]];
        if (!seat.locked) {
          seat.locked = true;
          seat.mesh.material.color.setHex(0x52525b);
          if (this.selectedSeat && this.selectedSeat.id === seat.id) {
            wasSelectedSeatLocked = true;
          }
        }
      }
  
      if (wasSelectedSeatLocked) {
        this.selectedSeat = null;
        this.onSelectedSeatSoldOut();
      }
      return 100 - clampedCount;
    }
  
    _handleCanvasClick(event) {
      if (!this.renderer) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
  
      const intersects = this.raycaster.intersectObjects(this.seatsData.map((s) => s.mesh));
      if (intersects.length > 0) {
        const clickedSeat = intersects[0].object.userData;
        if (clickedSeat.locked) {
          this.onSeatSelected(null, '이미 매진(잠김)된 좌석입니다.');
          return;
        }
  
        if (this.selectedSeat && !this.selectedSeat.locked) {
          this.selectedSeat.mesh.material.color.setHex(this.selectedSeat.baseColor);
        }
  
        this.selectedSeat = clickedSeat;
        this.selectedSeat.mesh.material.color.setHex(0x00e676);
        this.onSeatSelected(this.selectedSeat, '');
      }
    }
  
    _animate() {
      this.animId = requestAnimationFrame(() => this._animate());
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    }
  
    dispose() {
      window.removeEventListener('resize', this._boundResizeHandler);
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      if (this.renderer && this.renderer.domElement) {
        this.renderer.domElement.removeEventListener('click', this._boundClickHandler);
        this.renderer.dispose();
        this.renderer.domElement.remove();
        this.renderer = null;
      }
    }
  }