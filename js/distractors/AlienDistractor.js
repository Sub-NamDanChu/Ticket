/**
 * 방해물 2: 핵심 축(anchorGroup) 기반 UFO 광선 사람 납치 및 외계인 연출
 */
class AlienDistractor extends BaseDistractor {
  constructor(startTime = 2.5, endTime = 8.5) {
    super('alien', startTime, endTime);
    this.ufoDisc = null;
    this.tractorBeam = null;
    this.abductedPerson = null;
    this.alienFigure = null;
  }

  _createGreyAlienMesh() {
    const alien = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.4 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 18), skinMat);
    head.scale.set(0.95, 1.15, 1.05);
    head.position.set(0, 2.3, 0);

    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), eyeMat);
    leftEye.scale.set(1.2, 0.65, 0.5);
    leftEye.position.set(-0.28, 2.36, 0.62);
    leftEye.rotation.z = -0.25;

    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), eyeMat);
    rightEye.scale.set(1.2, 0.65, 0.5);
    rightEye.position.set(0.28, 2.36, 0.62);
    rightEye.rotation.z = 0.25;

    const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.58), skinMat);
    antL.position.set(-0.3, 3.1, 0);
    antL.rotation.z = 0.2;
    const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    tipL.position.set(-0.36, 3.4, 0);

    const antR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.58), skinMat);
    antR.position.set(0.3, 3.1, 0);
    antR.rotation.z = -0.2;
    const tipR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    tipR.position.set(0.36, 3.4, 0);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 1.1, 12), skinMat);
    torso.position.set(0, 1.25, 0);

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.95), skinMat);
    armL.position.set(-0.48, 1.35, 0);
    armL.rotation.z = 0.65;

    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.95), skinMat);
    armR.position.set(0.48, 1.35, 0);
    armR.rotation.z = -0.65;

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.82), skinMat);
    legL.position.set(-0.2, 0.4, 0);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.82), skinMat);
    legR.position.set(0.2, 0.4, 0);

    alien.add(head, leftEye, rightEye, antL, tipL, antR, tipR, torso, armL, armR, legL, legR);
    return alien;
  }

  onStreetSceneCreated(scene) {
    const axis = this.createAnchor(scene, -1.8, 0.08, -14);

    this.ufoDisc = new THREE.Group();
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 3.6, 0.8, 24),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.25 })
    );
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 })
    );
    dome.position.y = 0.58;

    const ringLights = new THREE.Mesh(
      new THREE.TorusGeometry(2.7, 0.14, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    ringLights.rotation.x = Math.PI / 2;
    ringLights.position.y = -0.25;

    this.ufoDisc.add(saucer, dome, ringLights);
    this.ufoDisc.position.set(0, 6.4, 0);

    this.tractorBeam = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 6.4, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide
      })
    );
    this.tractorBeam.position.set(0, 3.2, 0);

    this.alienFigure = this._createGreyAlienMesh();
    this.alienFigure.position.set(-2.6, 0.05, 0.6);

    this.abductedPerson = new THREE.Group();
    const personBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 1.4, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    personBody.position.y = 0.78;

    const personHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfde68a })
    );
    personHead.position.y = 1.72;

    const leftArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.9, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    leftArm.position.set(-0.58, 1.38, 0);
    leftArm.rotation.z = 2.6;

    const rightArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.9, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    rightArm.position.set(0.58, 1.38, 0);
    rightArm.rotation.z = -2.6;

    this.abductedPerson.add(personBody, personHead, leftArm, rightArm);
    this.abductedPerson.position.set(0.2, 0.1, 0);

    axis.add(this.ufoDisc, this.tractorBeam, this.alienFigure, this.abductedPerson);
  }

  updateDistractorOnAxis(localT, windowDur, speed, camera) {
    if (!this.anchorGroup) return;

    const progress = Math.min(1, localT / windowDur);
    this.anchorGroup.position.z = Math.min(-8.5, -14.0 + localT * 1.0);
    this.ufoDisc.rotation.y += 0.08;
    this.tractorBeam.material.opacity = 0.34 + Math.sin(localT * 12) * 0.1;
    this.alienFigure.position.y = 0.05 + Math.abs(Math.sin(localT * 8)) * 0.18;

    const liftY = 0.1 + progress * 5.8;
    this.abductedPerson.position.y = liftY;
    this.abductedPerson.rotation.y += 0.14;
    this.abductedPerson.rotation.z = Math.sin(localT * 14) * 0.35;
    const shrink = progress > 0.8 ? Math.max(0.05, 1 - (progress - 0.8) / 0.2) : 1;
    this.abductedPerson.scale.setScalar(shrink);
  }
}