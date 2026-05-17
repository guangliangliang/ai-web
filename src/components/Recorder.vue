<template>
  <div class="recorder">
    <div class="content-card">
      <div class="card-header">
        <span class="header-icon">🎙️</span>
        <span class="header-title">录音工具</span>
      </div>

      <div class="main-section">
        <div class="visualizer" :class="{ recording: isRecording }">
          <div v-if="!isRecording && !audioUrl" class="visualizer-placeholder">
            <span class="placeholder-icon">🎤</span>
            <span class="placeholder-text">点击下方按钮开始录音</span>
          </div>
          <div v-if="isRecording" class="recording-indicator">
            <div class="pulse-container">
              <span class="pulse"></span>
              <span class="pulse" style="animation-delay: 0.2s"></span>
              <span class="pulse" style="animation-delay: 0.4s"></span>
            </div>
            <span class="timer">{{ formatTime(recordingTime) }}</span>
          </div>
          <div v-if="audioUrl && !isRecording" class="audio-player-container">
            <span class="player-label">录音完成</span>
            <audio :src="audioUrl" controls class="audio-player" />
          </div>
        </div>

        <div class="button-group">
          <el-button
            v-if="!isRecording"
            type="danger"
            size="large"
            @click="startRecording"
            class="record-btn"
          >
            🎤 开始录音
          </el-button>
          
          <el-button
            v-else
            type="warning"
            size="large"
            @click="stopRecording"
            class="stop-btn"
          >
            ⏹️ 停止录音
          </el-button>
          
          <el-button
            v-if="audioUrl && !isRecording"
            type="success"
            size="large"
            @click="downloadRecording"
          >
            📥 下载音频
          </el-button>
          
          <el-button
            v-if="audioUrl && !isRecording"
            size="large"
            @click="resetRecorder"
          >
            🔄 重新录音
          </el-button>
        </div>

        <div v-if="!hasPermission && permissionChecked" class="permission-hint">
          <el-alert
            title="麦克风权限被拒绝"
            type="error"
            description="请在浏览器设置中允许访问麦克风"
            :closable="false"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

const isRecording = ref(false)
const audioUrl = ref('')
const recordingTime = ref(0)
const hasPermission = ref(false)
const permissionChecked = ref(false)

let mediaRecorder = null
let audioChunks = []
let timerInterval = null
let stream = null

const requestPermission = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    hasPermission.value = true
  } catch (err) {
    hasPermission.value = false
    console.error('麦克风权限请求失败:', err)
  }
  permissionChecked.value = true
}

const startRecording = async () => {
  if (!hasPermission.value) {
    await requestPermission()
    if (!hasPermission.value) return
  }
  
  try {
    if (!stream) {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    }
    
    mediaRecorder = new MediaRecorder(stream)
    audioChunks = []
    
    mediaRecorder.ondataavailable = (e) => {
      audioChunks.push(e.data)
    }
    
    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' })
      audioUrl.value = window.URL.createObjectURL(audioBlob)
    }
    
    mediaRecorder.start()
    isRecording.value = true
    recordingTime.value = 0
    
    timerInterval = setInterval(() => {
      recordingTime.value++
    }, 1000)
    
    ElMessage.success('🎤 开始录音')
  } catch (err) {
    ElMessage.error('❌ 录音失败，请重试')
    console.error(err)
  }
}

const stopRecording = () => {
  if (mediaRecorder && isRecording.value) {
    mediaRecorder.stop()
    isRecording.value = false
    clearInterval(timerInterval)
    ElMessage.success('✅ 录音已停止')
  }
}

const downloadRecording = () => {
  if (audioUrl.value) {
    const a = document.createElement('a')
    a.href = audioUrl.value
    a.download = `recording_${Date.now()}.webm`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }
}

const resetRecorder = () => {
  if (audioUrl.value) {
    window.URL.revokeObjectURL(audioUrl.value)
  }
  audioUrl.value = ''
  recordingTime.value = 0
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
  const secs = (seconds % 60).toString().padStart(2, '0')
  return `${mins}:${secs}`
}

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
  if (mediaRecorder && isRecording.value) mediaRecorder.stop()
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
  }
})
</script>

<style scoped>
.recorder {
  padding: 30px;
}

.content-card {
  max-width: 700px;
  margin: 0 auto;
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.header-icon {
  font-size: 28px;
}

.header-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
}

.main-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.visualizer {
  height: 280px;
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.visualizer.recording {
  background: linear-gradient(135deg, #fef0f0 0%, #fde2e2 100%);
  border: 3px solid #f56c6c;
}

.visualizer-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #909399;
}

.placeholder-icon {
  font-size: 72px;
}

.placeholder-text {
  font-size: 16px;
  font-weight: 500;
}

.recording-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.pulse-container {
  display: flex;
  gap: 10px;
  align-items: center;
}

.pulse {
  width: 18px;
  height: 18px;
  background: #f56c6c;
  border-radius: 50%;
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.4);
    opacity: 0.5;
  }
}

.timer {
  font-size: 3rem;
  font-weight: bold;
  color: #303133;
  letter-spacing: 2px;
}

.audio-player-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
  max-width: 500px;
}

.player-label {
  font-size: 18px;
  font-weight: 600;
  color: #67c23a;
}

.audio-player {
  width: 100%;
}

.button-group {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.record-btn,
.stop-btn {
  min-width: 160px;
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 12px;
}

.permission-hint {
  margin-top: 10px;
}
</style>
