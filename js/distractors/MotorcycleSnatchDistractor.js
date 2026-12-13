/**
 * 방해 요소 1: 오토바이가 다가와 손에 든 핸드폰을 직접 잡고 달아난 뒤,
 * 신호등을 바라보다 1초 뒤 파란불로 바뀌면 뛰어가는 연출
 */
class MotorcycleSnatchDistractor extends BaseDistractor {
    constructor(wrapEl, alertEl, subtitleEl) {
      super(wrapEl, alertEl, subtitleEl);
      this.id = 'snatch';
      this.bikeGroup = null;
      this.rearWheel = null;
      this.frontWheel = null;
      this.snatchedPhone3D = null;
      this.heldPhone3D = null;
      this.hasGrabbed = false;
      this.domPhoneHidden = false;
    }
  
    onSceneReady() {
      this.hasGrabbed = false;
      this.domPhoneHidden = false;
  
      // 플레이어 손 위치(인도 z = 1.6)에 들고 있던 3D 핸드폰
      this.heldPhone3D = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.34, 0.04),
        new THREE.MeshBasicMaterial({ color: 0x00e676 })
      );
      this.heldPhone3D.position.set(0.35, 1.28, 1.55);
      this.heldPhone3D.rotation.x = -0.35;
      this.scene.add(this.heldPhone3D);
  
      // 다가오는 3D 오토바이 + 라이더
      this.bikeGroup = new THREE.Group();
  
      this.rearWheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.24, 16),
        new THREE.MeshStandardMaterial({ color: 0x09090b })
      );
      this.rearWheel.rotation.x = Math.PI / 2;
      this.rearWheel.position.set(-0.7, 0.4, 0);
  
      this.frontWheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.24, 16),
        new THREE.MeshStandardMaterial({ color: 0x09090b })
      );
      this.frontWheel.rotation.x = Math.PI / 2;
      this.frontWheel.position.set(0.7, 0.4, 0);
  
      const bikeBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.7, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xef4444 })
      );
      bikeBody.position.set(0, 0.75, 0);
  
      const riderBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.9, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x18181b })
      );
      riderBody.position.set(-0.08, 1.45, 0);
  
      const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc })
      );
      helmet.position.set(-0.08, 2.05, 0);
  
      // 전조등 빛
      const headlightBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.2),
        new THREE.MeshBasicMaterial({ color: 0xffffaa })
      );
      headlightBulb.position.set(0.98, 1.05, 0);
  
      const headlightLight = new THREE.PointLight(0xfff3b0, 12.0, 28);
      headlightLight.position.set(1.5, 1.25, 0.6);
  
      // 라이더 손에 들려 함께 도주하는 핸드폰 (잡기 전엔 숨김)
      this.snatchedPhone3D = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.34, 0.18),
        new THREE.MeshBasicMaterial({ color: 0x00e676 })
      );
      this.snatchedPhone3D.position.set(0.28, 1.38, 0.68);
      this.snatchedPhone3D.visible = false;
  
      this.bikeGroup.add(
        this.rearWheel,
        this.frontWheel,
        bikeBody,
        riderBody,
        helmet,
        headlightBulb,
        headlightLight,
        this.snatchedPhone3D
      );
      // 왼쪽(-X)에서 다가오도록 배치
      this.bikeGroup.position.set(-18, 0, 0.2);
      this.scene.add(this.bikeGroup);
    }
  
    /**
     * 2단계 진입 시 DOM 핸드폰을 숨기고 3D 핸드폰으로 바통 터치
     */
    takeOverDomPhone(phoneEl) {
      if (!this.domPhoneHidden && phoneEl) {
        phoneEl.classList.remove('snatched');
        phoneEl.style.opacity = '0';
        this.domPhoneHidden = true;
      }
    }
  
    update(elapsed, totalDuration) {
      // 0.0 ~ 2.4초: 오토바이가 다가와 x = 0 부근에서 핸드폰을 낚아채고 우측(+X)으로 들고 도주
      if (elapsed <= 2.4) {
        const t = elapsed / 2.4;
        this.bikeGroup.position.x = -18 + t * 36;
        this.rearWheel.rotation.z -= 0.38;
        this.frontWheel.rotation.z -= 0.38;
  
        // 오토바이가 플레이어 앞(x >= -0.3)에 도달하는 순간 핸드폰을 낚아챔
        if (this.bikeGroup.position.x >= -0.3 && !this.hasGrabbed) {
          this.hasGrabbed = true;
          this.heldPhone3D.visible = false;
          this.snatchedPhone3D.visible = true;
          this.alertEl.style.display = 'block';
          this.alertEl.textContent = '🏍️ 오토바이가 핸드폰을 낚아챘다!!';
          this.subtitleEl.textContent = '도망가는 오토바이... 신호등이 아직 빨간불이다!';
        } else if (!this.hasGrabbed) {
          this.alertEl.style.display = 'none';
          this.subtitleEl.textContent = '⚠️ 왼쪽에서 오토바이가 다가온다!';
        }
  
        const focusPos = this.hasGrabbed
          ? new THREE.Vector3(Math.min(12, this.bikeGroup.position.x), 1.3, 0.4)
          : new THREE.Vector3(Math.max(-10, this.bikeGroup.position.x), 1.2, 0.4);
        this.currentLookTarget.lerp(focusPos, 0.25);
        this.camera.position.set(0, 1.65 + Math.sin(elapsed * 18) * 0.03, 2.5);
        this.camera.lookAt(this.currentLookTarget);
      } else if (elapsed < 3.4) {
        // 2.4 ~ 3.4초: 보행자 신호등을 바라보며 1초간 빨간불 대기
        this.alertEl.style.display = 'none';
        this.subtitleEl.textContent = '🚦 신호등 응시 중... (빨간불 -> 파란불 전환 1초 대기)';
        const signalTarget = new THREE.Vector3(3.8, 3.1, -9.5);
        this.currentLookTarget.lerp(signalTarget, 0.22);
        this.camera.position.set(0, 1.65 + Math.sin(elapsed * 8) * 0.02, 2.5);
        this.camera.lookAt(this.currentLookTarget);
      } else {
        // 3.4초~: 파란불로 바뀌며 횡단보도 -> 현관문 -> 왼쪽 방문 -> PC 책상 이동
        this.subtitleEl.textContent = '🟢 파란불 전환! 횡단보도 건너 방 안 PC로 질주!';
        this._updateCrosswalkToDesk(elapsed, 3.4, totalDuration);
      }
    }
  }