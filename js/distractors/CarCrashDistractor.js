/**
 * 방해물 1: 핵심 축(anchorGroup) 기반 돌진 후 벽 충돌 및 폭발 연출
 */
class CarCrashDistractor extends BaseDistractor {
  constructor(startTime = 2.5, endTime = 8.5) {
    super('car-crash', startTime, endTime);
    this.impactSec = 1.0; // 축 활성화 후 1.0초 뒤 벽에 충돌
    this.car = null;
    this.wallBlock = null;
    this.fireCore = null;
    this.fireOuter = null;
    this.smokeSpheres = [];
    this.debrisPieces = [];
  }

  onStreetSceneCreated(scene) {
    const axis = this.createAnchor(scene, -1.2, 0.08, -14);
    this.smokeSpheres = [];
    this.debrisPieces = [];

    // 충돌할 벽/방호벽
    this.wallBlock = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 2.4, 5.0),
      new THREE.MeshStandardMaterial({ color: 0x78716c })
    );
    this.wallBlock.position.set(-4.2, 1.2, 0);

    // 달려오는 빨간 차
    this.car = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.4, 4.0),
      new THREE.MeshStandardMaterial({ color: 0xef4444 })
    );
    this.car.position.set(3.2, 0.75, 0);
    this.car.rotation.y = Math.PI / 2;

    // 폭발 화염구
    this.fireCore = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    this.fireCore.position.set(-3.1, 1.5, 0);
    this.fireCore.visible = false;

    this.fireOuter = new THREE.Mesh(
      new THREE.SphereGeometry(2.0, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.88
      })
    );
    this.fireOuter.position.set(-3.1, 1.6, 0);
    this.fireOuter.visible = false;

    axis.add(this.wallBlock, this.car, this.fireCore, this.fireOuter);

    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0x18181b,
      transparent: true,
      opacity: 0.78
    });
    for (let i = 0; i < 6; i++) {
      const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.95 + (i % 3) * 0.3, 12, 12), smokeMat);
      smoke.visible = false;
      axis.add(smoke);
      this.smokeSpheres.push(smoke);
    }

    const debrisMat = new THREE.MeshStandardMaterial({ color: 0x27272a });
    for (let i = 0; i < 10; i++) {
      const piece = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.45), debrisMat);
      piece.userData = {
        vx: 1.5 + Math.random() * 5.0,
        vy: 3.5 + Math.random() * 4.5,
        vz: (Math.random() - 0.5) * 6.0
      };
      piece.visible = false;
      axis.add(piece);
      this.debrisPieces.push(piece);
    }
  }

  updateDistractorOnAxis(localT, windowDur, speed, camera) {
    if (!this.anchorGroup) return;

    // 축(anchorGroup)이 카메라 앞 시야(-14 ~ -8)에 머물도록 전진 보정
    this.anchorGroup.position.z = Math.min(-8.5, -14.0 + localT * 1.1);

    if (localT < this.impactSec) {
      const rushT = Math.min(1, localT / this.impactSec);
      this.car.position.x = 3.2 + (-2.6 - 3.2) * rushT;
      this.car.rotation.z = 0;
      this.fireCore.visible = false;
      this.fireOuter.visible = false;
      this.smokeSpheres.forEach((s) => (s.visible = false));
      this.debrisPieces.forEach((p) => (p.visible = false));
    } else {
      const boomT = localT - this.impactSec;
      this.car.position.x = -2.6;
      this.car.rotation.z = 0.28;

      this.fireCore.visible = true;
      this.fireOuter.visible = true;
      const pulse = 1.0 + Math.sin(boomT * 18) * 0.25 + Math.min(1.1, boomT * 0.4);
      this.fireCore.scale.setScalar(pulse * 0.95);
      this.fireOuter.scale.setScalar(pulse * 1.3);
      this.fireOuter.material.color.setHex(Math.floor(boomT * 10) % 2 === 0 ? 0xf97316 : 0xef4444);

      this.smokeSpheres.forEach((s, idx) => {
        s.visible = true;
        s.position.set(-3.2 + (idx - 2.5) * 0.45, 1.8 + ((boomT * 2.2 + idx * 0.7) % 4.5), (idx % 2) * 0.4);
        s.scale.setScalar(0.8 + (s.position.y - 1.8) * 0.2);
      });

      const burstT = Math.min(2.0, boomT);
      this.debrisPieces.forEach((p) => {
        p.visible = true;
        p.position.x = -3.2 + p.userData.vx * burstT;
        p.position.y = Math.max(0.15, 1.2 + p.userData.vy * burstT - 4.9 * burstT * burstT);
        p.position.z = p.userData.vz * burstT;
        p.rotation.x += 0.2;
        p.rotation.y += 0.24;
      });

      if (boomT < 0.7) {
        camera.position.x = 0.2 + (Math.random() - 0.5) * 0.2;
      }
    }
  }
}