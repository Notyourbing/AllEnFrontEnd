<template>
  <div class="chat-wrapper">
    <header class="page-header">
      <h1>口语训练</h1>
      <p>和最新的ai大模型进行口语练习，提升您的口语能力</p>
    </header>
    <el-card class="chat-container">
      <el-scrollbar class="chat-window">
        <div v-for="(msg, idx) in messages" :key="idx" class="message-item" :class="msg.role">
          <div class="bubble-wrapper">
            <div class="bubble" :class="msg.role">
              {{ msg.text }}
            </div>
            <audio v-if="msg.audioUrl" :src="msg.audioUrl" controls class="audio-player" />
          </div>
        </div>
      </el-scrollbar>
      <div class="chat-input-area">
        <el-button
          class="chat-btn"
          type="primary"
          @click="startRecording"
          :disabled="recording"
        >
          开始录音
        </el-button>
        <el-button
          class="chat-btn"
          type="warning"
          @click="stopRecording"
          :disabled="!recording"
        >
          停止录音
        </el-button>
        <el-button
          class="chat-btn danger"
          @click="endConversation"
          :disabled="!messages.length"
        >
          结束对话
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import 'element-plus/es/components/message/style/css';

const recording = ref(false);
const recorder = ref<MediaRecorder | null>(null);
const audioChunks = ref<Blob[]>([]);
const messages = reactive<Array<{ role: 'user' | 'assistant'; text: string; audioUrl?: string }>>([]);

onMounted(async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recorder.value = new MediaRecorder(stream);
    recorder.value.ondataavailable = (e: BlobEvent) => {
      if (e.data.size) audioChunks.value.push(e.data);
    };
    recorder.value.onstop = handleAudioStop;
  } catch {
    ElMessage.error('无法访问麦克风，请检查权限');
  }
});

function startRecording() {
  if (!recorder.value) return;
  audioChunks.value = [];
  recorder.value.start();
  recording.value = true;
}

function stopRecording() {
  if (!recorder.value || !recording.value) return;
  recorder.value.stop();
  recording.value = false;
}

async function handleAudioStop() {
  const chunks = audioChunks.value;
  if (!chunks.length) return;
  const blob = new Blob(chunks, { type: 'audio/webm' });
  const form = new FormData();
  form.append('audio', blob, 'voice.webm');
  try {
    const res = await fetch('/api/practice', { method: 'POST', body: form });
    if (!res.ok) throw new Error();
    const data = await res.json();
    messages.push({ role: 'user', text: data.userText });
    messages.push({ role: 'assistant', text: data.replyText, audioUrl: data.audioUrl });
  } catch {
    ElMessage.error('通信出错');
  }
}

function endConversation() {
  messages.length = 0;
}
</script>

<style scoped>


.chat-wrapper {
  display: flex;
  justify-content: center;
  flex-direction: column;
  width: 70%;
  height: 80%;
}

/* ---------- 顶部标题 ---------- */
.page-header {
  text-align: center;
  margin-bottom: 30px;
}
.page-header h1 {
  color: #ff66b3;
  font-size: 28px;
  margin-bottom: 10px;
}
.page-header p {
  color: #606266;
  font-size: 16px;
}

.chat-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  padding: 0;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}
.chat-header {
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
  text-align: center;
  font-size: 1.25rem;
  font-weight: 500;
}
.chat-window {
  flex: 1;
  padding: 16px;
  background: #f5f7fa;
  overflow-y: auto;
}
.message-item {
  display: flex;
  margin-bottom: 12px;
}
.bubble-wrapper {
  display: inline-block;
  max-width: 70%;
}
.bubble {
  display: inline-block;
  padding: 8px 12px;
  border-radius: 18px;
  line-height: 1.4;
}
.bubble.user {
  background: #0066ff;
  color: #fff;
  margin-left: auto;
  border-bottom-right-radius: 4px;
}
.bubble.assistant {
  background: #e5e5ea;
  color: #000;
  margin-right: auto;
  border-bottom-left-radius: 4px;
}
.audio-player {
  display: block;
  margin-top: 4px;
}
.chat-input-area {
  padding: 12px 16px;
  height: 60px;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: space-around;
}
.chat-btn {
  /* flex: 1; */
  margin: 10px 10px;
  height: 80%;
  width: 15%;
  min-width: 80px; /* 保证小屏也有可点击宽度 */
}
.chat-btn:first-child { margin-left: 0; }
.chat-btn:last-child { margin-right: 0; }
.chat-btn.danger {
  background: #ff4d4f;
  border-color: #ff4d4f;
  color: #fff;
}
</style>
