<template>
  <div class="main-layout">
    <aside class="sidebar">
      <div class="sidebar-header">
        <span class="logo-icon">🤖</span>
        <span class="logo-title">AI 工具集</span>
      </div>
      
      <nav class="sidebar-nav">
        <div
          v-for="item in menuItems"
          :key="item.key"
          class="nav-item"
          :class="{ active: activeMenu === item.key }"
          @click="activeMenu = item.key"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </div>
      </nav>
    </aside>

    <main class="main-content">
      <div class="content-wrapper">
        <TextToSpeech v-if="activeMenu === 'tts'" />
        <ImageOCR v-else-if="activeMenu === 'ocr'" />
        <Recorder v-else-if="activeMenu === 'recorder'" />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TextToSpeech from '../components/TextToSpeech.vue'
import ImageOCR from '../components/ImageOCR.vue'
import Recorder from '../components/Recorder.vue'

const activeMenu = ref('tts')

const menuItems = [
  { key: 'tts', label: '文字转语音', icon: '🎤' },
  { key: 'ocr', label: '图片识别', icon: '📷' },
  { key: 'recorder', label: '录音', icon: '🎙️' }
]
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.sidebar {
  width: 260px;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.sidebar-header {
  padding: 30px 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.logo-icon {
  font-size: 32px;
}

.logo-title {
  color: white;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 1px;
}

.sidebar-nav {
  flex: 1;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: rgba(255, 255, 255, 0.85);
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.12);
  color: white;
}

.nav-item.active {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.nav-icon {
  font-size: 22px;
}

.nav-label {
  font-size: 15px;
}

.main-content {
  flex: 1;
  background: #f5f7fa;
  overflow-y: auto;
}

.content-wrapper {
  min-height: 100%;
}
</style>
