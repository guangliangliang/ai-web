<template>
  <div class="home">
    <div class="container">
      <h1 class="title">AI 工具集</h1>
      
      <el-tabs v-model="activeTab" class="tool-tabs">
        <el-tab-pane label="文字转语音" name="tts">
          <TextToSpeech />
        </el-tab-pane>
        <el-tab-pane label="图片识别" name="ocr">
          <ImageOCR />
        </el-tab-pane>
        <el-tab-pane label="录音" name="recorder">
          <Recorder />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TextToSpeech from '../components/TextToSpeech.vue'
import ImageOCR from '../components/ImageOCR.vue'
import Recorder from '../components/Recorder.vue'

const activeTab = ref('tts')
</script>

<style scoped>
.home {
  padding: 40px 20px;
}

.container {
  max-width: 900px;
  margin: 0 auto;
}

.title {
  text-align: center;
  color: #303133;
  margin-bottom: 40px;
  font-size: 2.5rem;
}

.tool-tabs {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
</style>
