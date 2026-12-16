/**
 * 거리 방해물 추상 베이스 클래스
 * - 장애물별 핵심 축(anchorGroup)을 제공해 startTime ~ endTime 동안 시야 내에 유지
 * - 뒤쪽(+Z) 응시는 startTime부터 정확히 1.2초 동안만 수행 후 전방(-Z) 복귀
 */
class BaseDistractor {
  constructor(id, startTime = 2.5, endTime = 8.5) {
    if (new.target === BaseDistractor) {
      throw new Error('BaseDistractor는 추상 클래스입니다.');
    }
    this.id = id;
    this.startTime = startTime;
    this.endTime = endTime;
    this.rearGlanceDuration = 1.2;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.animId = null;
    this.streetProps = [];
    this.anchorGroup = null;
    this.runPhase = 0;
  }

  /**
   * 장애물의 핵심 축(anchorGroup) 생성
   */
  createAnchor(scene, x = 0, y = 0, z = -16) {
    this.anchorGroup = new THREE.Group();
    this.anchorGroup.position.set(x, y, z);
    this.anchorGroup.visible = false;
    scene.add(this.anchorGroup);
    return this.anchorGroup;
  }

  /**
   * glanceStartSec부터 1.2초 동안 뒤쪽(+Z)을 바라보고, 이후 전방(-Z)으로 복귀
   */
  applyRearGlanceLookAt(camera, elapsed, glanceStartSec) {
    const forwardTarget = new THREE.Vector3(-0.25, 1.75, -26);
    const rearTarget = new THREE.Vector3(0.0, 1.75, 26);

    if (
      glanceStartSec !== null &&
      elapsed >= glanceStartSec &&
      elapsed <= glanceStartSec + this.rearGlanceDuration
    ) {
      camera.lookAt(rearTarget);
    } else {
      camera.lookAt(forwardTarget);
    }
  }

  initStreetScene(wrapEl, getElapsedFn) {
    this.dispose();
    if (!wrapEl) return;

    const width = wrapEl.clientWidth || window.innerWidth;
    const height = wrapEl.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x93c5fd);
    this.scene.fog = new THREE.Fog(0x93c5fd, 35, 140);

    this.camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 170);
    this.camera.position.set(0.2, 1.75, 4);
    this.camera.lookAt(-0.25, 1.75, -26);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    wrapEl.appendChild(this.renderer.domElement);

    const sun = new THREE.DirectionalLight(0xffffff, 1.25);
    sun.position.set(12, 24, 10);
    this.scene.add(sun, new THREE.AmbientLight(0xf1f5f9, 0.95));

    // 뒤(+Z)와 앞(-Z) 모두 채운 도로/중앙선/인도
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 240),
      new THREE.MeshStandardMaterial({ color: 0x3f3f46 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -40);
    this.scene.add(road);

    const centerLine = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 240),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    centerLine.rotation.x = -Math.PI / 2;
    centerLine.position.set(0, 0.015, -40);
    this.scene.add(centerLine);

    const sidewalkL = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 240),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1 })
    );
    sidewalkL.rotation.x = -Math.PI / 2;
    sidewalkL.position.set(-9, 0.08, -40);

    const sidewalkR = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 240),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1 })
    );
    sidewalkR.rotation.x = -Math.PI / 2;
    sidewalkR.position.set(9, 0.08, -40);
    this.scene.add(sidewalkL, sidewalkR);

    // 양옆 상가 건물 및 전봇대 (뒤를 돌아봐도 건물이 보이도록 순환)
    this.streetProps = [];
    const signColors = [0xef4444, 0x22c55e, 0x3b82f6, 0xf59e0b];
    for (let i = 0; i < 12; i++) {
      const z = 56 - i * 16;
      const bldgL = new THREE.Mesh(
        new THREE.BoxGeometry(7, 14, 13),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xa8a29e : 0x78716c })
      );
      bldgL.position.set(-12, 7, z);

      const signL = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 1.3, 6),
        new THREE.MeshBasicMaterial({ color: signColors[i % signColors.length] })
      );
      signL.position.set(-8.2, 3.8, z);

      const bldgR = new THREE.Mesh(
        new THREE.BoxGeometry(7, 15, 13),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x94a3b8 : 0x64748b })
      );
      bldgR.position.set(12, 7.5, z);

      const poleR = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.14, 7.5),
        new THREE.MeshStandardMaterial({ color: 0x52525b })
      );
      poleR.position.set(5.8, 3.75, z);

      this.scene.add(bldgL, signL, bldgR, poleR);
      this.streetProps.push(bldgL, signL, bldgR, poleR);
    }

    this.onStreetSceneCreated(this.scene);

    const loop = () => {
      this.animId = requestAnimationFrame(loop);
      const elapsed = typeof getElapsedFn === 'function' ? getElapsedFn() : 0;

      this.runPhase += 0.1;
      const speed = 0.24;

      this.camera.position.x = 0.2;
      this.camera.position.y = 1.75 + Math.abs(Math.sin(this.runPhase * 2)) * 0.08;
      this.camera.rotation.z = Math.sin(this.runPhase) * 0.018;

      this.streetProps.forEach((obj) => {
        obj.position.z += speed;
        if (obj.position.z > 64) obj.position.z -= 192;
      });

      const isActiveWindow = elapsed >= this.startTime && elapsed <= this.endTime;
      if (this.anchorGroup) {
        this.anchorGroup.visible = isActiveWindow;
      }

      if (isActiveWindow) {
        const localT = elapsed - this.startTime;
        const windowDur = Math.max(0.1, this.endTime - this.startTime);
        this.updateDistractorOnAxis(localT, windowDur, speed, this.camera);
        this.applyRearGlanceLookAt(this.camera, elapsed, this.startTime);
      } else {
        this.applyRearGlanceLookAt(this.camera, elapsed, null);
      }

      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  onStreetSceneCreated(scene) {}

  /**
   * 핵심 축(this.anchorGroup) 기준으로 사라질 때까지 화면 내에 유지되는 장애물 업데이트
   */
  updateDistractorOnAxis(localT, windowDur, speed, camera) {}

  initPcBangEnterAndSitScene(wrapEl, duration, onCaptionChange) {
    this.dispose();
    if (!wrapEl) return;

    const width = wrapEl.clientWidth || window.innerWidth;
    const height = wrapEl.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);

    this.camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 100);
    this.camera.position.set(0, 1.65, 5.2);
    this.camera.lookAt(0, 1.55, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    wrapEl.appendChild(this.renderer.domElement);

    const hallLight = new THREE.PointLight(0xc084fc, 2.4, 24);
    hallLight.position.set(0, 3.6, -2.5);
    const outsideLight = new THREE.PointLight(0x93c5fd, 1.4, 14);
    outsideLight.position.set(0, 3.0, 5.0);
    this.scene.add(hallLight, outsideLight, new THREE.AmbientLight(0x475569, 0.95));

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(7, 4.4, 0.4), wallMat);
    leftWall.position.set(-4.6, 2.2, 2.2);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(7, 4.4, 0.4), wallMat);
    rightWall.position.set(4.6, 2.2, 2.2);
    const headerWall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.4), wallMat);
    headerWall.position.set(0, 3.7, 2.2);

    const pcbangSign = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.85, 0.35),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 })
    );
    pcbangSign.position.set(0, 3.65, 2.5);
    this.scene.add(leftWall, rightWall, headerWall, pcbangSign);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.1, 0, 2.2);

    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.0, 0.1),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55
      })
    );
    doorGlass.position.set(1.1, 1.5, 0);

    const doorFrameBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.1, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
    );
    doorFrameBar.position.set(1.9, 1.35, 0.06);

    doorPivot.add(doorGlass, doorFrameBar);
    this.scene.add(doorPivot);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.01, -4.0);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.2, -4.0);

    const innerLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 14), wallMat);
    innerLeftWall.position.set(-5.8, 2.1, -4.5);
    const innerRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 14), wallMat);
    innerRightWall.position.set(5.8, 2.1, -4.5);
    const innerBackWall = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 0.3), wallMat);
    innerBackWall.position.set(0, 2.1, -11.0);
    this.scene.add(floor, ceiling, innerLeftWall, innerRightWall, innerBackWall);

    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.14, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x27272a })
    );
    desk.position.set(0, 0.9, -4.8);

    const monitorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.82, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x09090b })
    );
    monitorFrame.position.set(0, 1.52, -5.0);

    const monitorScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 0.7),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    monitorScreen.position.set(0, 1.52, -4.95);

    const chairSeat = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.12, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    );
    chairSeat.position.set(0, 0.55, -3.7);

    const chairBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.85, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    chairBack.position.set(0, 1.0, -3.36);
    this.scene.add(desk, monitorFrame, monitorScreen, chairSeat, chairBack);

    const startTime = performance.now();
    const lookTarget = new THREE.Vector3(0, 1.5, 2.2);
    let stageFlag = 0;

    const loop = () => {
      this.animId = requestAnimationFrame(loop);
      const elapsed = (performance.now() - startTime) / 1000;
      const p = Math.min(1, elapsed / duration);

      if (p < 0.42) {
        const approachT = p / 0.42;
        this.camera.position.z = 5.2 - approachT * 2.1;
        const pushRatio = Math.max(0, (approachT - 0.35) / 0.65);
        doorPivot.rotation.y = -pushRatio * (Math.PI * 0.65);
        this.camera.position.y = 1.65 + Math.sin(elapsed * 14) * 0.04;
        lookTarget.lerp(new THREE.Vector3(0.4, 1.45, 2.2), 0.2);
      } else {
        doorPivot.rotation.y = -(Math.PI * 0.65);
        const insideT = (p - 0.42) / 0.58;
        const ease = 1 - Math.pow(1 - insideT, 2);
        this.camera.position.z = 3.1 + (-3.7 - 3.1) * ease;

        const sitDrop = insideT > 0.65 ? ((insideT - 0.65) / 0.35) * 0.2 : 0;
        const walkBob = insideT < 0.65 ? Math.sin(elapsed * 16) * 0.05 : 0;
        this.camera.position.y = 1.65 - sitDrop + walkBob;

        lookTarget.lerp(new THREE.Vector3(0, 1.5, -4.95), 0.22);
      }
      this.camera.lookAt(lookTarget);

      if (typeof onCaptionChange === 'function') {
        if (p < 0.42 && stageFlag !== 1) {
          stageFlag = 1;
          onCaptionChange('🚪 PC방 출입문을 직접 밀어 열고 입장 중...');
        } else if (p >= 0.42 && p < 0.78 && stageFlag !== 2) {
          stageFlag = 2;
          onCaptionChange('🖥️ 빈 PC 자리 의자 앞으로 이동 중...');
        } else if (p >= 0.78 && stageFlag !== 3) {
          stageFlag = 3;
          onCaptionChange('💺 PC 앞에 착석 완료! 티켓팅 화면으로 전환합니다.');
        }
      }

      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  dispose() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    this.streetProps = [];
    this.anchorGroup = null;
  }
}