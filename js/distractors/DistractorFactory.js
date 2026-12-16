/**
 * 방해물 발생 시작/종료 시각(startTime, endTime)을 지정해
 * 10~12초 구간 내 난잡하지 않게 랜덤 방해물 1종을 생성
 */
class DistractorFactory {
  static createRandom(startTime = 3.0, endTime = 8.5) {
    const creators = [
      () => new CarCrashDistractor(startTime, endTime),
      () => new AlienDistractor(startTime, endTime),
      () => new StreetFightDistractor(startTime, endTime)
    ];
    const index = Math.floor(Math.random() * creators.length);
    return creators[index]();
  }
}