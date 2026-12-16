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

    this.totalSeats = 100;
    this.difficulty = 'mid';
    this.seatsData = [];
    this.soldOutQueue = [];
    this.selectedSeat = null;

    this._boundClickHandler = this._handleCanvasClick.bind(this);
    this._boundResizeHandler = this._handleResize.bind(this);
  }

  init(difficulty = 'mid') {
    this.dispose();
    this.difficulty = difficulty;
    this.totalSeats = this._getSeatCountByDifficulty(difficulty);
    this.seatsData = [];
    this.soldOutQueue = [];
    this.selectedSeat = null;

    const width = Math.max(this.container.clientWidth, 400);
    const height = Math.max(this.container.clientHeight, 300);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x18181b);

    const viewSize = 16;
    const aspect = width / height;
    this.camera = new THREE.OrthographicCamera(
      (-viewSize * aspect) / 2,
      (viewSize * aspect) / 2,
      viewSize / 2,
      -viewSize / 2,
      0.1,
      100
    );
    this.camera.position.set(0, 16, 0.01);
    this.camera.lookAt(0, 0, -0.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio || 1);
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    this._createBlocksGrid();
    this._buildWeightedSoldOutQueue();

    this.renderer.domElement.addEventListener('click', this._boundClickHandler);
    window.addEventListener('resize', this._boundResizeHandler);

    this.renderer.render(this.scene, this.camera);
    this._animate();
    return this.totalSeats;
  }

  _getSeatCountByDifficulty(diff) {
    if (diff === 'low') return 150;
    if (diff === 'high') return 75;
    return 100;
  }

  _createBlocksGrid() {
    const rows = 5;
    let blockCols = [6, 8, 6];
    if (this.difficulty === 'low') blockCols = [10, 10, 10];
    if (this.difficulty === 'high') blockCols = [5, 5, 5];

    const blockNames = ['A', 'B', 'C'];
    const seatW = 0.42;
    const seatD = 0.52;
    const gapX = 0.08;
    const gapZ = 0.14;
    const blockGap = 0.75;

    const totalCols = blockCols.reduce((a, b) => a + b, 0);
    const totalGridWidth = totalCols * (seatW + gapX) + blockGap * 2;
    let cursorX = -totalGridWidth / 2;

    const vipRowLimit = Math.max(1, Math.floor(rows * 0.4));

    for (let b = 0; b < 3; b++) {
      const cols = blockCols[b];
      for (let r = 0; r < rows; r++) {
        const isVip = r < vipRowLimit;
        const baseColor = isVip ? 0xffd600 : 0x3b82f6;
        const tier = isVip ? 'VIP 구역' : '일반 구역';
        const rowBonus = (rows - r) * 180;
        const vipBonus = isVip ? 350 : 0;
        const baseScore = 300 + rowBonus + vipBonus;

        for (let c = 0; c < cols; c++) {
          const x = cursorX + c * (seatW + gapX) + seatW / 2;
          const z = -3.6 + r * (seatD + gapZ);

          const geo = new THREE.BoxGeometry(seatW, 0.28, seatD);
          const mat = new THREE.MeshBasicMaterial({ color: baseColor });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(x, 0, z);

          const edges = new THREE.EdgesGeometry(geo);
          const line = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: 0x09090b })
          );
          mesh.add(line);
          this.scene.add(mesh);

          const seatObj = {
            id: this.seatsData.length,
            name: `${blockNames[b]}구역 ${r + 1}열 ${c + 1}번`,
            row: r,
            isVip,
            tier,
            baseColor,
            baseScore,
            locked: false,
            mesh
          };
          mesh.userData = seatObj;
          this.seatsData.push(seatObj);
        }
      }
      cursorX += cols * (seatW + gapX) + blockGap;
    }
  }

  _buildWeightedSoldOutQueue() {
    const pool = this.seatsData.map((seat) => {
      const frontWeight = (6 - seat.row) * 2.2;
      const vipWeight = seat.isVip ? 2.5 : 0.6;
      const priority = (frontWeight + vipWeight) * (0.4 + Math.random() * 1.2);
      return { id: seat.id, priority };
    });

    pool.sort((a, b) => b.priority - a.priority);
    this.soldOutQueue = pool.map((item) => item.id);
  }

  lockByProgress(progress) {
    const speedMult = this.difficulty === 'high' ? 1.25 : this.difficulty === 'low' ? 0.85 : 1.0;
    const adjusted = Math.min(1, progress * speedMult);
    const targetLockCount = Math.floor(adjusted * this.totalSeats);

    let selectedLocked = false;
    for (let i = 0; i < targetLockCount; i++) {
      const seat = this.seatsData[this.soldOutQueue[i]];
      if (seat && !seat.locked) {
        seat.locked = true;
        seat.mesh.material.color.setHex(0x52525b);
        if (this.selectedSeat && this.selectedSeat.id === seat.id) {
          selectedLocked = true;
        }
      }
    }

    if (selectedLocked) {
      this.selectedSeat = null;
      this.onSelectedSeatSoldOut();
    }

    return Math.max(0, this.totalSeats - targetLockCount);
  }

  _handleCanvasClick(event) {
    if (!this.renderer) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);

    const intersects = this.raycaster.intersectObjects(this.seatsData.map((s) => s.mesh));
    if (intersects.length > 0) {
      const clicked = intersects[0].object.userData;
      if (clicked.locked) {
        this.onSeatSelected(null, '이미 매진된 좌석입니다! 다른 좌석을 선택하세요.');
        return;
      }

      if (this.selectedSeat && !this.selectedSeat.locked) {
        this.selectedSeat.mesh.material.color.setHex(this.selectedSeat.baseColor);
      }

      this.selectedSeat = clicked;
      this.selectedSeat.mesh.material.color.setHex(0x00e676);
      this.onSeatSelected(this.selectedSeat, '');
    }
  }

  _handleResize() {
    if (!this.renderer || !this.camera || !this.container) return;
    const width = Math.max(this.container.clientWidth, 200);
    const height = Math.max(this.container.clientHeight, 200);
    const viewSize = 16;
    const aspect = width / height;

    this.camera.left = (-viewSize * aspect) / 2;
    this.camera.right = (viewSize * aspect) / 2;
    this.camera.top = viewSize / 2;
    this.camera.bottom = -viewSize / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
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