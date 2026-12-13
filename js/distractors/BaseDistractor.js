/**
 * 방해 요소 추상 클래스
 */
class BaseDistractor {
    constructor(wrapEl, alertEl, subtitleEl) {
      if (new.target === BaseDistractor) {
        throw new Error('BaseDistractor는 추상 클래스이므로 직접 생성할 수 없습니다.');
      }
      this.id = 'base';
      this.wrapEl = wrapEl;
      this.alertEl = alertEl;
      this.subtitleEl = subtitleEl;
  
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.animId = null;
  
      this.redLampMat = null;
      this.greenLampMat = null;
      this.signalGlow = null;
      this.frontDoorPivot = null;
      this.bedroomDoorPivot = null;
      this.deskX = -8.2;
      this.deskZ = -25.2;
      this.currentLookTarget = new THREE.Vector3(0, 1.5, -1.2);
    }
  
    /**
     * 1단계 진입 시 화면 UI 초기화 (배터리 잔량 등)
     */
    prepareMemorizeUI(batteryTextEl, deadOverlayEl) {
      deadOverlayEl.classList.remove('active');
      batteryTextEl.classList.remove('battery-low');
      batteryTextEl.textContent = '5G 🔋 48%';
    }
  
    /**
     * 1단계 타이머 틱별 방해 효과
     */
    onMemorizeTick(remain, duration, batteryTextEl, deadOverlayEl, phoneEl) {}
  
    /**
     * 2단계 진입 시 3D 씬 초기화
     */
    initScene() {
      this.dispose();
      const width = this.wrapEl.clientWidth || window.innerWidth;
      const height = this.wrapEl.clientHeight || window.innerHeight;
  
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x090d16);
      this.scene.fog = new THREE.Fog(0x090d16, 10, 75);
  
      this.camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 120);
      this.camera.position.set(0, 1.65, 2.5);
  
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setSize(width, height);
      this.wrapEl.appendChild(this.renderer.domElement);
  
      const ambient = new THREE.AmbientLight(0x64748b, 1.15);
      this.scene.add(ambient);
  
      this._buildCrosswalkAndTrafficLight();
      this._buildHouseAndRoom();
      this.onSceneReady();
    }
  
    onSceneReady() {}
  
    _buildCrosswalkAndTrafficLight() {
      const nearSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      nearSidewalk.rotation.x = -Math.PI / 2;
      nearSidewalk.position.set(0, 0.04, 4);
      this.scene.add(nearSidewalk);
  
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 9),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0, -4.5);
      this.scene.add(road);
  
      const centerLine = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 0.18),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      centerLine.rotation.x = -Math.PI / 2;
      centerLine.position.set(0, 0.015, -4.5);
      this.scene.add(centerLine);
  
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
      for (let x = -3.2; x <= 3.2; x += 1.28) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 7.6), stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(x, 0.02, -4.5);
        this.scene.add(stripe);
      }
  
      const farSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 7),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      farSidewalk.rotation.x = -Math.PI / 2;
      farSidewalk.position.set(0, 0.04, -12.5);
      this.scene.add(farSidewalk);
  
      // 보행자 신호등 (건너편 우측)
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
  
      this.redLampMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
      const redLamp = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), this.redLampMat);
      redLamp.position.set(3.8, 3.32, -9.3);
  
      this.greenLampMat = new THREE.MeshBasicMaterial({ color: 0x143322 });
      const greenLamp = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), this.greenLampMat);
      greenLamp.position.set(3.8, 2.88, -9.3);
  
      this.signalGlow = new THREE.PointLight(0xff1744, 2.5, 9);
      this.signalGlow.position.set(3.8, 3.1, -8.7);
      this.scene.add(pole, signalBox, redLamp, greenLamp, this.signalGlow);
    }
  
    _buildHouseAndRoom() {
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0 });
      const darkWallMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
      const floorWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
      const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
  
      // 현관 외벽 (z = -16)
      const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(6, 4.5, 0.4), darkWallMat);
      frontWallL.position.set(-4.1, 2.25, -16);
      const frontWallR = new THREE.Mesh(new THREE.BoxGeometry(6, 4.5, 0.4), darkWallMat);
      frontWallR.position.set(4.1, 2.25, -16);
      const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.4), darkWallMat);
      frontHeader.position.set(0, 3.75, -16);
      this.scene.add(frontWallL, frontWallR, frontHeader);
  
      // 현관문
      this.frontDoorPivot = new THREE.Group();
      this.frontDoorPivot.position.set(-1.1, 0, -16);
      const frontDoorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 3.0, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      frontDoorMesh.position.set(1.1, 1.5, 0);
      this.frontDoorPivot.add(frontDoorMesh);
      this.scene.add(this.frontDoorPivot);
  
      // 복도 바닥/천장/벽
      const hallFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 14), floorWoodMat);
      hallFloor.rotation.x = -Math.PI / 2;
      hallFloor.position.set(0, 0.01, -23);
      const hallCeiling = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 14), ceilingMat);
      hallCeiling.rotation.x = Math.PI / 2;
      hallCeiling.position.set(0, 3.4, -23);
      this.scene.add(hallFloor, hallCeiling);
  
      const hallRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.4, 14), wallMat);
      hallRightWall.position.set(2.2, 1.7, -23);
      const hallEndWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.4, 0.3), wallMat);
      hallEndWall.position.set(0, 1.7, -30);
      this.scene.add(hallRightWall, hallEndWall);
  
      // 복도 왼쪽 벽 (z = -24 ~ -26.2 구간 방문 개구부)
      const hallLeftWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.4, 8.0), wallMat);
      hallLeftWallFront.position.set(-2.2, 1.7, -20.0);
      const hallLeftWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.4, 3.8), wallMat);
      hallLeftWallBack.position.set(-2.2, 1.7, -28.1);
      const hallLeftDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 2.2), wallMat);
      hallLeftDoorHeader.position.set(-2.2, 3.1, -25.1);
      this.scene.add(hallLeftWallFront, hallLeftWallBack, hallLeftDoorHeader);
  
      const hallLight = new THREE.PointLight(0xfffbeb, 1.2, 16);
      hallLight.position.set(0, 3.1, -22);
      this.scene.add(hallLight);
  
      // 왼쪽 방문
      this.bedroomDoorPivot = new THREE.Group();
      this.bedroomDoorPivot.position.set(-2.2, 0, -24.0);
      const bedroomDoorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 2.8, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xb45309 })
      );
      bedroomDoorMesh.position.set(0, 1.4, -1.1);
      this.bedroomDoorPivot.add(bedroomDoorMesh);
      this.scene.add(this.bedroomDoorPivot);
  
      // 방 내부 (사방 막힘)
      const roomFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 6.5), floorWoodMat);
      roomFloor.rotation.x = -Math.PI / 2;
      roomFloor.position.set(-5.7, 0.02, -25.25);
  
      const roomCeiling = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 6.5), ceilingMat);
      roomCeiling.rotation.x = Math.PI / 2;
      roomCeiling.position.set(-5.7, 3.4, -25.25);
  
      const roomFarWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.4, 6.5), wallMat);
      roomFarWall.position.set(-9.2, 1.7, -25.25);
  
      const roomNorthWall = new THREE.Mesh(new THREE.BoxGeometry(7.0, 3.4, 0.3), wallMat);
      roomNorthWall.position.set(-5.7, 1.7, -28.5);
  
      const roomSouthWall = new THREE.Mesh(new THREE.BoxGeometry(7.0, 3.4, 0.3), wallMat);
      roomSouthWall.position.set(-5.7, 1.7, -22.0);
      this.scene.add(roomFloor, roomCeiling, roomFarWall, roomNorthWall, roomSouthWall);
  
      // 책상 & PC 모니터
      const desk = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.14, 2.8),
        new THREE.MeshStandardMaterial({ color: 0x451a03 })
      );
      desk.position.set(this.deskX, 0.85, this.deskZ);
  
      const monitorFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.95, 1.55),
        new THREE.MeshStandardMaterial({ color: 0x09090b })
      );
      monitorFrame.position.set(this.deskX - 0.1, 1.55, this.deskZ);
  
      const monitorScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 0.82),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      monitorScreen.rotation.y = Math.PI / 2;
      monitorScreen.position.set(this.deskX - 0.04, 1.55, this.deskZ);
  
      const roomLight = new THREE.PointLight(0xe0f2fe, 1.4, 12);
      roomLight.position.set(-5.8, 3.0, -25.2);
      this.scene.add(desk, monitorFrame, monitorScreen, roomLight);
    }
  
    /**
     * 신호등 초록불 전환 후 횡단보도 -> 현관문 -> 왼쪽 방문 -> PC 책상 이동 공통 처리
     */
    _updateCrosswalkToDesk(elapsed, runStartSec, totalDuration) {
      this.redLampMat.color.setHex(0x330808);
      this.greenLampMat.color.setHex(0x00e676);
      this.signalGlow.color.setHex(0x00e676);
  
      const phaseSplit = runStartSec + 2.4;
      if (elapsed < phaseSplit) {
        const runT = Math.min(1, (elapsed - runStartSec) / 2.4);
        if (runT > 0.35) {
          const doorOpenRatio = Math.min(1, (runT - 0.35) / 0.3);
          this.frontDoorPivot.rotation.y = -doorOpenRatio * (Math.PI * 0.58);
        }
  
        this.camera.position.x = 0;
        this.camera.position.z = 2.5 + (-25.1 - 2.5) * runT;
        this.camera.position.y = 1.65 + Math.sin(elapsed * 24) * 0.11;
        this.camera.rotation.z = Math.sin(elapsed * 12) * 0.035;
  
        const desiredLook = runT > 0.72
          ? new THREE.Vector3(-4.5 * ((runT - 0.72) / 0.28), 1.55, -25.3)
          : new THREE.Vector3(0, 1.55, -25.5);
        this.currentLookTarget.lerp(desiredLook, 0.22);
        this.camera.lookAt(this.currentLookTarget);
      } else {
        const roomT = Math.min(1, (elapsed - phaseSplit) / Math.max(0.5, totalDuration - phaseSplit));
        const easeT = 1 - Math.pow(1 - roomT, 2.2);
  
        this.bedroomDoorPivot.rotation.y = Math.min(1, roomT * 2.8) * (Math.PI * 0.58);
  
        this.camera.position.x = -6.7 * easeT;
        this.camera.position.z = -25.1 - 0.1 * easeT;
  
        const shake = (1 - roomT) * 0.09;
        this.camera.position.y = 1.65 - 0.15 * easeT + Math.sin(elapsed * 22) * shake;
        this.camera.rotation.z = Math.sin(elapsed * 11) * (shake * 0.3);
  
        const monitorTarget = new THREE.Vector3(this.deskX - 0.04, 1.55, this.deskZ);
        this.currentLookTarget.lerp(monitorTarget, 0.25);
        this.camera.lookAt(this.currentLookTarget);
      }
    }
  
    update(elapsed, totalDuration) {
      throw new Error('update()를 구현해야 합니다.');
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
      this.wrapEl.innerHTML = '';
    }
  }