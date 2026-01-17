import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import DataManagement from '../views/DataManagement.vue'
import PassengerAnalysis from '../views/PassengerAnalysis.vue'
import RouteOptimization from '../views/RouteOptimization.vue'
import StationEvaluation from '../views/StationEvaluation.vue'
import Visualization from '../views/Visualization.vue'
import SystemManagement from '../views/SystemManagement.vue'

const routes = [
    {
        path: '/',
        name: 'Home',
        component: Home
    },
    {
        path: '/home',
        redirect: '/'
    },
    {
        path: '/data',
        name: 'DataManagement',
        component: DataManagement
    },
    {
        path: '/passenger',
        name: 'PassengerAnalysis',
        component: PassengerAnalysis
    },
    {
        path: '/route',
        name: 'RouteOptimization',
        component: RouteOptimization
    },
    {
        path: '/station',
        name: 'StationEvaluation',
        component: StationEvaluation
    },
    {
        path: '/visualization',
        name: 'Visualization',
        component: Visualization
    },
    {
        path: '/system',
        name: 'SystemManagement',
        component: SystemManagement
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router
