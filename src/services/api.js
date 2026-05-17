import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

export const textToSpeech = async (data) => {
  const response = await api.post('/tts/synthesize', data, {
    responseType: 'blob'
  })
  return response.data
}

export const getChineseVoices = async () => {
  const response = await api.get('/tts/voices/zh')
  return response.data
}

export const imageOCR = async (file, language = 'chi_sim+eng') => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('language', language)
  const response = await api.post('/ocr/recognize', formData)
  return response.data
}

export default api
