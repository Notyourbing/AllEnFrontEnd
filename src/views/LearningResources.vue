<template>
    <div class="learning-resources">
        <div class="resources-container">
            <!-- 顶部标题 -->
            <div class="page-header">
                <h1>学习资源</h1>
                <p>按听说读写、学习层次、资料类型分类筛选学习资源</p>
            </div>

            <!-- 筛选区域 -->
            <el-card class="filter-card" shadow="hover">
                <div class="filter-section" style="display: flex; justify-content: space-between; align-items: center;">
                    <el-select v-model="filters.speakingListening" placeholder="选择听说" clearable>
                        <el-option label="听力" value="listening"></el-option>
                        <el-option label="口语" value="speaking"></el-option>
                        <el-option label="阅读" value="reading"></el-option>
                        <el-option label="写作" value="writing"></el-option>
                    </el-select>

                    <el-select v-model="filters.examLevel" placeholder="选择考试层次" clearable>
                        <el-option label="四级" value="CET-4"></el-option>
                        <el-option label="六级" value="CET-6"></el-option>
                        <el-option label="托福" value="TOEFL"></el-option>
                    </el-select>

                    <el-select v-model="filters.resourceType" placeholder="选择资料类型" clearable>
                        <el-option label="文档" value="document"></el-option>
                        <el-option label="视频" value="video"></el-option>
                    </el-select>
                </div>
            </el-card>

            <!-- 资源列表 -->
            <div class="resource-list">
                <el-row v-if="filteredResources.length > 0" :gutter="20" class="resource-grid">
                    <el-col v-for="resource in filteredResources"
                            :key="resource.id"
                            :xs="24"
                            :sm="12"
                            :md="8"
                            :lg="6"
                            class="resource-column">
                        <el-card class="resource-item" shadow="hover" @click="viewDetails(resource)">
                            <!-- 封面图片区域 -->
                            <div class="resource-cover">
                                <img :src="resource.previewImage || defaultCoverImage"
                                     alt="预览图"
                                     @error="e => { e.currentTarget.src = defaultCoverImage }" />
                                <div class="resource-level">{{ resource.level || '未知' }}</div>
                            </div>

                            <!-- 资源信息区域 -->
                            <div class="resource-info">
                                <!-- 标题区域 -->
                                <div class="resource-title-wrapper" :title="resource.title">
                                    <span class="resource-title">{{ resource.title || '无标题' }}</span>
                                </div>

                                <!-- 标签和价格区域 -->
                                <div class="resource-tags-price">
                                    <div class="resource-tags">
                                        <el-tag size="small" type="success">
                                            {{
                        resource.type === 'listening' ? '听力' :
                        resource.type === 'speaking' ? '口语' :
                        resource.type === 'reading' ? '阅读' : '其他'
                                            }}
                                        </el-tag>
                                        <el-tag size="small" type="info">
                                            {{ resource.resourceType === 'document' ? '文档' : '视频' }}
                                        </el-tag>
                                    </div>
                                    <div class="resource-price">
                                        <span class="price-value">¥{{ resource.price || 0 }}</span>
                                    </div>
                                </div>

                                <!-- 内容预览 -->
                                <p class="resource-preview">{{ resource.description || '暂无描述' }}</p>

                                <!-- 底部按钮区域 -->
                                <div class="resource-actions">
                                    <el-button type="text" @click.stop="viewDetails(resource)" size="small">查看详情</el-button>
                                    <el-button type="primary" @click.stop="handlePurchase(resource)" size="small">购买</el-button>
                                </div>
                            </div>
                        </el-card>
                    </el-col>
                </el-row>

                <el-empty v-else description="暂无学习资源" />
            </div>

            <!-- 查看详情的弹出框 -->
            <el-dialog :visible.sync="showDetailsDialog" width="60%">
                <template #title>
                    {{ detailsResource.title }}
                </template>
                <div>
                    <p>{{ detailsResource.description }}</p>
                    <p><strong>资源类型：</strong>{{ detailsResource.resourceType === 'document' ? '文档' : '视频' }}</p>
                    <p><strong>考试层次：</strong>{{ detailsResource.level }}</p>
                    <p><strong>价格：</strong>¥{{ detailsResource.price || 0 }}</p>
                </div>
                <div slot="footer" class="dialog-footer">
                    <el-button @click="showDetailsDialog = false">关闭</el-button>
                    <el-button type="primary" @click="handlePurchase(detailsResource)">购买</el-button>
                </div>
            </el-dialog>
        </div>
    </div>
</template>

<script lang="ts">
    import { defineComponent, ref, reactive, computed } from 'vue';
    import { ElMessage, ElMessageBox } from 'element-plus';

    export default defineComponent({
        name: 'LearningResources',
        setup() {
            // 默认封面图片
            const defaultCoverImage = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlq4b9QpuZJYMIq_Z8gksyR-NtNf19aF9isw&s";

            // 筛选条件
            const filters = reactive({
                speakingListening: '',
                examLevel: '',
                resourceType: ''
            });

            // 学习资源数据
            const resources = ref([
                {
                    id: 1,
                    title: 'CET-4 听力练习',
                    description: '提高听力水平，适合CET-4考试',
                    type: 'listening',
                    level: 'CET-4',
                    resourceType: 'document',
                    previewImage: 'https://via.placeholder.com/300x150?text=CET-4听力',
                    price: 29.9
                },
                {
                    id: 2,
                    title: 'CET-6 口语训练',
                    description: '通过模拟对话提升口语能力',
                    type: 'speaking',
                    level: 'CET-6',
                    resourceType: 'video',
                    previewImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQY8CyasLEspHw7f8UgO5U6ObnSCLFXP60-sw&s',
                    price: 39.9
                },
                {
                    id: 3,
                    title: '托福阅读技巧',
                    description: '全面提升托福阅读能力',
                    type: 'reading',
                    level: 'TOEFL',
                    resourceType: 'document',
                    previewImage: 'https://via.placeholder.com/300x150?text=托福阅读',
                    price: 49.9
                },
                {
                    id: 4,
                    title: '托福听力练习',
                    description: '加强托福听力的实战训练',
                    type: 'listening',
                    level: 'TOEFL',
                    resourceType: 'video',
                    previewImage: 'https://via.placeholder.com/300x150?text=托福听力',
                    price: 59.9
                },
            ]);

            // 当前显示详情的资源
            const detailsResource = ref<any>(null);
            const showDetailsDialog = ref(false);

            // 筛选后的资源
            const filteredResources = computed(() => {
                return resources.value.filter((resource) => {
                    const matchesSpeakingListening = filters.speakingListening
                        ? resource.type === filters.speakingListening
                        : true;
                    const matchesExamLevel = filters.examLevel
                        ? resource.level === filters.examLevel
                        : true;
                    const matchesResourceType = filters.resourceType
                        ? resource.resourceType === filters.resourceType
                        : true;

                    return matchesSpeakingListening && matchesExamLevel && matchesResourceType;
                });
            });

            // 查看详情的处理
            const viewDetails = (resource: any) => {
                detailsResource.value = resource;
                showDetailsDialog.value = true;
            };

            // 处理购买逻辑
            const handlePurchase = (resource: any) => {
                ElMessageBox.confirm(
                    `确定要购买《${resource.title}》吗？<br><strong>价格: ¥${resource.price}</strong>`,
                    '确认购买',
                    {
                        confirmButtonText: '确认购买',
                        cancelButtonText: '取消',
                        type: 'warning',
                        dangerouslyUseHTMLString: true,
                        center: true,
                        customClass: 'purchase-confirm-messagebox'
                    }
                )
                    .then(() => {
                        // 模拟购买请求
                        return new Promise((resolve) => {
                            setTimeout(() => {
                                ElMessage.success(`成功购买: ${resource.title}`);
                                resolve(true);
                            }, 1000);
                        });
                    })
                    .catch(() => {
                        ElMessage.info('已取消购买');
                    });
            };

            return {
                filters,
                filteredResources,
                showDetailsDialog,
                detailsResource,
                viewDetails,
                handlePurchase,
                defaultCoverImage
            };
        }
    });
</script>

<style scoped>
    .learning-resources {
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
        width: 100%;
    }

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

    .filter-card {
        margin-bottom: 20px;
        border-radius: 8px;
    }

    .filter-section {
        display: flex;
        gap: 15px;
        align-items: center;
        flex-wrap: wrap;
        width: 100%;
    }

        .filter-section .el-select {
            width: 180px;
        }

    .resource-list {
        margin-bottom: 30px;
    }

    .resource-grid {
        margin-top: 20px;
    }

    .resource-column {
        margin-bottom: 20px;
    }

    .resource-item {
        height: 100%;
        cursor: pointer;
        transition: all 0.3s;
        display: flex;
        flex-direction: column;
        margin-bottom: 20px;
        overflow: hidden;
        border-radius: 8px;
    }

        .resource-item:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
        }

    .resource-cover {
        position: relative;
        height: 150px;
        overflow: hidden;
        border-radius: 4px;
        margin-bottom: 10px;
    }

        .resource-cover img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            background-color: #f5f5f5;
        }

    .resource-level {
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(255, 102, 179, 0.85);
        color: #fff;
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 12px;
    }

    .resource-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 0 10px;
    }

    .resource-title-wrapper {
        height: 24px;
        overflow: hidden;
        position: relative;
        margin-bottom: 8px;
    }

    .resource-title {
        display: inline-block;
        white-space: nowrap;
        font-size: 16px;
        color: #333;
        line-height: 24px;
        font-weight: 500;
    }

    .resource-title-wrapper:hover .resource-title {
        animation: marquee 8s linear infinite;
    }

    @keyframes marquee {
        0% {
            transform: translateX(0);
        }

        100% {
            transform: translateX(-100%);
        }
    }

    .resource-tags-price {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 8px 0;
    }

    .resource-tags {
        display: flex;
        gap: 6px;
    }

    .resource-price {
        font-weight: bold;
        color: #ff66b3;
    }

    .price-value {
        font-size: 16px;
    }

    .resource-preview {
        color: #666;
        font-size: 14px;
        line-height: 1.4;
        margin: 8px 0 10px;
        flex: 1;
        height: 60px;
        overflow: hidden;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        line-clamp: 3;
    }

    .resource-actions {
        margin-top: auto;
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
    }

    .purchase-detail {
        margin-top: 15px;
        padding: 10px;
        background-color: #f5f7fa;
        border-radius: 4px;
    }

    @media (max-width: 768px) {
        .filter-section {
            flex-direction: column;
            align-items: flex-start;
        }

            .filter-section .el-select {
                width: 100%;
            }
    }
</style>

<style>
    .purchase-confirm-messagebox {
        min-width: 400px;
    }

        .purchase-confirm-messagebox .el-message-box__content {
            padding: 20px;
        }

        .purchase-confirm-messagebox .el-message-box__status {
            font-size: 24px !important;
        }
</style>