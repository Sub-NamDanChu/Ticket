/**
 * 등록된 방해 요소 중 하나를 랜덤으로 생성하는 팩토리
 */
class DistractorFactory {
    static createRandom(wrapEl, alertEl, subtitleEl) {
      const creators = [
        (w, a, s) => new MotorcycleSnatchDistractor(w, a, s),
        (w, a, s) => new BatteryDrainDistractor(w, a, s)
      ];
      const idx = Math.floor(Math.random() * creators.length);
      return creators[idx](wrapEl, alertEl, subtitleEl);
    }
  }