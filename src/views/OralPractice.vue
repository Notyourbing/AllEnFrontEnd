<template>
  <div class="chat-wrapper">
    <el-card class="chat-container">
      <el-scrollbar class="chat-window">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          class="message-item"
          :class="msg.role"
        >
          <div class="avatar-wrapper" v-if="msg.role === 'assistant'">
            <img src="/avatars/assistant.png" alt="AI" class="avatar" />
          </div>
          <div class="bubble-wrapper">
            <div class="bubble" :class="msg.role">
              {{ msg.text }}
            </div>
            <audio
              v-if="msg.audioUrl"
              :src="msg.audioUrl"
              controls
              class="audio-player"
            />
          </div>
          <div class="avatar-wrapper" v-if="msg.role === 'user'">
            <img src="/avatars/user.png" alt="User" class="avatar" />
          </div>
        </div>
      </el-scrollbar>
    </el-card>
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
        :disabled="messages.length <= 2"
      >
        结束对话
      </el-button>
    </div>
  </div>
</template>

<!-- todo: 思考中-->
<!-- todo: 优化prompt, 最后的总结 -->

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import 'element-plus/es/components/message/style/css';

const sessionId = ref('');           // ① 新增：存后端返回的 sessionId
const recording = ref(false);
const recorder = ref<MediaRecorder | null>(null);
const audioChunks = ref<Blob[]>([]);
const messages = reactive<Array<{ role: 'user' | 'assistant'; text: string; audioUrl?: string }>>([
  { role: 'user', text: "Hi I'm Bingbing." },
  { role: 'assistant', text: "Now let's start practice oral English!" }
]);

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

  // 新增：启动会话，取 sessionId
  try {
    const resp = await fetch('/api/OralPractice/start', { method: 'POST' });
    if (!resp.ok) throw new Error(`Status ${resp.status}`);
    const json = await resp.json();
    sessionId.value = json.sessionId;
  } catch (err) {
    console.error(err);
    ElMessage.error('启动会话失败，请稍后重试');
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
  // ④ 修改：带上 sessionId 查询参数
  const url = `/api/OralPractice/oralpractice?sessionId=${encodeURIComponent(sessionId.value)}`;
  try {
    const res = await fetch(url, { method: 'POST', body: form });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    messages.push({ role: 'user',      text: data.userText });
    messages.push({ role: 'assistant', text: data.replyText, audioUrl: data.audioUrl });
    await nextTick();
    const audioEls = document.querySelectorAll<HTMLAudioElement>('.audio-player');
    audioEls[audioEls.length - 1]?.play();
  } catch (err: unknown) {
    console.error(err);
    const msg = err instanceof Error ? err.message : String(err);
    ElMessage.error('通信出错：' + msg);
  }
}

function endConversation() {
  messages.splice(2);
}
</script>

<style scoped>
.chat-wrapper {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  padding-right: 16px;
}
.chat-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;              /* 占满剩余空间 */
  min-height: 0; 
  padding: 0;
  border-bottom: 0;
  border-radius: 24px;
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 0px;
  box-shadow: none;
}
.chat-window {
  flex: 1;
  min-height: 0;    /* 重要：允许内部滚动 */
  height: 1000px;        /* 填满父容器高度 */
  max-height: 60%;    /* 限制最大高度，配合 overflow 滚动 */
  padding: 16px;
  border-color:#e5e5ea;
  background: #f5f7fa;
  overflow-y: auto;
}
.message-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
}
.message-item.assistant {
  justify-content: flex-start;
}
.message-item.user {
  justify-content: flex-end;
}
.avatar-wrapper {
  width: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
}
.bubble-wrapper {
  max-width: 70%;
  display: flex;
  flex-direction: column;
}
.bubble {
  padding: 8px 12px;
  border-radius: 18px;
  line-height: 1.4;
  word-wrap: break-word;
  text-align: left;

}
.bubble.assistant {
  background: #e5e5ea;
  color: #000;
  margin-left: 8px;
}
.bubble.user {
  background: #0066ff;
  color: #fff;
  margin-right: 8px;
}
.audio-player {
  height: 38px;
  margin-top: 4px;
  margin-left: 8px;
}
.chat-input-area {
  display: flex;
  justify-content: space-around;
  padding: 16px;
  background: #fff;
  height: 20%;
  border-radius: 0 0 16px 16px;
  margin-top: 0;
}
.chat-btn {
  width: 100px; 
  height: 48px;
  margin: 0 8px;
  border-radius: 16px; 
}
.chat-btn:first-child {
  margin-left: 0;
}
.chat-btn:last-child {
  margin-right: 0;
}
.chat-btn.danger {
  background: #ff4d4f;
  border-color: #ff4d4f;
  color: #fff;
}
</style>