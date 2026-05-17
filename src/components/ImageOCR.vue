<template>
  <div class="image-ocr">
    <div class="content-card">
      <div class="card-header">
        <span class="header-icon">📷</span>
        <span class="header-title">图片文字识别</span>
      </div>

      <div class="main-section">
        <el-upload
          class="image-uploader"
          drag
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleFileChange"
          accept="image/*"
        >
          <div class="upload-content">
            <span class="upload-icon">🖼️</span>
            <div class="upload-text">
              <span class="upload-title">拖拽图片到这里</span>
              <span class="upload-subtitle">或点击选择图片</span>
            </div>
          </div>
          <template #tip>
            <div class="upload-tip">
              支持 JPG、PNG、WEBP、BMP 等格式
            </div>
          </template>
        </el-upload>

        <div v-if="selectedFile" class="file-preview">
          <div class="preview-image-wrapper">
            <img :src="imagePreviewUrl" alt="预览" class="preview-image" />
          </div>
          <div class="file-info">
            <div class="file-name">
              <span class="file-icon">📄</span>
              {{ selectedFile.name }}
            </div>
            <div class="file-size">({{ formatFileSize(selectedFile.size) }})</div>
            <el-button link type="danger" @click="removeFile" class="remove-btn">
              移除
            </el-button>
          </div>
        </div>

        <div class="action-buttons">
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            :disabled="!selectedFile"
            @click="handleConvert"
            class="convert-btn"
          >
            <span v-if="!loading">🔍 开始识别</span>
            <span v-else>⏳ 识别中...</span>
          </el-button>
          
          <el-button
            v-if="result"
            size="large"
            @click="handleCopy"
          >
            📋 复制文字
          </el-button>
        </div>

        <el-card v-if="result" class="result-card">
          <template #header>
            <div class="result-header">
              <span class="result-icon">✓</span>
              <span class="result-title">识别结果</span>
            </div>
          </template>
          <div class="result-text">{{ result }}</div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { imageOCR } from '../services/api'

const selectedFile = ref(null)
const imagePreviewUrl = ref('')
const loading = ref(false)
const result = ref('')

const handleFileChange = (file) => {
  selectedFile.value = file.raw
  result.value = ''
  imagePreviewUrl.value = window.URL.createObjectURL(file.raw)
}

const removeFile = () => {
  selectedFile.value = null
  result.value = ''
  if (imagePreviewUrl.value) {
    window.URL.revokeObjectURL(imagePreviewUrl.value)
    imagePreviewUrl.value = ''
  }
}

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const handleConvert = async () => {
  if (!selectedFile.value) return
  
  loading.value = true
  try {
    const response = await imageOCR(selectedFile.value)
    result.value = response.data.text
    ElMessage.success('🎉 识别成功！')
  } catch (err) {
    ElMessage.error('❌ 识别失败，请稍后重试')
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleCopy = () => {
  navigator.clipboard.writeText(result.value)
  ElMessage.success('✅ 已复制到剪贴板')
}
</script>

<style scoped>
.image-ocr {
  padding: 30px;
}

.content-card {
  max-width: 900px;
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

.image-uploader {
  width: 100%;
}

.image-uploader :deep(.el-upload-dragger) {
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%);
  border: 2px dashed #c0c4cc;
  border-radius: 16px;
  padding: 50px 20px;
  transition: all 0.3s ease;
}

.image-uploader :deep(.el-upload-dragger:hover) {
  border-color: #667eea;
  background: linear-gradient(135deg, #f0f4ff 0%, #e8edff 100%);
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.upload-icon {
  font-size: 56px;
}

.upload-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.upload-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.upload-subtitle {
  font-size: 14px;
  color: #909399;
}

.upload-tip {
  color: #909399;
  font-size: 13px;
  margin-top: 8px;
}

.file-preview {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #fff5f5 0%, #fff0f6 100%);
  border-radius: 14px;
  align-items: center;
}

.preview-image-wrapper {
  width: 120px;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #e4e7ed;
  flex-shrink: 0;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #303133;
  font-size: 16px;
}

.file-icon {
  font-size: 20px;
}

.file-size {
  color: #909399;
  font-size: 14px;
}

.remove-btn {
  align-self: flex-start;
  padding: 5px 0;
}

.action-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.convert-btn {
  flex: 1;
  min-width: 200px;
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

.result-card {
  margin-top: 10px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border-radius: 14px;
}

.result-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.result-icon {
  font-size: 20px;
}

.result-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.result-text {
  font-size: 15px;
  line-height: 1.8;
  color: #4a4a68;
  white-space: pre-wrap;
}
</style>
