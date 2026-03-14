<template>
  <div class="container">
    <div class="title">
      <div class="back-home">
        <el-icon>
          <Back />
        </el-icon>
        <span>返回首页</span>
      </div>
      <div class="title-text">
        <h2>登录您的账户</h2>
        <p>请输入您的登录信息</p>
      </div>
    </div>
    <div class="form-container">
      <el-form
       ref="ruleFormRef"
       :model="formData"
       :rules = rules
       label-position="top"
       >
        <el-form-item label="用户名或邮箱" prop="username">
          <el-input v-model="formData.username" size="large" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="formData.password" size="large" type="password" show-password placeholder="请输入密码" ></el-input>
        </el-form-item>
        <el-button class="btn" size="large" type="primary" @click="submitForm(ruleFormRef)">登录</el-button>
      </el-form>
      <div class="footer">
        <p>还没有账户?<router-link to="/auth/register">去注册</router-link></p>
        
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { login } from '@/api/admin'
import { useRouter } from 'vue-router'

const ruleFormRef = ref()
const formData = reactive({
  username: '',
  password: ''
})

const rules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
})

const router = useRouter()
//登录
// const submitForm = async(formEl) =>{
//   if(!formEl) return
// 问题1：await 对回调式的 validate 无效（异步时序混乱）
//   await formEl.validate((valid, fileds) =>{
//     if (valid) {
// 问题2：嵌套 then，进一步加剧异步时序问题
//       login(formData).then(data =>{
//         console.log(data)
//         //判断token是否存在
//         if (!data.token) {
//           return console.log('登录失败')
//         }
//         //登录成功,保存token和用户信息
//         localStorage.setItem('token', data.token)
//         localStorage.setItem('userInfo', JSON.stringify(data))
//        //根据用户角色,决定要跳转的路径
//        if (data.userInfo.userType === 2) {
//         router.push('/back/dashboard')
//        } else {

//        }
//       })
//     }
//   })
// }
const submitForm = async (formEl) => {
  if (!formEl) return
  try {
    // 1. 先把表单验证转为 Promise 格式（适配 await）
    const isFormValid = await new Promise((resolve) => {
      formEl.validate((valid) => resolve(valid))
    })

    if (!isFormValid) {
      ElMessage.warning('请完善表单信息')
      return
    }

    // 2. 调用真实登录接口（await 替代 then，避免嵌套）
    const data = await login(formData) // 真实接口请求
    console.log('真实接口返回数据：', data) // 先看控制台打印的返回格式！

    // 3. 校验接口返回的 token（必须有）
    if (!data || !data.token) {
      ElMessage.error('登录失败：接口未返回 token')
      return
    }

    // 4. 关键：统一用户信息格式（按接口实际返回改！）
    // 先看控制台打印的 data 结构，比如：
    // 情况1：data = {token: 'xxx', userInfo: {userType: 2}} → 用 data.userInfo
    // 情况2：data = {token: 'xxx', userType: 2} → 直接用 data
    const userInfo = data.userInfo || data // 兼容两种格式

    // 5. 写入 localStorage（确保跳转前写完）
    localStorage.setItem('token', data.token)
    localStorage.setItem('userInfo', JSON.stringify(userInfo))

    // 6. 跳转（此时 localStorage 已写完，守卫能读到）
    if (userInfo.userType === 2) {  
      router.push('/back/dashboard')
    } else {
      router.push('/')
    }

  } catch (err) {
    // 捕获接口失败/代码报错（比如网络错误、密码错误）
    console.error('真实登录异常：', err)
    // ElMessage.error('登录失败：' + (err.message || '账号或密码错误'))
  }
}
</script>

<style scoped lang="scss">
  .container {
    width: 384px;
    .title {
      .back-home {
        margin-bottom:60px;
      }
      .title-text {
        text-align: center;
        h2 {
          font-size: 36px;
          margin-bottom: 10px
        }
        p {
          font-size: 18px;
          color: #999;
        }
      }
    }
    .form-container {
      margin-top: 30px;
      .btn {
        margin-top: 10px;
        width: 100%;
      }
      .footer {
        padding: 30px;
        text-align: center;
      }
    }
  }
</style>