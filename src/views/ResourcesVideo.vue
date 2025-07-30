<template>
    <div class="video-resource-detail">
        <div class="detail-container">
            <!-- 左侧信息区域 (1/3宽度) -->
            <div class="info-section">
                <el-card shadow="hover" class="info-card">
                    <!-- 视频封面 -->
                    <div class="video-cover">
                        <img :src="resource.previewImage || defaultCoverImage"
                             alt="视频封面"
                             @error="e => { e.currentTarget.src = defaultCoverImage }" />
                    </div>

                    <!-- 资源信息 -->
                    <div class="resource-meta">
                        <h2 class="resource-title">{{ resource.title }}</h2>

                        <div class="meta-tags">
                            <el-tag type="success">{{ formatType(resource.type) }}</el-tag>
                            <el-tag type="info">视频</el-tag>
                            <el-tag type="warning">{{ resource.level }}</el-tag>
                            <span class="price">¥{{ resource.price }}</span>
                        </div>

                        <div class="description">
                            <h3>资源描述</h3>
                            <p>{{ resource.description }}</p>
                        </div>
                    </div>
                </el-card>
            </div>

            <!-- 右侧播放区域 (2/3宽度) -->
            <div class="play-section">
                <el-card shadow="hover" class="play-card">
                    <h3>视频播放</h3>
                    <div class="video-container">
                        <video-player :src="resource.videoUrl || 'https://example.com/default-video.mp4'"
                                      :poster="resource.previewImage || defaultCoverImage"
                                      controls
                                      class="video-player" />
                    </div>
                </el-card>
            </div>
        </div>

        <!-- 底部按钮区域 -->
        <div class="footer-actions">
            <el-button type="primary" @click="handlePurchase">购买资源</el-button>
            <el-button @click="goBack">返回</el-button>
        </div>
    </div>
</template>

<script lang="ts">
    import { defineComponent, ref } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { ElMessage } from 'element-plus';

    export default defineComponent({
        name: 'ResourcesVideo',
        setup() {
            const route = useRoute();
            const router = useRouter();

            const defaultCoverImage = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlq4b9QpuZJYMIq_Z8gksyR-NtNf19aF9isw&s";

            const resource = ref(JSON.parse(route.query.resourceData as string || '{}'));

            const formatType = (type: string) => {
                const map: Record<string, string> = {
                    'listening': '听力',
                    'speaking': '口语',
                    'reading': '阅读',
                    'writing': '写作'
                };
                return map[type] || '其他';
            };

            const goBack = () => {
                router.push('/learningresources');
            };

            const handlePurchase = () => {
                ElMessage.success(`已购买视频资源: ${resource.value.title}`);
            };

            return {
                resource,
                defaultCoverImage,
                formatType,
                goBack,
                handlePurchase
            };
        }
    });
</script>

<style scoped>
    .video-resource-detail {
        max-width: 1500px;
        min-width: 1200px;
        margin: 0 auto;
        padding: 20px;
        display: flex;
        flex-direction: column;
        min-height: 100vh;
    }

    .detail-container {
        display: flex;
        gap: 20px;
        flex: 1;
    }

    .info-section {
        flex: 1;
        min-width: 0;
    }

    .play-section {
        flex: 2;
        min-width: 0;
    }

    .info-card, .play-card {
        height: 100%;
    }

    .video-cover {
        text-align: center;
        margin-bottom: 20px;
    }

        .video-cover img {
            max-width: 100%;
            max-height: 300px;
            border-radius: 4px;
            object-fit: contain;
        }

    .resource-meta {
        padding: 0 15px;
    }

    .resource-title {
        color: #333;
        margin-bottom: 15px;
        font-size: 22px;
        word-break: break-word;
    }

    .meta-tags {
        margin-bottom: 20px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
    }

        .meta-tags .el-tag {
            margin-right: 0;
        }

    .price {
        font-size: 18px;
        font-weight: bold;
        color: #ff66b3;
        margin-left: 5px;
    }

    .description {
        margin: 25px 0;
    }

        .description h3 {
            color: #555;
            margin-bottom: 10px;
            font-size: 16px;
        }

        .description p {
            color: #666;
            line-height: 1.6;
            font-size: 14px;
        }

    .play-card h3 {
        color: #555;
        margin-bottom: 15px;
        font-size: 18px;
    }

    .video-container {
        width: 100%;
        margin-top: 10px;
    }

    .video-player {
        width: 100%;
        height: calc(100vh - 300px);
        min-height: 400px;
        background-color: #000;
        border-radius: 4px;
    }

    .footer-actions {
        margin-top: 20px;
        text-align: center;
        padding: 20px 0;
        border-top: 1px solid #eee;
    }

        .footer-actions .el-button {
            margin: 0 10px;
        }

    @media (max-width: 992px) {
        .detail-container {
            flex-direction: column;
        }

        .video-player {
            height: 400px;
        }
    }

    @media (max-width: 768px) {
        .video-cover img {
            max-height: 200px;
        }

        .video-player {
            height: 300px;
            min-height: 300px;
        }

        .footer-actions {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

            .footer-actions .el-button {
                margin: 5px 0;
                width: 100%;
            }
    }
</style>