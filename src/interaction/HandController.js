import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { mediaPipeAssetLoader } from './MediaPipeAssetLoader.js';

const FIREWORKS_GESTURES = [3, 2, 1];
const FIREWORKS_POSE_HOLD_MS = 140;
const FIREWORKS_STEP_WINDOW_MS = 2200;

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export class HandController {
  constructor(options = {}) {
    this.video = options.video;
    this.previewCanvas = options.previewCanvas;
    this.previewCtx = this.previewCanvas?.getContext('2d') || null;
    this.onStateChange = options.onStateChange || (() => {});
    this.onGestureLabel = options.onGestureLabel || (() => {});
    this.onModeCommand = options.onModeCommand || (() => {});
    this.onFireworksGesture = options.onFireworksGesture || (() => {});
    this.onPinchSpark = options.onPinchSpark || (() => {});
    this.onPinchGrab = options.onPinchGrab || (() => {});
    this.onPinchRelease = options.onPinchRelease || (() => {});
    this.hasPhotos = options.hasPhotos || (() => false);
    this.onFrame = options.onFrame || (() => {});

    this.handLandmarker = null;
    this.stream = null;
    this.enabled = false;
    this.loading = false;
    this.preloadScheduled = false;
    this.resolvedWasmFiles = null;
    this.rafId = 0;
    this.lastVideoTime = -1;
    this.lastDetectTs = 0;
    this.lastFrameTs = 0;

    // 防抖与Cử chỉ状态
    this.pendingMode = null;
    this.pendingSince = 0;
    this.fireworksGesture = null;
    this.lastPinchBurstTs = 0;
    this.isPinching = false;
    this.pinchReleaseSince = 0;
    this.smoothedPalmSpan = null;
    this.hadSkeleton = false;
    this.lastLabelText = '';
    this.lastLabelDetected = null;

    this.previewVisible = true;
    this.handState = {
      detected: false,
      x: 0,
      y: 0,
      pointerX: 0.5,
      pointerY: 0.5,
      ndcX: 0,
      ndcY: 0,
      pinching: false,
      aimFrozen: false,
      zoomFactor: null,
    };

    this.mobile =
      window.matchMedia('(pointer: coarse)').matches ||
      Math.min(window.innerWidth, window.innerHeight) < 650;
    this.adaptiveInterval = this.mobile ? 70 : 40;
  }

  setPreviewVisible(visible) {
    this.previewVisible = Boolean(visible);
    if (!this.previewVisible && this.hadSkeleton && this.previewCanvas && this.previewCtx) {
      this.previewCtx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
      this.hadSkeleton = false;
    }
  }

  async toggle() {
    if (this.loading) return this.enabled;
    if (this.enabled) {
      this.stop();
      return false;
    }
    await this.start();
    return this.enabled;
  }

  async start() {
    if (this.enabled || this.loading) return;
    this.loading = true;
    this.onStateChange({ active: false, loading: true, message: 'Đang yêu cầu quyền camera…' });

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Trình duyệt hiện tại hoặc môi trường không phải HTTPS/localhost không hỗ trợ camera');
      }

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 160, max: 200 },
          height: { ideal: 120, max: 160 },
          frameRate: { ideal: 12, max: 15 },
          facingMode: 'user',
        },
        audio: false,
      });

      this.video.srcObject = this.stream;
      await this.video.play();

      if (!this.handLandmarker) {
        this.onStateChange({ active: false, loading: true, progress: 2, message: 'Tải mô hình 0%…' });
        this.handLandmarker = await this._createLandmarker((pct) => {
          this.onStateChange({
            active: false,
            loading: true,
            progress: pct,
            message: pct >= 100 ? 'Đang khởi tạo bộ nhận diện cử chỉ…' : `Tải mô hình ${pct}%…`,
          });
        });
      }

      this.enabled = true;
      this.loading = false;
      this.lastVideoTime = -1;
      this.lastFrameTs = performance.now();
      this.onStateChange({ active: true, loading: false, progress: null, message: 'Camera đã bật' });
      this._emitLabel('Đang chờ cử chỉ…', false);
      this._loop();
    } catch (err) {
      this.stop();
      this.loading = false;
      const msg = this._friendlyError(err);
      this.onStateChange({ active: false, loading: false, progress: null, error: msg });
    }
  }

  async _resolveWasmFilenames() {
    if (this.resolvedWasmFiles) return this.resolvedWasmFiles;
    try {
      const fileset = await FilesetResolver.forVisionTasks('');
      const loaderFile = (fileset?.wasmLoaderPath || '').replace(/^\/+/, '') || 'vision_wasm_internal.js';
      const wasmFile = (fileset?.wasmBinaryPath || '').replace(/^\/+/, '') || 'vision_wasm_internal.wasm';
      this.resolvedWasmFiles = { loaderFile, wasmFile };
    } catch {
      this.resolvedWasmFiles = {
        loaderFile: 'vision_wasm_internal.js',
        wasmFile: 'vision_wasm_internal.wasm',
      };
    }
    return this.resolvedWasmFiles;
  }

  schedulePreload() {
    if (this.preloadScheduled || this.handLandmarker || navigator.connection?.saveData) return;
    this.preloadScheduled = true;

    const run = async () => {
      if (this.handLandmarker) return;
      try {
        const { loaderFile, wasmFile } = await this._resolveWasmFilenames();
        await mediaPipeAssetLoader.loadBundle({ loaderFile, wasmFile });
      } catch {
        // Các lỗi tải trước âm thầm không gây ảnh hưởng đến màn hình chính hay sự tương tác của người dùng.
      }
    };

    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => {
        run();
      }, { timeout: 2500 });
    } else {
      setTimeout(run, 1200);
    }
  }

  async _createLandmarker(onProgress) {
    const { loaderFile, wasmFile } = await this._resolveWasmFilenames();
    const { loaderBytes, wasmBytes, modelBytes } = await mediaPipeAssetLoader.loadBundle({
      loaderFile,
      wasmFile,
      onProgress,
    });

    const loaderUrl = URL.createObjectURL(new Blob([loaderBytes], { type: 'text/javascript' }));
    const wasmUrl = URL.createObjectURL(new Blob([wasmBytes], { type: 'application/wasm' }));
    const vision = {
      wasmLoaderPath: loaderUrl,
      wasmBinaryPath: wasmUrl,
    };

    const makeOpts = (delegate) => ({
      baseOptions: {
        modelAssetBuffer: modelBytes.slice(),
        delegate,
      },
      runningMode: 'VIDEO',
      numHands: 1,
      minHandDetectionConfidence: 0.55,
      minHandPresenceConfidence: 0.55,
      minTrackingConfidence: 0.55,
    });

    try {
      try {
        return await HandLandmarker.createFromOptions(vision, makeOpts('GPU'));
      } catch {
        return await HandLandmarker.createFromOptions(vision, makeOpts('CPU'));
      }
    } finally {
      URL.revokeObjectURL(loaderUrl);
      URL.revokeObjectURL(wasmUrl);
    }
  }

  _friendlyError(err) {
    const name = err?.name || '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'Chưa được cấp quyền camera. Hãy cho phép truy cập trong thanh địa chỉ trình duyệt rồi thử lại.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'Không tìm thấy camera khả dụng. Bạn vẫn có thể tương tác bằng chuột/cảm ứng.';
    }
    if (name === 'NotReadableError') {
      return 'Camera đang được ứng dụng khác sử dụng. Hãy đóng ứng dụng đó rồi thử lại.';
    }
    return err?.message || 'Không thể khởi động nhận diện cử chỉ. Hãy kiểm tra mạng hoặc quyền trình duyệt.';
  }

  _emitLabel(text, detected) {
    if (text === this.lastLabelText && detected === this.lastLabelDetected) return;
    this.lastLabelText = text;
    this.lastLabelDetected = detected;
    this.onGestureLabel(text, detected);
  }

  _loop() {
    if (!this.enabled) return;
    this.rafId = requestAnimationFrame(() => this._loop());

    const now = performance.now();
    const wasDetected = this.handState.detected;
    const dt = this.lastFrameTs ? Math.min((now - this.lastFrameTs) / 1000, 0.08) : 0.016;
    this.lastFrameTs = now;

    if (
      this.video.readyState >= 2 &&
      this.handLandmarker &&
      this.video.currentTime !== this.lastVideoTime &&
      now - this.lastDetectTs >= this.adaptiveInterval
    ) {
      this.lastDetectTs = now;
      this.lastVideoTime = this.video.currentTime;
      try {
        const t0 = performance.now();
        const res = this.handLandmarker.detectForVideo(this.video, now);
        const inferMs = performance.now() - t0;
        const baseInterval = this.mobile ? 70 : 40;
        this.adaptiveInterval = Math.min(180, Math.max(baseInterval, inferMs * 2.2));

        const landmarks = res?.landmarks?.[0] || null;
        this._processLandmarks(landmarks, now);
        if (this.previewVisible) {
          this._drawSkeleton(landmarks);
        }
      } catch (e) {
        console.warn('Hand detection error:', e);
      }
    }

    if (this.handState.detected || wasDetected) {
      this.onFrame(this.handState, dt);
    }
  }

  _processLandmarks(lm, now) {
    if (!lm) {
      this.handState.detected = false;
      this.handState.pinching = false;
      this.handState.aimFrozen = false;
      this.handState.zoomFactor = null;
      this.smoothedPalmSpan = null;
      this.pendingMode = null;
      this.fireworksGesture = null;
      this.isPinching = false;
      this.pinchReleaseSince = 0;
      this._emitLabel('Chưa phát hiện bàn tay', false);
      return;
    }

    // Video hiển thị bản xem trước đã được phản chiếu; việc đảo ngược giá trị `lm[9].x` giúp trải nghiệm trở nên trực quan hơn: khi bạn di chuyển tay sang phải, giá trị `x` sẽ trở nên dương.
    const rawX = (0.5 - lm[9].x) * 2;
    const rawY = (lm[9].y - 0.5) * 2;
    const wasDetected = this.handState.detected;
    if (!wasDetected) {
      this.handState.x = rawX;
      this.handState.y = rawY;
    } else {
      this.handState.x += (rawX - this.handState.x) * 0.82;
      this.handState.y += (rawY - this.handState.y) * 0.82;
    }
    this.handState.detected = true;

    const wrist = lm[0];
    const palmSize = Math.max(0.05, Math.hypot(lm[9].x - wrist.x, lm[9].y - wrist.y));
    const tips = [8, 12, 16, 20];
    let sumDist = 0;
    let extendedFingers = 0;
    for (const [finger, tip] of tips.entries()) {
      const tipDistance = Math.hypot(lm[tip].x - wrist.x, lm[tip].y - wrist.y);
      sumDist += tipDistance;
      const joint = lm[tip - 2];
      const jointDistance = Math.hypot(joint.x - wrist.x, joint.y - wrist.y);
      if (tipDistance - jointDistance > palmSize * 0.20) extendedFingers |= 1 << finger;
    }
    const openScore = sumDist / (4 * palmSize);
    const pinchRatio = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y) / palmSize;
    const fingerCount = extendedFingers === 7 ? 3 : extendedFingers === 3 ? 2 : extendedFingers === 1 ? 1 : 0;
    const fireworksLabel = this._trackFireworksGesture(pinchRatio >= 0.36 && !this.isPinching ? fingerCount : 0, now);

    // Hãy cố định tâm ngắm khi các ngón tay của bạn tiến gần đến vị trí khép lại, nhằm tránh việc chính thao tác chụm ngón tay làm lệch vị trí đó.
    const midX = (lm[4].x + lm[8].x) * 0.5;
    const midY = (lm[4].y + lm[8].y) * 0.5;
    const rawPx = Math.max(0, Math.min(1, (1 - midX - 0.10) / 0.80));
    const rawPy = Math.max(0, Math.min(1, (midY - 0.10) / 0.80));
    if (!wasDetected || pinchRatio >= 0.44) {
      this.handState.pointerX = rawPx;
      this.handState.pointerY = rawPy;
    }
    this.handState.ndcX = this.handState.pointerX * 2 - 1;
    this.handState.ndcY = 1 - this.handState.pointerY * 2;

    // Tính toán các kích thước khung xương cố định của bàn tay — không bị ảnh hưởng bởi các trạng thái nắm tay, xòe bàn tay hay chụm ngón tay — đồng thời ước tính khoảng cách giữa bàn tay và máy quay.
    const aspect =
      this.video?.videoWidth && this.video?.videoHeight
        ? this.video.videoWidth / this.video.videoHeight
        : 4 / 3;
    const palmLen = Math.hypot((lm[9].x - wrist.x) * aspect, lm[9].y - wrist.y);
    const palmWidth = Math.hypot((lm[5].x - lm[17].x) * aspect, lm[5].y - lm[17].y);
    const rawSpan = Math.max(palmLen, palmWidth * 1.15);

    if (this.smoothedPalmSpan === null) {
      this.smoothedPalmSpan = rawSpan;
    } else if (Math.abs(rawSpan - this.smoothedPalmSpan) > 0.008) {
      this.smoothedPalmSpan += (rawSpan - this.smoothedPalmSpan) * 0.22;
    }
    this.handState.zoomFactor = Math.max(
      0,
      Math.min(1, (this.smoothedPalmSpan - 0.12) / (0.40 - 0.12))
    );

    let label = 'Di chuyển tay để xoay · Thay đổi khoảng cách để thu phóng';

    if (pinchRatio < 0.36) {
      this.pinchReleaseSince = 0;
      const started = !this.isPinching;
      this.isPinching = true;
      const ndcX = this.handState.ndcX;
      const ndcY = this.handState.ndcY;
      if (this.hasPhotos()) {
        label = 'Chụm ngón tay · Phóng to ảnh';
        if (started) this.onPinchGrab(ndcX, ndcY);
      } else {
        label = 'Chụm ngón tay · Rải ánh sao';
        if (now - this.lastPinchBurstTs > 650) {
          this.lastPinchBurstTs = now;
          this.onPinchSpark(ndcX, ndcY);
        }
      }
      this.pendingMode = null;
    } else {
      if (this.isPinching) {
        if (pinchRatio > 0.56) {
          if (!this.pinchReleaseSince) this.pinchReleaseSince = now;
          else if (now - this.pinchReleaseSince >= 180) {
            this.isPinching = false;
            this.pinchReleaseSince = 0;
            this.onPinchRelease();
          }
        } else {
          this.pinchReleaseSince = 0;
        }
      }

      if (this.isPinching) {
        this.pendingMode = null;
      } else if (fireworksLabel || fingerCount === 3) {
        label = fireworksLabel || 'Giữ ba ngón tay · Chuẩn bị pháo hoa';
        this.pendingMode = null;
      } else if (openScore > 1.72) {
        label = 'Xòe tay · Mở rộng tinh vân';
        this._debounceMode('SCATTER', now);
      } else if (openScore < 1.18) {
        label = 'Nắm tay · Thu về hình cây';
        this._debounceMode('TREE', now);
      } else {
        this.pendingMode = null;
      }
    }

    this.handState.pinching = this.isPinching;
    this.handState.aimFrozen = pinchRatio < 0.44 || this.isPinching;
    this._emitLabel(label, true);
  }

  _trackFireworksGesture(count, now) {
    const gesture = this.fireworksGesture ??= { candidate: 0, since: 0, pose: 0, step: 0, deadline: 0 };
    if (now > gesture.deadline) gesture.step = 0;
    if (count !== gesture.candidate) {
      gesture.candidate = count;
      gesture.since = now;
    } else if (count !== gesture.pose && now - gesture.since >= FIREWORKS_POSE_HOLD_MS) {
      gesture.pose = count;
      if (count === FIREWORKS_GESTURES[gesture.step]) gesture.step++;
      else gesture.step = count === FIREWORKS_GESTURES[0] ? 1 : 0;
      gesture.deadline = now + FIREWORKS_STEP_WINDOW_MS;
      if (gesture.step === FIREWORKS_GESTURES.length) {
        gesture.step = 0;
        this.onFireworksGesture();
        return '3 · 2 · 1 · Pháo hoa';
      }
    }
    return gesture.step ? `烟花Cử chỉ · 请比 ${FIREWORKS_GESTURES[gesture.step]}` : '';
  }

  _debounceMode(targetMode, now) {
    if (this.pendingMode !== targetMode) {
      this.pendingMode = targetMode;
      this.pendingSince = now;
      return;
    }
    if (now - this.pendingSince >= 220) {
      this.onModeCommand(targetMode);
      this.pendingSince = now + 900; // Ngăn chặn kích hoạt lặp lại
    }
  }

  _drawSkeleton(lm) {
    const c = this.previewCanvas;
    const ctx = this.previewCtx;
    if (!c || !ctx) return;

    if (!lm) {
      if (this.hadSkeleton) {
        ctx.clearRect(0, 0, c.width, c.height);
        this.hadSkeleton = false;
      }
      return;
    }

    ctx.clearRect(0, 0, c.width, c.height);
    // Ánh xạ phản chiếu bộ khung các điểm mấu chốt trên bàn tay (được hiển thị thông qua thuộc tính CSS `scaleX(-1)` mà không cần sao chép dữ liệu)
    ctx.strokeStyle = 'rgba(249, 221, 160, 0.88)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const [a, b] of HAND_CONNECTIONS) {
      const ax = (1 - lm[a].x) * c.width;
      const ay = lm[a].y * c.height;
      const bx = (1 - lm[b].x) * c.width;
      const by = lm[b].y * c.height;
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    ctx.stroke();

    for (let i = 0; i < lm.length; i++) {
      const x = (1 - lm[i].x) * c.width;
      const y = lm[i].y * c.height;
      ctx.fillStyle = i === 4 || i === 8 ? '#ff9ee2' : '#fff6dc';
      ctx.beginPath();
      ctx.arc(x, y, i === 4 || i === 8 ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    }
    this.hadSkeleton = true;
  }

  stop() {
    this.enabled = false;
    this.fireworksGesture = null;
    cancelAnimationFrame(this.rafId);
    this.handState.detected = false;
    this.handState.pinching = false;
    this.handState.aimFrozen = false;
    this.handState.zoomFactor = null;
    this.smoothedPalmSpan = null;
    this.isPinching = false;
    this.pinchReleaseSince = 0;
    this.hadSkeleton = false;
    this.lastLabelText = '';
    this.lastLabelDetected = null;
    this.adaptiveInterval = this.mobile ? 70 : 40;

    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
    if (this.previewCanvas && this.previewCtx) {
      this.previewCtx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
    }
    this.onFrame(this.handState, 0);
    this.onStateChange({ active: false, loading: false, message: 'Camera đã tắt' });
  }

  dispose() {
    this.stop();
    this.handLandmarker?.close?.();
    this.handLandmarker = null;
  }
}
