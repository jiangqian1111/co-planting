import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { installDialogs } from './components/dialogs'

const app = createApp(App)
app.use(router)
installDialogs(app)
app.mount('#app')
