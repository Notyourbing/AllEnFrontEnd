<template>
    <div class="document-resource-detail">
        <div class="detail-container">
            <!-- 左侧信息区域 (1/3宽度) -->
            <div class="info-section">
                <el-card shadow="hover" class="info-card">
                    <!-- 文档封面 -->
                    <div class="document-cover">
                        <img :src="resource.previewImage || defaultCoverImage"
                             alt="预览图"
                             @error="e => { e.currentTarget.src = defaultCoverImage }" />
                    </div>
                    <!-- 资源信息 -->
                    <div class="resource-meta">
                        <h2 class="resource-title">{{ resource.title }}</h2>

                        <div class="meta-tags">
                            <el-tag type="success">{{ formatType(resource.type) }}</el-tag>
                            <el-tag type="info">视频</el-tag>
                            <el-tag type="warning">{{ resource.level }}</el-tag>
                        </div>
                        <div class="price-wrapper">
                            <span class="price">¥{{ resource.price }}</span>
                        </div>
                        <div class="description">
                            <h3>课程描述</h3>
                            <p>{{ resource.description }}</p>
                        </div>
                    </div>
                </el-card>
            </div>

            <!-- 右侧预览区域 (2/3宽度) -->
            <div class="preview-section">
                <el-card shadow="hover" class="preview-card">
                    <h3>文档预览</h3>
                    <div class="preview-content">
                        <!-- 动态绑定pdfUrl -->
                        <PdfPreview :pdfUrl="resource.url" />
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
    import PdfPreview from '@/components/PdfPreviewer.vue';

    export default defineComponent({
        name: 'ResourcesDocument',
        components: {
            PdfPreview
        },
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
                ElMessage.success(`已购买文档资源: ${resource.value.title}`);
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
    .document-resource-detail {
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

    .preview-section {
        flex: 2;
        min-width: 0;
    }

    .info-card, .preview-card {
        height: 100%;
    }

    .document-cover {
        text-align: center;
        margin-bottom: 20px;
    }

        .document-cover img {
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
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 10px;
    }

    .price-wrapper {
        text-align: center;
        margin-top: 10px;
    }

    .price {
        font-size: 18px;
        font-weight: bold;
        color: #ff66b3;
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

    .preview-card h3 {
        color: #555;
        margin-bottom: 15px;
        font-size: 18px;
    }

    .preview-content {
        background-color: #f9f9f9;
        padding: 20px;
        border-radius: 4px;
        min-height: 500px;
        height: calc(100vh - 300px);
        overflow-y: auto;
    }

    .no-preview {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100%;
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

        .preview-content {
            height: auto;
            min-height: 300px;
        }
    }

    @media (max-width: 768px) {
        .document-cover img {
            max-height: 200px;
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