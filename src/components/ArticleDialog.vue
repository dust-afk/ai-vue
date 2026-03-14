<template>
  <el-dialog
    :title="isEdit ? '编辑文章' : '新增文章'"
    v-model="dialogVisible"
    @close="handleClose"
    width="50%"
  >
  <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
    <el-form-item label="文章标题" prop="title">
      <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="200" show-word-limit/>
    </el-form-item>
    <el-form-item label="所属分类" prop="categoryId">
      <el-select v-model="formData.categoryId" placeholder="请选择分类">
        <el-option v-for="item in props.categories" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>
    <el-form-item label="文章摘要" prop="summary">
      <el-input v-model="formData.summary" type="textarea" :rows="4" maxlength="1000" show-word-limit placeholder="请输入文章摘要(可选)"></el-input>
    </el-form-item>
    <el-form-item label="标签" prop="tags">
      <el-select v-model="formData.tagArray" placeholder="请输入标签(多个标签用逗号隔开)" multiple filterable allow-create style="width: 100%">
        <el-option v-for="tag in commonTags" :key="tag" :label="tag" :value="tag" />
      </el-select>
    </el-form-item>
    <el-form-item label="封面图片">
      <div class="cover-upload">
        <el-upload
          class="avatar-uploader"
          action="#"
          :before-upload="beforeUpload"
          :http-request="handleUploadRequest"
          accept="image/*"
          :show-file-list="false"
        >
        <div v-if="!imgUrl" class="cover-placeholder">
          <p>点击上传封面</p>
        </div>
        <img v-else :src="imgUrl" class="cover-img" />
        </el-upload>
        <div v-if="imgUrl" class="cover-remove" >
          <el-button type="danger" @click="handleRemove">移除封面</el-button>
        </div>
      </div>
    </el-form-item>
    <el-form-item label="文章内容" prop="content">
      <RichTextEditor 
        v-model="formData.content" 
        placeholder="请输入文章内容,支持富文本格式\n\n可以使用加粗,斜体,列表,标题等格式来丰富文章内容"
        :maxCharCount="5000"
        @change="handleContentChange"
        @created="handleEditorCreated"
        min-height="400px"
        @success="handleSuccess"
      />
    </el-form-item>
  </el-form>
  <div v-if="btnPreview">
    <h3>内容预览</h3>
    <div v-html="formData.content"></div>
  </div>
  <template #footer>
    <el-button  @click="btnPreview = !btnPreview">{{ btnPreview ? '隐藏预览': '预览效果' }}</el-button>
    <el-button @click="handleClose">取消</el-button>
    <el-button type="primary" @click="handleSubmit()" :loading="loading">{{ isEdit ? '更新文章' : '创建文章'}}</el-button>
  </template>
  </el-dialog>
</template>
<script setup>
import { ElMessage } from 'element-plus'
import {ref, reactive, computed, nextTick, watch } from 'vue'
import { uploadFile, createArticle, updateArticle } from '@/api/admin.js'
import {fileBaseUrl}from '@/config/index.js'
import RichTextEditor from '@/components/RichTextEditor.vue'
//子组件接收父组件传递的modelValue属性
const props =defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  categories:{
    type: Array,
    default: () => []
  },
  article: {
    type: Object,
    default:null
  }
})

//update:modelValue是vue内置的双向数据绑定(遵循v-model规范)
const emit = defineEmits(['update:modelValue', 'success'])
const dialogVisible =computed({
  get() {
    return props.modelValue
  },
  // 监听dialog组件的visible属性变化,将要修改的值作为参数传递给set
  set(val) {
    emit('update:modelValue', val)
  }
})

// 双重非（转为布尔值）
const isEdit = computed(() =>!!props.article?.id)
//监听编辑数据
// watch(监听的数据源, 数据变化后的回调函数)；
watch(() => props.article, (newVal) =>{
  //nextTick：等待 DOM 更新，确保回显生效；
  nextTick(() =>{
    if (newVal) {
      // Object.assign(target, source)：把 newVal（父组件传的文章数据）的属性「拷贝」到 formData（子组件表单）中；
      Object.assign(formData, newVal)
      //使用现有ID
      businessId.value = newVal.id
      //封面url
      imgUrl.value = fileBaseUrl + newVal.coverImage
      //将标签字符串转换为数组
      formData.tagArray = newVal.tags ? newVal.tags.split(',') : []
    }
  })
})
const handleClose = () =>{
  //重置表单
  formRef.value.resetFields()
  //重置ID
  businessId.value = null
  //重置标签
  formData.tagArray = []
  //重置封面图片和数据
  handleRemove()
  // 通过 emit('update:modelValue', 新值) 通知父组件修改绑定的变量；
  //子组件触发update:modelValue并传递false,父组件的dialogVisible会自动变为false自动关闭弹窗
  emit('update:modelValue', false)
}

//表单数据
const formData = reactive({
  title: '',
  content: '',
  coverImage:'',
  categoryId: '',
  summary:"",
  tags:'',
  tagArray: [],
  id:''
})

const rules = reactive({
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 3, max: 200, message: '长度在 3 到 200 个字符', trigger: 'blur' },
  ],
  categoryId: [
    { required: true, message: '请选择分类', trigger: 'change' },
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' },
  ],
})

const commonTags = [
  '情绪管理', '焦虑', '抑郁', '压力', '睡眠', 
  '冥想', '正念', '放松', '心理健康', '自我成长',
  '人际关系', '工作压力', '学习方法', '生活技巧'
]

//上传
const imgUrl = ref('')
const beforeUpload = (file) =>{
  //针对上传的文件进行校验
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size /1024 /1024 < 5
  if (!isImage) {
    ElMessage.error('上传文件只能是图片格式')
    return false
  } 
  if (!isLt5M) {
    ElMessage.error('上传文件大小不能超过5MB')
    return false
  }
  return true
}

//
const businessId = ref(null)
const handleUploadRequest = async ({ file }) =>{
  // UUID生成
  businessId.value = crypto.randomUUID()
  const fileRes = await uploadFile(file, {
    businessId: businessId.value

  })
  console.log(fileRes)
  //拼接完整图片地址
  imgUrl.value = fileBaseUrl + fileRes.filePath
  formData.coverImage = fileRes.filePath
}

//移除封面
const handleRemove = () =>{
  imgUrl.value = ''
  formData.coverImage = ''
}

//富文本编辑
const handleContentChange = (data) =>{
  formData.content = data.html
}

//富文本编辑创建
const editorInstance = ref(null)
const handleEditorCreated = (editor) =>{
  editorInstance.value = editor
  //编辑
  if (formData.content && editor) {
    nextTick(() =>{
      editor.setHtml(formData.content)
    })    
  }
}

const btnPreview = ref(false)

//提交
const formRef = ref()
const loading = ref(false)
const handleSubmit =  () =>{

  formRef.value.validate((valid, fileds) =>{
    if (valid) {
      loading.value = true
      const submitData = {
        ...formData,
        tags: formData.tagArray.join(',')
      }
      delete submitData.tagArray
      console.log('提交数据:', submitData)
      if (!isEdit.value) {
        //新增
        submitData.id = businessId.value
        createArticle(submitData).then(res =>{
            loading.value = false
            emit('success')
        }).catch(err =>{
          console.error('新增失败:', err)
          loading.value = false
          ElMessage.error('新增失败')
        })
      }
    else {
      console.log('更新文章ID:', props.article.id)
      updateArticle(props.article.id, submitData).then(res =>{
          loading.value = false
          emit('success')
      })
      .catch(err =>{
        console.error('更新失败:', err)
        loading.value = false
        ElMessage.error('更新失败')
      })
    }
    }
  })
}
const handleSuccess = () =>{

}
</script>

<style lang="scss" scoped>
  .cover-placeholder {
    width: 200px;
    height: 200px;
    display:flex;flex-direction: column;
    align-items: center;
    justify-content:center;
    color: #8b949e;
    background-color: #f6f8fa;
  }
  .cover-img {
    width: 200px;
    height:200px;
    display:block;
  }
</style>