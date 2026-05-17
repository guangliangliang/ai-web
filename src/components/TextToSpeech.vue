<template>
  <div class="text-to-speech">
    <div class="main-content">
      <div class="left-panel">
        <div class="panel-header">
          <span class="panel-icon">📝</span>
          <span class="panel-title">输入文本</span>
        </div>
        <div class="input-wrapper">
          <el-input
            v-model="text"
            type="textarea"
            :rows="14"
            placeholder="请输入要转换为语音的文字..."
            class="text-input"
          />
        </div>
        <div class="word-counter">
          <span class="count" :class="{ 'warning': text.length > 4000, 'danger': text.length > 5000 }">
            {{ text.length }}
          </span>
          <span class="limit"> / 5000 字</span>
        </div>
      </div>

      <div class="right-panel">
        <div class="settings-section">
          <div class="section-header">
            <span class="section-icon">🎤</span>
            <span class="section-title">语音选择</span>
          </div>
          <el-select
            v-model="selectedVoice"
            placeholder="请选择语音"
            class="voice-select"
            :loading="voicesLoading"
            @change="handleVoiceChange"
          >
            <el-option
              v-for="voice in voices"
              :key="voice.ShortName"
              :label="`${voice.Name} (${voice.Gender})`"
              :value="voice.ShortName"
            />
          </el-select>
        </div>

        <div class="settings-section" v-if="selectedVoiceInfo">
          <div class="section-header">
            <span class="section-icon">ℹ️</span>
            <span class="section-title">语音详情</span>
          </div>
          <div class="voice-details">
            <div class="detail-row">
              <span class="detail-label">📍 地区</span>
              <span class="detail-value">{{ selectedVoiceInfo.LocaleName || selectedVoiceInfo.Locale }}</span>
            </div>
            <div class="detail-row" v-if="selectedVoiceInfo.VoiceTag?.ContentCategories?.length">
              <span class="detail-label">🏷️ 分类</span>
              <div class="tags">
                <span class="tag" v-for="cat in selectedVoiceInfo.VoiceTag.ContentCategories" :key="cat">
                  {{ cat }}
                </span>
              </div>
            </div>
            <div class="detail-row" v-if="selectedVoiceInfo.VoiceTag?.VoicePersonalities?.length">
              <span class="detail-label">⭐ 特点</span>
              <div class="tags">
                <span class="tag tag-success" v-for="p in selectedVoiceInfo.VoiceTag.VoicePersonalities" :key="p">
                  {{ p }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="settings-section">
          <div class="section-header">
            <span class="section-icon">🎛️</span>
            <span class="section-title">参数调节</span>
          </div>
          
          <div class="slider-item">
            <div class="slider-header">
              <span class="slider-label">📈 语速</span>
              <span class="slider-value">{{ rate >= 0 ? '+' : '' }}{{ rate }}%</span>
            </div>
            <el-slider
              v-model="rate"
              :min="-50"
              :max="100"
              :step="5"
              show-stops
              class="custom-slider"
            />
          </div>

          <div class="slider-item">
            <div class="slider-header">
              <span class="slider-label">🔊 音量</span>
              <span class="slider-value">{{ volume }}%</span>
            </div>
            <el-slider
              v-model="volume"
              :min="0"
              :max="100"
              :step="5"
              show-stops
              class="custom-slider"
            />
          </div>

          <div class="slider-item">
            <div class="slider-header">
              <span class="slider-label">🎵 音调</span>
              <span class="slider-value">{{ pitch >= 0 ? '+' : '' }}{{ pitch }}Hz</span>
            </div>
            <el-slider
              v-model="pitch"
              :min="-50"
              :max="50"
              :step="5"
              show-stops
              class="custom-slider"
            />
          </div>
        </div>

        <div class="action-section">
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            :disabled="!text.trim()"
            @click="handleConvert"
            class="convert-btn"
          >
            <span v-if="!loading">✨ 立即转换</span>
            <span v-else>⏳ 转换中...</span>
          </el-button>
          
          <div v-if="audioUrl" class="result-actions">
            <audio ref="audioRef" :src="audioUrl" controls class="audio-player" />
            <el-button
              type="success"
              size="default"
              @click="handleDownload"
              class="download-btn"
            >
              📥 下载音频
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { textToSpeech, getChineseVoices } from '../services/api'

const text = ref('')
const loading = ref(false)
const voicesLoading = ref(false)
const audioUrl = ref('')
const audioRef = ref(null)
const voices = ref([])
const selectedVoice = ref('zh-CN-XiaoxiaoNeural')
const rate = ref(0)
const volume = ref(100)
const pitch = ref(0)

const selectedVoiceInfo = computed(() => {
  return voices.value.find(v => v.ShortName === selectedVoice.value)
})

onMounted(async () => {
  voicesLoading.value = true
  try {
    const response = await getChineseVoices()
    voices.value = response.data.voices
  } catch (err) {
    console.error('Failed to load voices', err)
  } finally {
    voicesLoading.value = false
  }
})

const handleVoiceChange = () => {
}

const formatParam = (value, type) => {
  if (value === 0 && (type === 'rate' || type === 'pitch')) return 'default'
  if (value === 100 && type === 'volume') return 'default'
  
  if (type === 'rate' || type === 'volume') {
    const percent = type === 'volume' ? value - 100 : value
    return `${percent >= 0 ? '+' : ''}${percent}%`
  } else if (type === 'pitch') {
    return `${value >= 0 ? '+' : ''}${value}Hz`
  }
  return 'default'
}

const handleConvert = async () => {
  if (!text.value.trim()) return
  
  loading.value = true
  try {
    const audioBlob = await textToSpeech({
      text: text.value,
      voice: selectedVoice.value,
      lang: 'zh-CN',
      rate: formatParam(rate.value, 'rate'),
      volume: formatParam(volume.value, 'volume'),
      pitch: formatParam(pitch.value, 'pitch')
    })
    audioUrl.value = window.URL.createObjectURL(audioBlob)
    ElMessage.success('🎉 转换成功！')
  } catch (err) {
    ElMessage.error('❌ 转换失败，请稍后重试')
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleDownload = () => {
  if (audioUrl.value) {
    const a = document.createElement('a')
    a.href = audioUrl.value
    a.download = 'speech.mp3'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }
}
</script>

<style scoped>
.text-to-speech {
  padding: 30px;
}

.main-content {
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 2fr 1.2fr;
  gap: 24px;
}

.left-panel,
.right-panel {
  background: white;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.panel-header,
.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

.panel-icon,
.section-icon {
  font-size: 24px;
}

.panel-title,
.section-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  letter-spacing: 0.5px;
}

.input-wrapper {
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 12px;
}

.text-input :deep(textarea) {
  border: none;
  background: transparent;
  font-size: 15px;
  line-height: 1.8;
  resize: none;
}

.text-input :deep(textarea:focus) {
  outline: none;
  box-shadow: none;
}

.word-counter {
  text-align: right;
  font-size: 14px;
  color: #8b8b9e;
}

.word-counter .count {
  font-weight: 600;
  font-size: 16px;
}

.word-counter .count.warning {
  color: #e6a700;
}

.word-counter .count.danger {
  color: #ff4757;
}

.settings-section {
  margin-bottom: 24px;
}

.settings-section:last-child {
  margin-bottom: 0;
}

.voice-select {
  width: 100%;
}

.voice-select :deep(.el-input__wrapper) {
  border-radius: 10px;
  padding: 8px 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.voice-details {
  background: linear-gradient(135deg, #fff5f5 0%, #fff0f6 100%);
  border-radius: 12px;
  padding: 18px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  font-weight: 600;
  color: #4a4a68;
  min-width: 70px;
  font-size: 14px;
}

.detail-value {
  color: #1a1a2e;
  font-size: 14px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.tag-success {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.slider-item {
  margin-bottom: 24px;
}

.slider-item:last-child {
  margin-bottom: 0;
}

.slider-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.slider-label {
  font-weight: 600;
  color: #4a4a68;
  font-size: 14px;
}

.slider-value {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.custom-slider {
  padding: 5px 0;
}

.action-section {
  margin-top: 20px;
}

.convert-btn {
  width: 100%;
  height: 52px;
  font-size: 17px;
  font-weight: 600;
  border-radius: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.convert-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5);
}

.convert-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.result-actions {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.audio-player {
  width: 100%;
  border-radius: 10px;
}

.download-btn {
  width: 100%;
  border-radius: 12px;
  font-weight: 600;
}

@media (max-width: 1024px) {
  .main-content {
    grid-template-columns: 1fr;
  }
}
</style>
