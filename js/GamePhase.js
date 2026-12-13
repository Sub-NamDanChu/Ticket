/**
 * ============================================================================
 * 파일명: js/GamePhase.js
 * 역할: 게임의 각 진행 단계(암기, 방해, 티켓팅)가 상속받아 구현해야 하는
 *       공통 생명주기(enter, update, exit)와 타이머 제어 로직을 정의한 부모 클래스입니다.
 * 적용 원칙:
 *   - OCP (개방-폐쇄 원칙): 새로운 미니게임 단계를 추가할 때 기존 매니저 코드를
 *     수정하지 않고 이 클래스를 상속받아 확장할 수 있습니다.
 *   - LSP (리스코프 치환 원칙): 모든 자식 단계 클래스는 부모인 GamePhase 타입으로
 *     일관되게 실행(enter) 및 정리(exit)될 수 있습니다.
 * ============================================================================
 */
class GamePhase {
    /**
     * 부모 클래스 생성자
     * @param {string} screenId - 활성화할 HTML 화면 요소의 ID
     * @param {number} duration - 해당 단계의 제한 시간(초)
     * @param {Function} onComplete - 단계 종료 시 호출될 콜백 함수
     */
    constructor(screenId, duration, onComplete) {
      if (new.target === GamePhase) {
        throw new Error('GamePhase는 추상 부모 클래스이므로 직접 인스턴스화할 수 없습니다.');
      }
      this.screenId = screenId;
      this.duration = duration;
      this.onComplete = onComplete;
      this.timerInterval = null;
      this.isActive = false;
    }
  
    /**
     * [공통 메서드] 단계 진입 시 화면을 전환하고 타이머 루프를 시작합니다.
     * 자식 클래스에서는 super.enter()를 호출한 뒤 고유 초기화 로직을 수행합니다.
     */
    enter() {
      this.isActive = true;
      this._switchScreen(this.screenId);
      this._startTimer();
    }
  
    /**
     * [추상 메서드] 매 프레임(50ms 간격)마다 남은 시간과 경과 시간을 전달받습니다.
     * 자식 클래스에서 반드시 오버라이딩(재정의)하여 타이머 UI나 진행 상태를 갱신해야 합니다.
     * @param {number} remain - 남은 시간(초)
     * @param {number} elapsed - 경과 시간(초)
     */
    onTick(remain, elapsed) {
      throw new Error('자식 클래스에서 onTick(remain, elapsed) 메서드를 구현해야 합니다.');
    }
  
    /**
     * [공통 메서드] 단계가 종료되거나 중단될 때 타이머와 리소스를 안전하게 해제합니다.
     * 자식 클래스에서는 super.exit()를 호출한 뒤 WebGL 캔버스 등 고유 자원을 정리합니다.
     */
    exit() {
      this.isActive = false;
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    }
  
    /**
     * [내부 헬퍼] 지정된 ID의 화면(.screen)만 활성화합니다.
     * @param {string} targetId - 활성화할 DOM 요소 ID
     */
    _switchScreen(targetId) {
      document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.classList.add('active');
      }
    }
  
    /**
     * [내부 헬퍼] 고정밀 타이머(performance.now 기반)를 가동합니다.
     */
    _startTimer() {
      const startTime = performance.now();
      this.onTick(this.duration, 0);
      this.timerInterval = setInterval(() => {
        if (!this.isActive) return;
        const elapsed = (performance.now() - startTime) / 1000;
        const remain = Math.max(0, this.duration - elapsed);
        this.onTick(remain, elapsed);
        if (remain <= 0) {
          this.exit();
          if (typeof this.onComplete === 'function') {
            this.onComplete();
          }
        }
      }, 50);
    }
  }