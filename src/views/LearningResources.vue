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

            <!-- 滚动容器 -->
            <div class="resource-list">
                <el-row :gutter="20" style="overflow-y: auto; max-height: 500px;">
                    <el-col :span="12" v-for="resource in filteredResources" :key="resource.id">
                        <el-card class="resource-card" shadow="hover">
                            <div class="resource-content">
                                <!-- 预览图 -->
                                <img :src="resource.previewImage" alt="预览图" class="resource-preview-img" />
                                <p>{{ resource.description }}</p>

                                <!-- 查看详情按钮 -->
                                <el-button type="text" @click="viewDetails(resource)" size="small">查看详情</el-button>

                                <!-- 购买按钮 -->
                                <el-button type="primary" @click="purchaseResource(resource)" size="small">购买</el-button>
                            </div>
                        </el-card>
                    </el-col>
                </el-row>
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
                </div>
                <div slot="footer" class="dialog-footer">
                    <el-button @click="showDetailsDialog = false">关闭</el-button>
                    <el-button type="primary" @click="purchaseResource(detailsResource)">购买</el-button>
                </div>
            </el-dialog>
        </div>
    </div>
</template>

<script lang="ts">
    import { defineComponent, ref, reactive, computed } from 'vue';
    import { ElMessage, ElDialog } from 'element-plus';

    export default defineComponent({
        name: 'LearningResources',
        setup() {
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
                    previewImage: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxAQEhUQERAVFRUVGBgWFRcWFxUVGBgYHRgWGBkbFxcYHSggGBomGxUXITEhJSkrLi4uFyAzODMsNygtLysBCgoKDg0OGxAQGy0lICYtLS0vLS0tLy0tLS8vLS0vLS0tLS0tLS0tLS0vLS0tLy0tLS0tLS0tLS0tLS0tLS0tLf/AABEIALcBEwMBEQACEQEDEQH/xAAbAAABBQEBAAAAAAAAAAAAAAAAAgMEBQYBB//EAEYQAAIBAgMDBgoHBwQBBQAAAAECEQADBBIhBTFBBhMiUWFxFBYyUlSBkaGx0QcVkpOiweIjM0JTcoLhNGKywvAkNUOD8f/EABoBAQACAwEAAAAAAAAAAAAAAAADBAECBQb/xAA6EQACAQIDAwkIAQQBBQAAAAAAAQIDEQQSITFBUQUTFCJSYXGBoRUykbHB0eHwIzNCovE0NVNicoL/2gAMAwEAAhEDEQA/ANca84d8S1DZDLUJEMPQlRHuVgmiR3oSxGWoSIaahujlDIUAUAUAUAUAUAUAUAUAUAUAUAUAUAUB2gCgCgChgKAKAKAKAKAKAKA1JNZOIIY0NkMuaEiQw5oSojuawSojuaEqGmoSIbahsjlDJ2gCgCgCgChgKAKAKAKAKAKAKAKAKAIoDtAFAFAFAFAFAFDAUAUAUARQGlY1k46RX4hjmOtYLdNLKhhmPXQlSQ2W7aGyQ2TQ2SEk0NxBoZOUMhQBQBQBQBQBQBQBQBQBQBQHaA5FAEUARQBFAFDAm5cVQWYgAbyTAraMXJ2SNKlWFKOabshjC423cMKdeAIgkdcHhVh4OqUFythm7XfwHlvIRIYab99YeEq2vY2XKmGcst/O2g5Vdpp2ZfjJSV09ArBkKAKAKAKA7FDBoGNZOUkV2IPSNYLcF1UMsaEqEE0NkINDZCTQyJNDIRQyEUAUAUMBQBQBQBQBQBQBQBQBQBQBQBQBQAaJN6IxKSirvYZfbO11eMo3HoniOGYDgTrqd1drD0VTj3nksbipYid925FNY2qULQsSOsknXSSfbVkoslnaguSd3S4d0A+wR6qyC62VtZmUIRmZY+zuMdo+FVq1CFTb8S7hcbVoaQ2cC4w99XGZa5Nak6UrM9NhcVDEQzR81wHKiLIUAUB0ChhiooYLa3fDiR7KFB03F6jdvCXLzMLaFiNTHVW8Kcpvqq5I6sKUU5uxZ7N5LXbobnJtRESs5t/b2D21apYKc75tCpX5Tp02snW89hAt8n8UWANlwCQCYGgnfvqJYWq3bKyy8fh0m1JEnavJW9aKi0GuggkkLEdm+pKuCnBrLqRYflSlUTc7R8yttbIvNeXDsuR23BzGmvyNQqhNzUHo+8tSxdJUnVTulwHr2wLy4gYXTMdVYyFYRM+4itnhpqpzZpHH03Q57ctq3on+JWK8639pvlU3QKvFFb2zQ4P0+4eJWK8639pvlToFXih7Zw/B+n3Kq5si6L/gvRNzdodPJzbz2VXdCSqc3vLscXTdHn/7fzYn+J+M81Ptipeg1u74lb2thuL+AeJ+M81PtinQa3d8R7Ww3F/APFDGean2xWeg1u74j2thuL+BUY3CPZdrbxmXfBkbp3+uq04OEsr2l6lVjVgpx2MYrQkL9+TDDDeErcDmA+VRpl468SPyNXHhHzXOJ33+RzFylF4jmXG2674lBVM6YUBcY7YDWsOmJZwM0dAgg9LdHXpqd3GrM8M4U1Ub8ihSx8ald0Utm/wH15H4s6xb+3/it+g1e74kb5Ww64/A74nYvqt/b/xToNXu+Jj2vhu/4FDdtlWKnepIPeDBqo1Z2OlGSkk1vE1g2CgKflViubsEDe5CeqCT8APXVvBwvO/A5fKtXJRyrfp9Si2Nsa9iLdy8gzEEqqrBMBSd3eFFdKU0nY8/CF02QETNfZMu5YiDMjoju1Bre/VuaZbysMi3+yLAahoPvj4Vm+prl6oYLFEMCCQZjTf6vZNZZqjacm3zWySxJJMzA9w3Vz8etIs7fIsutOPci3rmnfOUAUApaGGKihi5xdNRQy7PaTNn7WvWGLWyAWEHQH41LSqypu8SvWwtOtFKa0RttkYvGgN4RYdiYyZeZ03zPTHZXVozr2fORfds+55/E0sK2uZmlxvm+wo28cLS3OcLP0C1rJbGhYZwGmNBPspauoKV9dNNPMxmwrqOGWy1tK74aaDG3cbjtGw9l0RVJfPzR7ZHSPCta9SvtgrLfe33JMJRwmyrJNt6WzfZGVt+FY67nXpXEAMjKsAHQ+01z1zted1tR2ZdHwdPLLSL8yw29ir7XrC4sC0sjVD0oMBzmEkd3xqavOo5xVXRd3qVsHSoxpTlh+s+/Z3KxpsKuHsYZmF9+aeTzjElul0RGk92lXo83ClfM7Pf4nIqOtWxCWRZluWzTUrNn7Iwd+Raxd98sTDkRMxvXsNQU6NGp7s2/Mt1sXiaNnUpxV+78lFsJY2giyTFxxJMmArgSfVVShpiUu9/JnSxjvgm+5fNGlxm0Lq7QtWA5FtlkrAg9FzvieA9lXp1ZrExgnp/s5NKhTeBnUa6ye3zQ9axt07QaznPNi1mCwIno6zE8TWyqS6S4X0tsI5UYLAqpbrZrX+JF2btK820LtlrhNtc8LAgRljWJ4mtKdWbxMoN6a/Qmr4elHBRqKPWdtfiVWNwdq9tG4l1sqxMghdQqxqarzpxniXGWwuUq1SlgYypq7/LLDxYwH89vvLfyqbodDteqK3tLF9j0f3LPCYWxatcwmKIWSZz2ywneASNB86sQhCEMkZeqKdSpVqVOclT18Hb5lZ4sYD+efvLfyqDolDteqLntLF9j0f3IQ2Bh/C7Vm3czIVLtLBpynyRA4/Cah6NT56MU9NpY6dW6LKpKNney0tt3mg2hsznbvOYjLzFtDlWTvI6TNppA3QauVKWed5+6l+tnLo4nm6eSlfPJ6v5JfUZwl17uCdrTvJ5w2yWJeAxyid+4R661hKU6DcXxsSVIwp4uKqJW0vw1Wp3k41/wTnS7XbjgsgZtBwUSdw0k99MM58zmvdsY5Uuk5EssVo7L4mE2ng7tm4Uu+WekdQd+s6VyasJQlaW09Hh6sKsFKns2fAixUZMFAOYDYyYrEWecGa3az3GU7mIEKD64q3hZWzI5XKkLqMuDL7wu8l4I2BQWzuu2risV6sykKfZ18ataW2nJs77Cyxz2QCXUSwCkhZYydF0EnUk+ul76C21mS+pNn49X8GvHNBzIdCJ4lCAYkbxppW+aUXqapRkjzjHbGu4XELauoR01IPBlzRp18RViM1KN0VpQcZWNVybsBUd1QqrOcpPEDfB6prn46d8sTs8jU2nOfkW1c87oUMHaA6ooYYuKGLiYoZJeytl3MS5W3llRmOYxpIFS0aMqrtEgxGKhQipT36HoW27OKZFGFcKwPSJjdB6weMV2a8ariubdn+9zPMYSeHU266ut37dHMTaxfgwVHAxEJLaRMjNwjdPCko1eaST62mvz3fQzTlh+kOUl1NdPlv+pzA4fEnDvbvsGusHAIiIIgbgPhSnGpzbU3d6itUoc+pUlaKt+7TE4a3iMDiUt5grOUDZYYFS27UdlcuCqUKqjfbY9BUlRxeHc7XSva+mtjRcpsTbt4q0btnnQ1tlC6eUXWDrpwI9dXMVOMa0cyvo1bzRy8BTnUw81CWW0k791nwJdzFOyC22zXKCIUmzAjdpmqRzk1ldJ28vuQRpRUs6rq/HrfY5hcQ9qTb2Y6TvymyJ6p17axGbh7tJr4fczUpxqe/XT8c32KLD4hbm0rRWzzRBKuvRnPluEk5dJ1HsqpGSlio2Vu7v1OjOnKHJ8k5Zt6fddcTQNs7PjvCCRlt2xpInMcwkjgIJ1q66V8Rne5HMWIy4PmktZP009Sm2btS2+0nuFgFZTbQkwDGQDXtyn21VpVoyxTlfTYvQ6FfCzhyfGFtU7v1+Vy6w2yrdvFnEC7LXM3R0gaAnUd3vq1GjGNbnE9pz6mKnPDKk42UbamM5W/6u73j/AIrXMxf9aR3uTf8AjQ/d7J3JTk8mJV7l0HJ5KQYObiR2Dd7eqpcJhVUTlLYV+UcfKhJQp7dr8OBTPYsreyc4TaDRnAE5eJA3VVcYKpa+l9pfU6ro5rda2zvL/lNybt27a3sOOiB0xOaRwefjV3FYSMY56ezf9zmYDlGdSo6dba9m7yKPYuFa7eS2j5CxPSBggQSYjjE1UoQc5qKdjo4qpGnSlOSuluN9tnZdy5ZFi3cyIB0y0szAcJ79SZ1rr1qMpQyRdkeawuJhCq6s43e62iX7uGdj4hcNhcNn05wqNeBfMw/KtaM1Towzb7epviabr4mrl3X9NBOzdn4i1imXO3g6gsiz0ZY+THYc3u66xTp1I1Wr9XcbV69Gphk7LnHo3v03+enqZDlNjBexNxwZUEKvcoj4yfXXNxM89VtHcwFJ0sPGL27fiVdQFw6KGC65K/vW/o/MVYw3vPwOfyi/414mjzqWy6fM9Q66uX1ONbQbW2M0MN+6iWobdh97A46xurLQuZTlps9LtzDMyZslySAJLAkALHaTPqNE8txlzWGNrXJcLEZQARuCtGoA4cNN+tUK762p3MCkqd1xINQl0KA7QCkFDWQuhqJihm5K2VavvcyYdiHI4Nk004zrUtFVJStT2kWInRjDNWWnhc1+zdi4hP2mJxj5V1Kh2j+5iRpXSpUKketUn6/U4dfGUZ9ShSV3vsvRC15V4drxtHS2RAuSQC3HuHUaysbTc8u7iavkutGkqi97h3ffuGMfsHFHpYfGuVOoVnb3OCZHqrWphqu2nN+b+pJRx2HWlakr8Ul8jMCxe8Lt27z5rgdASXzcQYn8qo5Z88oyd3dHXz0uiylTVo2e6xsuVF6wuUNHOs1tU4tl5xWPcNPXXSxMoK19rt8zhcnxqu7XupO/DY0P7dwmMuMpw14WwAc08TOn8JrevCtJrm5WI8HVw0E+ejd7v26G9i4PHI5OJvh0ywAOuRr5I7axQhWjL+SV0ZxdbCzhajCzv+7zNYX/AN1/+1/+LVQj/wAzzfyOtU/6b/8AK+aNFtnYC37huHENbJUIQI1Gu/XUdlXa2GVSWbNbSxy8Lj5UaeTInrcrPEmz6SfYvzqD2fDtFz2zU/7fzLDYfJu3hrvOreLnKViF4x1HsqahhI0p5k7lXF8ozr08jjbW5n9qbPOI2i9rMFkiSY3BQTHWeyqdWlzmJcf3YdTD1+YwKna/+y35U7STC2RhbOjFY0/hTr7z8zVnFVVShzcNvyRQ5Pw8sRVderqr/F/gwgrkHpDa8idrZ1OEua6HJPFeK/8AnCequpga91zcvL7Hn+VsLlfPw8/HcyF9RqmO5lbxQEF0ZSMy8cp6jE+qoujqOIyp23osdNlPB8443exp7H3lsdiYRm5tsW9y4dwa9Jn+kVZ6PSbyubb8Sl0zERWeNNRj3R+o7t3ZpxjpYRgtu1rcOhIJGihevLxOmtZxFJ1pKCei2mmExCwsHVkryls+rv4lk2KtOWwgvftMkSDLDSJncW4xvqfPBt01LWxUVKpFKu49W/l/o872zstsLc5tmVtJBHV2jga4tai6Usrdz1OFxKxEM6TRANRFkUKGCfsO+EuidzAr7d3vAqWjK0ipjYZ6Ttu1La8zc6VcotsgFGIZtdZDR5PCD2ndpN2KOMotq6V/ARbxSW3CoBdJaJtEsFE6li0ZRx3zWbWMSTtsa8S/Nztra9yJo8y+kTlhds3GsYVgr24z3AAWDMJyrOikKVk9b8IqWlTT1ZDUqNdVFZyLxJewQxLEMSSZJJbUkk6kzO+qWOjaafcdrkid6Ti9z+ZoKpHVCgCgFW6GshyKGomKGQtXmtuHQkMpkEddZjJxd0ZlGM45ZK6Y7jdo3r3724zdhOn2RpW86s5+8yOlh6VL3IpfvEixUZMSsHtO/Z/d3WUdUyPsnSpIVpw91kNXDUqvvxT+fxIpJJmTMzM6z1z11Hd3uTWSVhy7iXZ+dZiXkHMdTI3fCtnOTlmb1NY04RhkSsuA/j9r375BuXCSNBHR/wCNb1K9SfvMjo4SjRTUI7fP5icFtS/YbNbuEEiNelp3HupCtODumZq4alVWWa+nyGxjrvOm+Gi5JbMAN50Om7jWvOSz576m3M0+b5q3V2WOYzEXLzZ7rF2iJMbvVWJzlN3lqzNKnClHLBWRHKDqrSyJczHsFiXstntMVaIkRuO/f3VtCTg7x0ZHVpwqxyzV0dxGJd3Nx2Jc65txkbt1ZlOUnmb1EKcIRyRWnARfvNcYu7FmO8kyTWJScndmYRjBZYqyG61Nhy1cZCGUkMNQRoQeytk2ndGsoxkssldCSxJJJJJ3k6k95rFzNklZCrblSGUwQZBHA0Tad0YklJWZJtbSvKzutxg1zyyDqdZqRVZptp7SKWHpSjGLirLYR1cg5gSCNQQSDPXPXUd2nclaTVnsFYi+1xi7sWY7yd5rMpOTuzEIRhFRirIbrBsKAoYCgNPsvGC6gBPTG/t6jV6lPMu84WKoOlO62PYLxeOs2PKdQerj7BW7K+r2lNieUSyOmFBMCSAT3A7qRUpO0U2ZlaK6zPE9p7SZ7lxiZZ7js0zxckj8vUK6KVkcyTu7mq5B3oZ04Fcw9tUMfHqpnY5Inaco8UbKK5h3wigChgXaFDWQ5FDS4mKGRp99CRbDlDIUARQXHsLhLl05baFmiYAkx1+8VtGEpO0VcjqVYU1ebsiUdh4r0e59mpOjVeyyHpuH7a+JExGGe22S4hVt8HQ1HOMoO0kTwqRqRzQd0WOwthHF54uBMkbxMzPb2VPh8O617O1ipi8asNa6vcq7lvKSOokewxVZ6Oxdi8yTOUsGcK0M3ALQDuGwzXHFtBLMYAkD3mswi5yUUaVKkacXKWxE7G7Cu2rqWWgl4ykeSSdN/YamqYecJqD3leljadSm6i2LbxJnidiuq39r/FS9Aq93xK/tbD9/wDxPxXVb+1/inQavcPa2H7/gVzbHvc6bAXNcXUhSOoHeY6xUDoTz5ErstrFUuaVVu0XxJ1nkni23oq/1Mv8A1mpY4Ks91vMrS5Uw62O/gn9RGH5MYm4uZVWJI1YDcSDp3ikcHVkrozPlKhB2d/gO+KOL81PtCtug1u74mvtXD8X8CoxuEay7W3AzLEwZGoB39xFVZwcJOL2ou0qsasFOOxjMVqSHYoBnF4lLSl7hhR2EkngABqT2VNQw868ssF+CDEYmnQhmqO31KTDcrQ3Oq1h1Q24SYNxnkRKzCLE6k8BXZpcj1EtHr3/RbTz2I5YjU0tp6/YzOIN12lnYKdwDD2TXUhybTh72py542ctmh0hLZEKbjeqPWeqrijCmrJfDQqtynq38SzwuybGKcXLlgKxnnIYNm0MMBOjzpPdULlhpybe30NrVYx0Knk5ebD4hAwYZSbbhgQ2VtFYjhrB9dcPE080JRR18HV5urGT8/M9JiuEesCgCgHLI30NZjsVkjExWDYZffQkWwTQyFDIUsC35LteF8CyUDMpEvMRIJgDedKs4XPznUtfvKPKCpuj/ACXsnuNPgdpYrwvwa6EgAtKqRKxoRr1kV0KdWrz3NyscirhsOsNz0L32bd/wGdoYrAm9d8IWWUqs5WOmVeI7ZrWpOg5vnFqb0aWLVKHMuyd+HEsdgXMI2fwVY3Z9GHXG/wBdTYd0XfmyrjI4lW59+Gz6GL5RvYN7/wBOIXLDaEdPM87+yK5WJcHU/j2fW7PQYBVlS/l27vCysVdQFwKxYwFDKH8Fhrl1otKWYdLTeI41vCEpO0dpFVqU6cbzdkabE4/EvdwyX7OSHUydSzCASOoa7q6E6lSU4Kcbao5FOhQhTqypTvo/JF1i3seFWw1y4LsDKgJyEdLeN3X7KszdPnkm3m3LcUKca3RpNRWXe9+4GuWPCwvOXOejyJOSMvVu3UvT5613m4bjCVbot8qy8d+0oMTbvttC5zBUOBMtujKoPA9dU5KbxLyPU6dOVJYGPO3t3eLNDjcNinw6otwC9pmYHKOMwQKuzhVlSST6xy6VTDxruTV4a2Qxg7Fx8JzXPZLksC8yZFwyd4OsH21rCMnRy5rPj5klWcI4nPlvHTTyObL2ZetXA9zGG4oB6JJ107WNYpUZwleU7rgZxGJpVIOMKVnx/UZPlTri7vev/BK5uL/rS8vkjtcn6YaHn82VcVXLgUB1rjBLiggB0ZWDAMpETDKd40HbVrB1ZU6qyvaUOUaEKtCTe7Uw23MOlhlKswt3ES7bmM2VhuY+crBlP9Ne4hNuPW27H4niHHXQTye5M43HmbCMVOhdtLQ4RmYHMe6e6op1Iw1k/I3jFvYiNtHALYuvZtOHCHIzqCAzro2WdcoaR2waoVaufRKy/dpPCFtXtLDYKqb1uy11bfOEDMwJVZnKWA4FgFHaeqTUcYSlfKths5LYazaPJ69dS5bcW2xGFINxbkgNaO57F1RmTrKsGHdUk8OmouLun8+BrGq1e+4q9i424n7G+hQr0RMSOoNGm7cd1cXFYGV3KPmjvYDlONlTqPTc/uXkVyzup31CKGRyyN9COY7FZNLiYoZJ2wMTYtXWa+srlgSubWRw7pqxhp04SbnsIMZTq1KaVJ6342NB9cbM/lj7r/FXekYbh6HM6Jju1/kH1xsz+WPuv8U6RhuHoOiY7tf5B9cbM/lj7r/FOkYbh6GOh47tf5Gd2xjbZxAu4bohQpWFy9Ib9Ko1qkeczU9Dq4ajNUclbW9999DdbOxSXra4nJ0spG7XQ9IDrErXXpTVSKqW3Hna9KVKo6N9L/6fwZQcm8bbxAu4e8om4WfqLSSSCeteH+Kp4WpGrmpzW3X98DpY6hOhkq03ssvD8PeSuSmCNi5iLRIOUpBHEdKJ6jHCpMHT5uU4+BDyjWVanTmltv8AQzuycRZt4h2viU6YjLm1nTSqNGcI1W57NTqYmnVqUEqW3TfbcX/1xsz+WPuv8Vd6RhuHoc3omO7X+QfXGzP5Y+6/xTpGG4eg6Jju1/kH1xsz+WPuv8U6RhuHoOiY7tf5FPj9romIF3CAKMgQ9CBOYk6d0a1VqYhRq5qXC2wvUcJKVDJiNdb7e40HKLD3Hv4cWsuZS7DMSB0cp1jWruJjKVSGXbq9TmYGcIUame9nZad9ybhmxuYc4lgJ/FlLlo7J0qWLr5lmUbeZBUWFyvI5X77WFYxsZnPMrZKaRnLhp47tKzN1r9RK3fc1pLDZf5HK/daxlMbgcU2MAJC3LsEm0WgLuJk67lrmzp1XX10b4cDs0q1BYVtK8Y8UtprdpYM3bXNpdKHSGBM6A6Ez2a91dOrTc4ZU7HFoVVTqZ5Rv3GcWzgUi3iLLteEC4QbhBfiZDcTVBQoR6tSLzb9u06rni5XnSklHds2fAmbT2bs7D5ecsN0pjKbjbo39LtqWrRw1O2aPzK9DEYyvfJNacbL6GW2ycObn/p1KpAkNmmdfOJO6K51fm838asjs4VVlD+V3f7wINRFgKAVs/DrisQmDnRwzXiP4bSjUDtJKrPaa6mEwtuvPbu+5weUcfm/ip7N7+hssLyJwK80Xs861pFtobpLwFkjo+TJJJJjea7LxFTXW19dDh83Hgc5Y7S8Fwrm2crt+ytRAysQZYDd0Vk94FQG54diVKylpc9zKSq79wJJPWAAT6q2MELYwMqWMvcm4xPm7h3T7gK7GGhzcUt+0p1ne561szaa4hsBiZOa+t7AXzuzFVJQk9c6j+o1WlDKqkVsVpIkTvlb36Mxd64+JsoD+/VTlI4snl2yO0Qw6jPCpcVQUo54kdKdnlZYcntp271tVDdNRDKdD6usV5DGUJqbmloz2PJ2KpypRpt9ZLeW1Ujpjtgb6GlQeiskQmKGbke4NTWCaOwTFDYKAIpZgsdg7NGIui2zZRGY9ZAjRe3Wp8PR52eVsqYzEOhSzpXZrsRt6zYvW8MoGQdFiNyHQKPVxrpyxMKdRU1s+RxIYGpWpSrPbtXfx/BQ7Twgu4o+BuC0FjBygNxytx3zp21Sq01Ot/C9dp0qFV08MukrTZx03XReck9l3cOLhugAuVjUMdJkkjvq5g6M6aefec7lHE06ziqe65hr5lmI4sT7zXHlrJ2PRw0il3DdYNgpYwFDIq2skDQSRv0G/jWVtNZOyZ6JtpLV0i0HUXmU82Z1UGCTp3ev213K6jPq361tDy2FdSms7XUT17+4jYa/bw1y3hUY3Ljt+0ZiSQIJ9R03VHGUaUo0k7t7SacJ4iEq8laKWiX76juOx1l7r4S8SkhSjBiupG6eBn21tUqwlN0p6cDSlQqQpqvT123Vr/qM7iCcBigedN2FMzMgEGA0nrg1RlfD1r3udWCWMw7WXLr8uBZ7Qvv4BZcMQ5ZDI0OYk/OrFSUujRktuhToQj02cWtNfgO7PbaFpFt+DoQN7FxJkkknpb9a2pdIglHKviaV1g6knPO9d1vwWu1L2IXLzFpbkzmzGI3RGo7asVZVFbIrlPDwoyvzsmuFjD8obV7nTcvWwjXIIAII6IVevsFcjExnnzTVrnocFOlzWSm7pfXUa+rYALXUUkTlJOb2VhUHbaHjI3aSbKTbuL8HPNyCxUGVIMAz7Dpxq5hMJrmn5HPx+PbXN09OP2Nd9FmzgMMcWw6eJYlTxFleiig9pDN/cOqumcQuOU+1+Ys3byhmFpc0JqTqBp1xNValRt2iW6NJf3bzH7fa9tS6liwyLlsm6zGWRcxgTl1klQI7GqSFbqXZpWoOM8qO8gOSK4db1y8c925ntO+/omVbJ1DX4VPF3V0QSVnY8w8GaxicRabQ2ALPrXMJHYd/rrtU5KUnJcEUJq0UnxZq/o/2gBlwlzRblxLtluKYhGBEdjqMv/wC1HXg8udcGn4G1OWuVkTbn7DFYpLegt32u2/tSR3dNh6qmou9NX4IjqLrspdrv4PiBftj9ndi4AJGUkAsJHbPvrkV6eSo47vuXKcrxTNPsna63GCZswfVZ8pTxUxvE7j2iuZisHGUXKGjXqdjBcozhNQqO6e/h+C+w431xkd6oPRWSMTFDJGujU1gmjsE0NgoYCgF2brIwZGKsNxGhFZjJxd0ayjGSyyV0JobbB/B4p7LC5bMMJgwDvEHQ99bQqOEs0dpHVpRqQySWjJ1/lDinBU3dDoYVVPtAqWWLqyVrlaGAw8HdR9WVUVWuXL3CKyZCsgKBnKWFxa3GBDAmREGTIjdBrKb2mHFWtbQcw2Je24uqekDMnXXtnfvraM3GWZbTSdOM4OD2Csdi3vublwgsQBoI3abqxVqOpLNIxSpRoxyQ2DDEkyTJ7a12kiVtETLu1rzWlsEjIsZdBOm7WpZV5uChuRXjhqaqOolqxz68xX89/bWek1e0zHQ8P2EH13iv57+2nSavaZlYHDv+xDmEuviHBvXC2QSJ11nStqcpVZXm72Ia6hQptU1a5LupbAJOQBjqz+U53D+lRw+FWbJ7TnxnJO6Z5hf5P5tq+AWywF5lYEtnyowZ3IbiAFeCdd01fpSvE59aOWR7viUWxYyWhkVFVEA0gaAD2ClZtQdjWkk5q5S2XO8Vz0y80Ka9aw6PcCIggvcKqFzQCSWjfoKkTvoaPiyi+jbbSYjDkhpzMzQTqMzEx6prpJWSOfJ3ZjvpMwfNY25dERiEtv8A3KCjz9lT666ODfUZVrayRD5AoL+0cJaTVbbF27cqkj3ipa9Rc27cDWnHrK4ztm/z1+5e/mXbq+pmYofZNWIRyxS7iOTu34kFIu2+bYxPRBP8LGchPYGlT2PVLGwvFT8mTUXZuI5yNzjFhCSkW7i3Bx3AAAcTmy1x8Q7R77nWwEM1R32ZXfwPTMThObaN4IGvWdze+T665WMo83V02PU6XJuL6Rh1f3o6Py2PzQ3FVS9c5FDJFu7zWCeOwTFDYKAnWdjYlxmWw5B3GAPialjQqSV1FleWLoRdnJC/qDF+jv8Ah+dZ6NW7LNem4ftr98g+oMX6O/4fnTo1bsv0HTcP21++QfUGL9Hf8Pzp0at2WOm4ftr98g+ocX6O/wCH506NW7LHTcP21++QfUGL9Hf8Pzp0at2WOm4ftr98jv1Di/R3/D86dGrdljpuH7a/fI59QYv0d/w/OnRq3ZY6bh+2jv1Bi/R3/D86dGrdl+g6bQ7a9Q+ocX6O/wCH506NW7LHTaHbX75B9Q4v0d/w/OnRq3ZY6bh+2v3yD6hxfo7/AIfnTo1bssdNw/bX75B9Q4v0d/w/OnRq3ZfoOm4ftr98g+ocX6O/4fnWejVuyx03D9tfvkQ8Rhblo5biMp6iI9nXUUoSi7SViaFSE1eDuhmK1NztAdTaQwzJcbyC6o580Npm7YMHumruBourKSW1Jvxsc7lKooU4t7LpCeXfKoYGzGHe295z1i4FXizAGDwAB666GHw7ndtaI49auoLR6iforwZxeIXatxpK4cWgBAC3SxF3SN0Ce9jW1G6lKD3P5mMT1ownfavken4qyLiFDpO7vG6pJxzKxWhLK7meClSQdCN9c5qzsdGLujK/SViXTBuluC12bcEx0SDmj1CPXVjCUZValo7lchxE1Tp3fgebcgdvnB3lDEhCQrzplO4GPjV+Ojsyg+JrvpWfnOZYaaOMx3QYafcau4ZaOJBUe8uNgYK3gsa6W1AXDbO53cMzXXAL3HPFju7AABWsnmpLvkSbH5GAwnSXJxKiP6hqPgR666rKI246ZXcHEj+7Uexx7qgqRzKUOJJF2sy/5HlbmLt3CQtzI1szxnKfaCkeuuDUpudvE6MK8aUZuS0cWviek31z2yI1Go/P3VFj6XOU7ratSryNieZrqD2S089zKuK4J7ITFDYiXvKNYJ4bBMUNi45J4RbuIUMJCgtHWRu95n1VZwcFKrqUeUajhQeXfoejV2zzRyKA7QDGLulFkBZJA6RKiSYGoB4kVrJ2RJTgpOz9NfsVtnbDs37sR5PlDyxnJ1MaZFDbuNQqs29n+/8ARalhIpe9r4btPq7D77QOVXCgZrbOUYgOOjmBjiNIPeO2t3Udk+69t5EsOszi3saV1s22Y2cddUwyowHNkkFlgOxUAAgyRG+RWOckttt3qb8xTktG1t79iv3W9SVfN8Mci2ivAs7g7tZAUjfNbPPfSxDBUbdZu/cl9xjZ2NvXWM205sD94rMQT1KCozDt3d9awnKT2acSStRpwjo3m4NL1108CIu2mOcBQDBNuVua9KApEDpGDuPHjBrTnm76eG34EzwcVbXx1Xx27PIsNnYh7hbMBCwAVVlE65h0t8aa9tS05N3uVq9OMLZd/evLZxJsVIQBFAEUBVcqMKtzDvI1UZlPUR/5FV8VBSpu+4t4GpKFeNt+h5xXDPThFAZrlfjyAlhFLFjJygs0xKhQNTxJ6oFek5Gw3Nx6TLfdL6v6Hm+WcTnl0eO6zf0X1MReZSCqxpoR1HtG/wB1duo80ThxVme8/RPs5bGzLECDem+3aXOn4Qtcmp7zLa2GxrQyUO3iEzXCQoAkkmAOGp9lV61Jy1jt4FijUUdHsPGuUm1zirxb/wCNOjbHX2nvOvdFdzBYXo9Oz956vx4eRzsTXdad9y0X73/IgYPAW795ReKBV8tnLgNxyEoC2XhoPWKlq0oz1auyOE3HebfFXMBcUYbEvhbgA6PMWL+VFiB+25zPPbB7QaiVGduqmvFr5WN3UjfVr4EnG4W6uJv4wOrYe9gvB8ynMS5bJbACjp5iQAQN+8KdKqtNPL5kqd1c8xwOIdDluIyOkAyIKsODA6g99dKnUuV5wtsLTbNoZLd5fJkjukyR6mn2it56NMjhvRHZyjZ1MGQwI4Tr8Qa5GIjlqP4/EuU3eJ61yb2qMXYW7/GsLcH+6N/cd/trTajm1qfNTuvFCr1ghjA04V5utRlCo4pHtcLi4VaMZt6teu8jxUJcId4dI1gsQ91CaGxe8i2AxPejAe4/lVzAv+XyOfynrQ80egV2DzoUAUBF2krNbKKuYv0ddwnex7ANa0qXcbIloNKak3a2v4Kq1hr0Wwo/0pIUmV50iU4j+WW13FmkaCoFCVkl/b67vl6lyVSneTf9+3/x3/O2m2xI2k5uBCLdyCrFjkMqGRlErvJk7hW9R5raMjoLI5JtbVv22ae3YRQCWgu5BFqTzFwE5HZoEAZRu1M76036t7tz3EuijdJX639y3pLz9C32hiAimVcyCBlVn1j/AGjSp5ysilRg5S2rzaXzFYBCtq2rCCqKCO0KJpBWik+Bis1KpJrizP29nOzeT+8SYhkOVjJDPrBgwdJ7qrKm2/HyOlKvGK27H3PZwWnzLTYVh0VswiWf+N3/AI24MNO8b6moxaTv373xKmLnGTWXgtyW5cP1FpUxUCgCgK/b7AYe6T5h+VQ4h2pS8CxhP68fE8zrgnqQigK7Zyldo3cSd9jBX7lrsYKBm79TXqsAlLBQ/wDa3qeT5SbWMn4L5FDy2t3OZ2dYtjp+CKxaNS95hLE8TI410IN3m1x+Rz5W6tz3DZmFFi3bsKIW0iWwOxVC/lXMbLJKzaVgGQ+kfYmIxdheYYfsyWa2SVLmIBB3EgTAbTWd4qzhasacnm+JFVg5LQ8VxJKEo3QYHLDaZO+dx7K6TqK20rKI7dxNuwgYEieJ3nuHaeqt3OMI3ZhJyZADYi8wVVy5tYnpR1sf4RUN6k3wXqb2hHvNTsfbd3Z8pbYFirFR/Dbc5QbmUzuC6E7zHVSrTjOcYvdt+iEJtRbXkZe5duvdzsczOoZi5JZiSTqTqTEVrFyzaLcjOltS82feF2xesH+NWZJ3rdQSB64j2VPJ5o3RFazIKNmtqewj/sP+1UcWrqMvInpPVovORO3vAr+ZpNpxluAb43hh2g6+2qaJKkcysey5QdQQQYIM7xwPsrDhF6spqc46Iy8V5g9zchXh0jWCzD3UIobjli81tg6GGUyDWYycXdbTScFOLjLYzS2eWbgQ1kMesMV90Gr65QklrH1/By5ckxb0lZeH5F+Op9HH3n6az7QfZ9fwa+yV2/T8h46n0cfefpp7RfZ9fwPZK7fp+Q8dT6OPvP009oPs+v4Hsldv0/IeOp9HH3n6ae0H2fX8D2Su36fkPHU+jj7z9NPaD7Pr+B7JXb9PyHjqfRx95+mntB9n1/A9krt+n5Dx1Po4+8/TT2g+z6/geyV2/T8h46n0cfefpp7QfZ9fwPZK7fp+Q8dT6OPvP009oPs+v4Hsldv0/IeOp9HH3n6ae0H2fX8D2Su36fk746H0cfefpp7QfZ9fwPZK7fp+Q8dD6OPvP009oPs+v4Hsldv0/Jzx0Po4+8/TT2g+z6/geyV2/T8lVtnb93EjIQETflBme88ar1sVKqrbEW8NgoUHmWrKmKrF0KA5hMMWvXIGj4PFWj3lVZfg/uru8lV1zbpvapKS8N/0OByxR66qrg19ilxNjwjEbFJ8m5aw6/dMSwP2RXbcskKni/U4aV5R8D2VTxrmlg4dB6qAbZZBFAeM/SPs65hr5vLaNwXQFt6dFY35jwPV2V08LNZOqry4fUq1o3lq7IxdjY73W5y8+vt9QH51MqDlLNUd2aOqoq0S9wzJb6NtP6jOpPWas6LYQu7M/cFz9oWGr7mG4ljGnVpw7KpdbrX3ljq6WJd+0C+WAQVET1iRHcYqdx6xonoN4RzbcMJ36zv04N1kaa8VNI6MPU7irnNf086B/aZ/JhVXFO0FHv8AkSUtXccUwT2flVAsHq/Ijb1zwGwCuYhSsxwVmUe4CtihUVpPUeivKnuCFf8AKNYLMPdQ3FDcIoAoAigCgO0AUAUMBQBQBQBQBQBQBQBFAEUARQBFASMDiTadbgExvB4g6EeypKVR05qSIa9JVYODHdg7MttdwsH/AEdzENbB3m3cBKjvVjHaNa9FTx8K6kltaV13reeZr4CpQs5arj4m6Q6UIRT/AJUAypoCq5R7KXFWjbP9SnqI3erhU1Gq6csyNJwUlZnjWPtNbdrRUqVJBn8uyuxSqqpG6KMoZXZkLwhELMx69BvPDdRzS2jK2V1jE86wMQqnoiZ16z1moYyzu5I1lRYuonMeAj3zVgjGr0Ss6Zuiexh5PukVq2r+JlbCLtRM2ZPNRT69/wAIrm4yV6luCLNFdULJLKp61g9cjo+3Ue2qyJGe58ndnLhsNasMoLIozf1HpN7ya2OTN55ORBivKnviDf8AKNYLUPdQ3Q3ChgKAKAKA7QBQBQHKA7FDIRQwEUARQyEUAUAUMBQBQHaAKAtuTA/bf2n4iruAX8vkc7lP+h5r6muiBXZPPiydKAZIisg4daGDB/SFsOV8JQar5Y/26dL1VfwVazyPeVq8N55FtDDAXiQfKBbu0199WKlNKVzSErxHNmWdJralGxibJ51+NTGgtcJzoykgAdIsdygalj2DWsNK2ovZkCy4di/ByQP6dy+4CuLOeeTlxLsVZWLv6PMGl3GJauCQpa6o62UFgD1iRPqFaoixF+bdj19sSgMG4gPay/OsnOu9xUxXlj3xAxA6RrBap+6huKG4RQBFAEUB2gCgCgCgCgOUB2hgKAKAKAKAKAKAKAKAKAtuTBi+O1WHwq5gXat5MocpK9DzRsJBFdo88cagEGsmBJFAN3rYdSrAEEEEHiOM1labDD1PJuUv0dYgXC+HKvb/AIRMXFHmmdGjr6q6EcVGds+j+ZX5px2GbfZ9yz0GQqRwI1q3CpB7GQtM4LUHUEd4I95qS64muo1tllfDE2rwyB1S4oBl2LHo5uChVzbtZFc3FYjP1Y7PmWKVO3We0rbdwKo7OHwqkWCxw11rN0XVYoTKyuhGYFTr2g/Ghhq6szj4GSYVfdQzdnrsV5g9KJNpTqQKGc74nOZXzRQZ5cQ5lfNFDPOS4hzK+aKDPLiHMr5ooM8uJ3mV80UGeXEOYXzRQZ5cQ5hfNFDGeXEOZXzRQznlxDmV80UMZ5cQ5lfNFBnlxDmV80UGeXEOZXzRQZ5cQ5lfNFBnlxO8yvmigzy4hzK+aKDPLiHML5ooOclxDmF80UHOS4hzC+aKDPLiHML5ooM8uIcwvmigzy4k3Y1tReUgDj8DVnBv+ZefyKuLlJ0Wr8PmakDhXcOKNXp6qyYEA0AEUBX7Z2pZwlo377EICqnKpYyxgQONb04ObtE1lJRV2N7I2tYxic7YfMmYqZBUhhBIIOoMEH10nCUHaQTTV0ScVgbd0RcQMO0TWqbQsV+0uTtu5h3sKoI8pAdQHHwBEg9hpe71FjxrljyXfBXrarrbujnFngy9HKesjNv4gigKUYZxviAff+dZGpMR23Ms++guS1jq9s/Khi56xXlz0wUAUAUAUAUAUMHaAKAKGQoYChkKAKGAoAoAoAoAoAoAoDtASdm/vU76nw39aJBiP6UjTg13jiHbhmhkjRQwLisgxn0rGMCB13rfwereC/q+TIq3ulT9DtyUxlvquW29qlf+orbGLrLzNaOw9GFUiYcShkwf0wWYw+HPEXXHttk/9RRBo8tu3yonzQY76yYFYdyUzHeYHtoCTcYgkDhQH//Z' 
                },
                {
                    id: 2,
                    title: 'CET-6 口语训练',
                    description: '通过模拟对话提升口语能力',
                    type: 'speaking',
                    level: 'CET-6',
                    resourceType: 'video',
                    previewImage: 'https://via.placeholder.com/150' 
                },
                {
                    id: 3,
                    title: '托福阅读技巧',
                    description: '全面提升托福阅读能力',
                    type: 'reading',
                    level: 'TOEFL',
                    resourceType: 'document',
                    previewImage: 'https://via.placeholder.com/150' 
                },
                {
                    id: 4,
                    title: '托福听力练习',
                    description: '加强托福听力的实战训练',
                    type: 'listening',
                    level: 'TOEFL',
                    resourceType: 'video',
                    previewImage: 'https://via.placeholder.com/150' // 预览图URL
                },
            ]);

            // 当前显示详情的资源
            const detailsResource = ref(null);
            const showDetailsDialog = ref(false);

            // 筛选后的资源
            const filteredResources = computed(() => {
                return resources.value.filter((resource) => {
                    // 根据筛选条件进行过滤
                    const matchesSpeakingListening = filters.speakingListening ? resource.type === filters.speakingListening : true;
                    const matchesExamLevel = filters.examLevel ? resource.level === filters.examLevel : true;
                    const matchesResourceType = filters.resourceType ? resource.resourceType === filters.resourceType : true;

                    return matchesSpeakingListening && matchesExamLevel && matchesResourceType;
                });
            });

            // 查看详情的处理
            const viewDetails = (resource: any) => {
                detailsResource.value = resource;
                showDetailsDialog.value = true;
            };

            // 购买资源的处理
            const purchaseResource = (resource: any) => {
                ElMessage.success(`成功购买: ${resource.title}`);
            };

            return {
                filters,
                filteredResources,
                showDetailsDialog,
                detailsResource,
                viewDetails,
                purchaseResource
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
        max-height: 500px;
        overflow-y: auto;
        overflow-x: hidden;
    }

    .resource-card {
        height: 350px; 
        display: flex;
        flex-direction: column;
        padding: 10px;
        border-radius: 12px;
        background: #f9f9f9;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        margin-bottom: 20px;
    }

        .resource-card h3 {
            font-size: 18px;
            color: #333;
        }

        .resource-card p {
            font-size: 14px;
            color: #666;
        }

        .resource-card .el-button {
            margin-top: 10px;
        }


    /* 预览图占据资料卡片的部分 */
    .resource-preview {
        height: 70%; 
        width: 70%; 
        display: flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
        margin: auto; 
        position: relative; 
    }

        .resource-preview img {
            width: 100%; 
            height: 100%;
            object-fit: cover; 
            object-position: center center; 
        }

    /* 资源标题和描述占据下部分 */
    .resource-info {
        padding: 10px 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 30%; 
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
