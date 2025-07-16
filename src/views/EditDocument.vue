<template>
    <div class="edit-container">
        <h1>编辑资料</h1>

        <el-form :model="form" label-width="100px" class="form-box">
            <!-- 可编辑字段 -->
            <el-form-item label="用户名">
                <el-input v-model="form.username" placeholder="请输入用户名" />
            </el-form-item>

            <el-form-item label="性别">
                <el-select v-model="form.gender" placeholder="请选择性别">
                    <el-option label="男" value="male" />
                    <el-option label="女" value="female" />
                    <el-option label="不愿透露" value="secret" />
                </el-select>
            </el-form-item>

            <el-form-item label="手机号">
                <el-input v-model="form.phone" placeholder="请输入手机号" />
            </el-form-item>

            <!-- 只读字段 -->
            <el-form-item label="邮箱">
                <el-input v-model="form.email" disabled class="readonly-input" />
            </el-form-item>

            <el-form-item label="用户类型">
                <el-input v-model="form.category" disabled class="readonly-input" />
            </el-form-item>

            <!-- 按钮 -->
            <el-form-item>
                <el-button type="primary" @click="onSubmit">保存修改</el-button>
                <el-button @click="onCancel">取消</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup>
    import { useRoute, useRouter } from 'vue-router'
    import { ref } from 'vue'
    import { ElMessage } from 'element-plus'

    const route = useRoute()
    const router = useRouter()

    const form = ref({
        username: route.query.username || '',
        gender: route.query.gender || '',
        phone: route.query.phone || '',
        email: route.query.email || '',
        category: route.query.category || '',
    })

    async function onSubmit() {
        const userId = '2353257'
        const updates = []

        const genderMap = {
            男: 'male',
            女: 'female',
            不愿透露: 'secret', 
        }

        if (form.value.username !== route.query.username) {
            updates.push({ type: 'UserName', content: form.value.username })
        }

       
        if (form.value.gender !== route.query.gender) {
            const genderValue = genderMap[form.value.gender] || 'unknown'
            updates.push({ type: 'Gender', content: genderValue })
        }

        if (form.value.phone !== route.query.phone) {
            updates.push({ type: 'PhoneNumber', content: form.value.phone })
        }

        try {
            for (const update of updates) {
                const res = await fetch(`/api/User/updateprofile`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        id: userId,
                        typeOfContent: update.type,
                        content: update.content
                    })
                })

                const result = await res.json()

                if (!res.ok) {
                    throw new Error(result.message || '更新失败')
                }
            }

            ElMessage.success('资料已保存')
            router.push({ name: 'UserCenter' })

        } catch (err) {
            console.error(err)
            ElMessage.error('资料保存失败')
        }
    }



    function onCancel() {
        router.push({ name: 'UserCenter' })
    }

</script>

<style scoped>
    .edit-container {
        width: 70%;
        height: 70vh;
        margin: 40px auto;
        padding: 30px;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        color: #000;
    }

    .form-box {
        margin-top: 20px;
    }

    /* 通用输入框高度样式 */
    .el-input {
        height: 48px;
    }

        .el-input :deep(.el-input__inner) {
            height: 48px;
            font-size: 16px;
            line-height: 48px;
        }

    /* 设置 el-select 外层高度 */
    .el-select {
        display: inline-block;
        width: 100%;
    }

        /* 设置内部 el-input 宽高 */
        .el-select :deep(.el-input) {
            height: 48px;
        }

        /* 设置 input 样式 */
        .el-select :deep(.el-input__wrapper) {
            height: 48px;
            font-size: 16px;
            line-height: 48px;
            padding: 0 11px;
            box-sizing: border-box;
        }

    /* 只读输入框样式 */
    .readonly-input :deep(.el-input__inner) {
        color: #999;
        background-color: #f5f5f5;
        cursor: not-allowed;
    }
</style>
