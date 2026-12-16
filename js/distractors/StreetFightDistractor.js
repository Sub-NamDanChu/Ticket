/**
 * 방해물 3: 핵심 축(anchorGroup) 기반 길거리 싸움 연출
 */
class StreetFightDistractor extends BaseDistractor {
    constructor(startTime = 2.5, endTime = 8.5) {
      super('street-fight', startTime, endTime);
      this.fighterA = null;
      this.fighterB = null;
    }
  
    onStreetSceneCreated(scene) {
      const axis = this.createAnchor(scene, -1.8, 0.08, -14);
  
      this.fighterA = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.75, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x2563eb })
      );
      this.fighterA.position.set(-0.95, 0.95, 0);
  
      this.fighterB = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.75, 0.7),
        new THREE.MeshStandardMaterial({ color: 0xf97316 })
      );
      this.fighterB.position.set(0.95, 0.95, 0);
  
      axis.add(this.fighterA, this.fighterB);
    }
  
    updateDistractorOnAxis(localT, windowDur, speed, camera) {
      if (!this.anchorGroup) return;
  
      this.anchorGroup.position.z = Math.min(-8.5, -14.0 + localT * 1.0);
      const swing = Math.sin(localT * 10) * 0.65;
      this.fighterA.position.x = -0.95 + swing;
      this.fighterB.position.x = 0.95 - swing;
      this.fighterA.rotation.z = swing * 0.35;
      this.fighterB.rotation.z = -swing * 0.35;
    }
  }