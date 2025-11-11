// Web Audio APIのコンテキストを作成
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const keys = document.querySelectorAll('.white-key, .black-key');

// === 音名と周波数の対応マップ ===
// A4 (ラ) = 440Hz を基準とする
const NOTES_TO_FREQUENCY = {
    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63,
    'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00,
    'A#4': 466.16, 'B4': 493.88, 'C5': 523.25
};

// === 音を鳴らすメイン関数 ===
function playTone(frequency, keyElement) {
    // 1. オシレーター（音源）を作成
    const oscillator = audioContext.createOscillator();
    oscillator.type = 'sawtooth'; // ノコギリ波 (よりピアノやシンセに近い音色)
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

    // 2. ゲインノード（音量）を作成 - ADSRエンベロープの簡略版
    const gainNode = audioContext.createGain();
    const now = audioContext.currentTime;
    
    // Attack (立ち上がり): 瞬時に最大音量へ
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.5, now + 0.02); // 0.02秒で音量0.5へ

    // Release (減衰): クリックを離した後の音の伸び
    function stopTone() {
        const releaseTime = 0.5; // 音が消えるまでの時間 (秒)
        // 現在の音量から徐々に音量を0にする
        gainNode.gain.cancelScheduledValues(audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.0001, audioContext.currentTime + releaseTime);
        
        // 音が完全に消えたらオシレーターを停止
        setTimeout(() => {
            oscillator.stop();
        }, releaseTime * 1000 + 50);

        // 視覚的なアクティブ状態を解除
        keyElement.classList.remove('active');
    }

    // 3. ノードを接続
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // 4. 再生開始
    oscillator.start(now);
    
    // 視覚的なアクティブ状態を追加
    keyElement.classList.add('active');

    // 今回はシンプルなクリックアプリなので、一定時間後に音を停止します
    setTimeout(stopTone, 300); // 0.3秒後に音を停止する関数を呼び出す
}

// === イベントリスナーの設定 ===
keys.forEach(key => {
    key.addEventListener('click', () => {
        // ユーザー操作でAudioContextを有効化
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        
        // data-note属性から音名を取得
        const noteName = key.getAttribute('data-note');
        const frequency = NOTES_TO_FREQUENCY[noteName];

        if (frequency) {
            playTone(frequency, key);
        }
    });
});