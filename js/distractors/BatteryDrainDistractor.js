/**
 * 방해 요소 2: 핸드폰 배터리가 방전되어 꺼진 뒤,
 * 신호등을 1초 바라보다 파란불에 집 안 PC로 달려가는 연출
 */
class BatteryDrainDistractor extends BaseDistractor {
    constructor(wrapEl, alertEl, subtitleEl) {
      super(wrapEl, alertEl, subtitleEl);
      this.id = 'battery';
    }
  
    prepareMemorizeUI(batteryTextEl, deadOverlayEl) {
      deadOverlayEl.classList.remove('active');
      batteryTextEl.classList.remove('battery-low');
      batteryTextEl.textContent = '5G 🔋 8%';
    }
  
    onMemorizeTick(remain, duration, batteryTextEl, deadOverlayEl) {
      const ratio = remain / duration;
      if (ratio <= 0.55 && ratio > 0.25) {
        batteryTextEl.textContent = '5G 🪫 3%';
        batteryTextEl.classList.add('battery-low');
      } else if (ratio <= 0.25 && ratio > 0.08) {
        batteryTextEl.textContent = '5G 🪫 1%';
        batteryTextEl.classList.add('battery-low');
      } else if (ratio <= 0.08) {
        batteryTextEl.textContent = '5G 🪫 0%';
        deadOverlayEl.classList.add('active');
      }
    }
  
    update(elapsed, totalDuration) {
      if (elapsed < 1.2) {
        // 0.0 ~ 1.2초: 방전된 핸드폰 확인
        this.alertEl.style.display = 'block';
        this.alertEl.textContent = '🪫 핸드폰 배터리가 다 되어 꺼졌다!!';
        this.subtitleEl.textContent = '화면이 꺼졌다... 어서 신호등 바뀌길 기다리자!';
        this.currentLookTarget.lerp(new THREE.Vector3(0, 1.15, 1.7), 0.22);
        this.camera.position.set(0, 1.65, 2.5);
        this.camera.lookAt(this.currentLookTarget);
      } else if (elapsed < 2.2) {
        // 1.2 ~ 2.2초: 보행자 신호등을 바라보며 1초 대기
        this.alertEl.style.display = 'none';
        this.subtitleEl.textContent = '🚦 신호등 확인 중... (빨간불 -> 파란불 전환 1초 대기)';
        this.currentLookTarget.lerp(new THREE.Vector3(3.8, 3.1, -9.5), 0.22);
        this.camera.position.set(0, 1.65, 2.5);
        this.camera.lookAt(this.currentLookTarget);
      } else {
        // 2.2초~: 파란불 전환 후 횡단보도 -> 현관문 -> 왼쪽 방문 -> PC 책상 이동
        this.subtitleEl.textContent = '🟢 파란불 전환! 횡단보도 건너 방 안 PC로 질주!';
        this._updateCrosswalkToDesk(elapsed, 2.2, totalDuration);
      }
    }
  }