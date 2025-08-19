<template>
    <div class="crossword-layout">
        <!-- 顶部标题 -->
        <div class="page-header">
            <h1>填词游戏</h1>
        </div>
        <!-- 左右内容区域 -->
        <div class="main-content">
            <!-- 左侧题目列表 -->
            <div class="left-section">
                <h3>提示</h3>
                <div class="clues-container">
                    <div class="clue-item" v-for="clue in clues" :key="clue.id">
                        <strong>{{ clue.number }}.</strong> {{ clue.text }}
                    </div>
                </div>
                <el-button type="primary" class="submit-button" @click="checkAnswers">
                    提交答案
                </el-button>
            </div>

            <!-- 右侧填字棋盘 -->
            <div class="right-section">
                <h3>题目</h3>
                <div class="grid-container">
                    <div class="grid">
                        <div v-for="(row, rowIndex) in grid" :key="rowIndex" class="grid-row">
                            <div v-for="(cell, colIndex) in row"
                                 :key="colIndex"
                                 class="grid-cell"
                                 :class="{
                        'black-cell': solution[rowIndex][colIndex] === '#',
                        correct: isCorrect(rowIndex, colIndex),
                        wrong: isWrong(rowIndex, colIndex)
                     }">
                                <input v-if="solution[rowIndex][colIndex] !== '#'"
                                       v-model="grid[rowIndex][colIndex]"
                                       maxlength="1"
                                       class="grid-input" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    </div>
</template>

<script setup>
    import { ref } from "vue";
    import { ElMessage } from "element-plus";

    // 题目 (英语)
    const clues = ref([
        { id: 1, number: 1, text: "A pet that says 'meow' (Across)" }, // CAT
        { id: 2, number: 2, text: "A fruit that keeps the doctor away (Down)" }, // APPLE
        { id: 3, number: 3, text: "A loyal pet that barks (Across)" }, // DOG
        { id: 4, number: 4, text: "A loyal pet that barks (Across)" }, // DOG
        { id: 5, number: 5, text: "A loyal pet that barks (Across)" }, // DOG
    ]);

    // 正确答案 (solution = 完整答案)
    const solution = [
        ["#", "C", "A", "T", "#"],
        ["#", "#", "P", "#", "#"],
        ["D", "O", "G", "P", "L"],
        ["#", "#", "L", "#", "E"],
        ["#", "#", "E", "#", "#"],
    ];

    // 玩家看到的棋盘 (grid = 部分字母 + 空格)
    const grid = ref([
        ["#", "C", "", "", "#"],   // CAT -> 只给 C
        ["#", "#", "P", "#", "#"], // APPLE -> 给 P
        ["D", "", "", "", "L"],    // DOG + APPLE 交叉，给 D 和 L
        ["#", "#", "", "#", "E"],  // 给 E
        ["#", "#", "", "#", "#"],
    ]);

    // 结果状态
    const correctCells = ref(new Set());
    const wrongCells = ref(new Set());

    // 检查答案
    function checkAnswers() {
        correctCells.value.clear();
        wrongCells.value.clear();
        let allCorrect = true;

        for (let r = 0; r < solution.length; r++) {
            for (let c = 0; c < solution[r].length; c++) {
                if (solution[r][c] !== "#") {
                    const input = (grid.value[r][c] || "").toUpperCase();
                    if (input === solution[r][c]) {
                        correctCells.value.add(`${r}-${c}`);
                    } else {
                        wrongCells.value.add(`${r}-${c}`);
                        allCorrect = false;
                    }
                }
            }
        }

        if (allCorrect) {
            ElMessage.success("All correct! Well done!");
        } else {
            ElMessage.warning("Some answers are wrong. Try again!");
        }
    }

    // 工具方法
    function isCorrect(r, c) {
        return correctCells.value.has(`${r}-${c}`);
    }
    function isWrong(r, c) {
        return wrongCells.value.has(`${r}-${c}`);
    }
</script>

<style>
    .crossword-layout {
        width: 70%;
        margin: -90px auto 20px auto;
        display: flex;
        flex-direction: column; /* 纵向排列：标题在上，左右内容在下 */
        gap: 20px;
        padding: 60px 20px;
        background-color: #e6f7ff;
        border-radius: 20px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }

    .page-header {
        text-align: center;
        padding: 20px 0;
    }

        .page-header h1 {
            margin: 0;
            font-size: 32px;
            color: #ff66b3;
        }

    /* 左右内容区域 */
    .main-content {
        display: flex; /* 水平排列左右两栏 */
        gap: 20px;
    }

    /* 左侧题目 */
    .left-section {
        flex: 1;
        background: #fff;
        border-radius: 16px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }

    .clues-container {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 12px;
        font-size: 15px;
        color: #333;
    }

    .clue-item {
        padding: 8px 12px;
        border-radius: 8px;
        background-color: #fafafa;
        border: 1px solid #eee;
        text-align: left; 
    }


    .submit-button {
        margin-top: auto;
        align-self: center;
        padding: 8px 16px;
        font-size: 16px;
        border-radius: 10px;
    }

    .right-section {
        flex: 1;
        background: #fff;
        border-radius: 16px;
        padding: 10px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        display: flex;
        flex-direction: column; /* 纵向排列：标题在上，棋盘在下 */
    }

        .right-section h3 {
            text-align: center; /* 标题居中 */
            margin-bottom: 12px;
        }

    .grid-container {
        flex: 1; /* 占满剩余空间 */
        display: flex;
        justify-content: center; /* 水平居中 */
        align-items: center; /* 垂直居中 */
    }


    .grid {
        display: inline-flex;
        flex-direction: column;
        border: 2px solid #409EFF;
        border-radius: 8px;
        overflow: hidden;
    }

    .grid-row {
        display: flex;
    }

    .grid-cell {
        width: 40px;
        height: 40px;
        border: 1px solid #ddd;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .black-cell {
        background-color: #333;
    }

    .grid-input {
        width: 100%;
        height: 100%;
        border: none;
        text-align: center;
        font-size: 18px;
        text-transform: uppercase;
        outline: none;
    }

        .grid-input:focus {
            background-color: #e6f7ff;
        }

    .left-section h3,
    .right-section h3 {
        color: #000;
        margin-bottom: 12px;
    }

    .correct {
        background-color: #d9f7be !important;
    }

    .wrong {
        background-color: #ffd6e7 !important;
    }
</style>
