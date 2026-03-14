import { createRouter, createWebHistory } from 'vue-router'
import BackendLayout from '@/components/BackendLayout.vue'
import AuthLayout from '@/components/AuthLayout.vue'
import FrontendLayout from '@/components/FrontendLayout.vue'

//路由配置
const backendRoutes = [
  {
    path: '/back',
    redirect: '/back/dashboard',
    component: BackendLayout,
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: {
          title: '数据分析',
          icon: 'PieChart'
        }
      },
      {
        path: 'knowledge',
        component: () => import('@/views/Knowledge.vue'),
        meta: {
          title: '知识文章',
          icon: 'ChatLineSquare'
        }
      },
      {
        path: 'consultations',
        component: () => import('@/views/Consultations.vue'),
        meta: {
          title: '咨询记录',
          icon: 'Message'
        }
      },
      {
        path: 'emotional',
        component: () => import('@/views/Emotional.vue'),
        meta: {
          title: '情绪日志',
          icon: 'User'
        }
      },
    ]
  },
  {
    path: '/auth',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        component: () => import('@/views/Login.vue'),
        meta: {
          title: '登录',
        }
      },
      {
        path: 'register',
        component: () => import('@/views/Register.vue'),
        meta: {
          title: '注册',
        }
      }
    ]
  }
]

//前台路由配置
const frontendRoutes = [
  {
    path: '/',
    component: FrontendLayout,
    children: [
      {
        path: '',
        component: () => import('@/views/Home.vue'),
        meta: {
          title: '首页',
        }
      }, 
      {
        path: 'consultation',
        component: () => import('@/views/Consultation.vue'),
        meta: {
          title: '咨询记录',
        }
      }, {
        path: 'emotion-diary',
        component: () => import('@/views/EmotionDiary.vue'),
        meta: {
          title: '情绪日志',
        }
      },
      {
        path: 'knowledge',
        component: () => import('@/views/FrontendKnowledge.vue'),
        meta: {
          title: '知识文章',
        }
      },
      {
        path: 'knowledge/article/:id',
        component: () =>import ('@/views/ArticleDetail.vue'),
        props: true
      }
    ]
  }
]
const router = createRouter({
  history: createWebHistory(),
  routes: [...backendRoutes, ...frontendRoutes]
})

// 路由前置守卫
// router.beforeEach((to, from, next) =>{
//   const token = localStorage.getItem('token')
//   //当前用户是否登录
//   if (token) {
//     const userInfo = JSON.parse(localStorage.getItem('userInfo'))
//     //如果是后台用户
//     if (userInfo.userType === 2) {
//       if (to.path.startsWith('/back')) {
//         next()
//       } else {
//         next('/back/dashboard')
//       }
//     } 
//     //前台用户
//     else if (userInfo.userType === 1) {
//       next()
//     }
    

//   } else {
//     if (to.path.startsWith('/back')) {
//       //如果访问的是后台页面,那么跳转回登录页
//       next('/auth/login')
//     } else {
//       next()
//     }
//   }
// })
// 路由前置守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  // 已登录状态
  if (token) {
    try {
      // 修复2：加try/catch处理JSON解析异常
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
      
      // 后台用户（userType=2）
      if (userInfo.userType === 2) {
        if (to.path.startsWith('/back')) {
          next() // 放行后台页面
        } else {
          next('/back/dashboard') // 重定向到后台首页
        }
      } 
      // 前台用户（userType=1）
      else if (userInfo.userType === 1) {
        //用户端账号只能访问前台路由
        if (to.path.startsWith('/back') || to.path.startsWith('/auth')) {
          next('/')
        } else {
        next()
        }
      }
      // 修复3：处理userType非1/2的情况
      else {
        // 清除异常的用户信息，跳转到登录页
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        next('/auth/login')
      }
    } catch (err) {
      // JSON解析失败：清除token并跳转登录
      console.error('解析用户信息失败：', err)
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      next('/auth/login')
    }
  } 
  // 未登录状态
  else {
    if (to.path.startsWith('/back')) {
      // 修复1：用next()而非router.push()
      next('/auth/login') 
    } else {
      next() // 放行非后台页面
    }
  }
})

export default router