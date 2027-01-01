import type { RouteRecordRaw } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title: string
    description?: string
    /** 'user' needs a signed-in user, 'guest' is only for signed-out visitors */
    access?: 'user' | 'guest'
  }
}

const PlaceholderView = () => import('@/views/PlaceholderView.vue')
const CategoriesView = () => import('@/views/CategoriesView.vue')
const DashboardView = () => import('@/views/DashboardView.vue')
const TransactionsView = () => import('@/views/TransactionsView.vue')

export const routes: RouteRecordRaw[] = [
  {
    // Not '/', which would match this layout without a form inside it.
    path: '/auth',
    redirect: { name: 'login' },
    component: AuthLayout,
    meta: { title: 'Alaka', access: 'guest' },
    children: [
      {
        path: '/login',
        name: 'login',
        component: () => import('@/views/auth/SignInView.vue'),
        meta: { title: 'Sign in' },
      },
      {
        path: '/signup',
        name: 'signup',
        component: () => import('@/views/auth/SignUpView.vue'),
        meta: { title: 'Create account' },
      },
    ],
  },
  {
    path: '/',
    component: AppLayout,
    meta: { title: 'Alaka', access: 'user' },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: DashboardView,
        meta: { title: 'Dashboard' },
      },
      {
        path: 'expenses',
        name: 'expenses',
        component: TransactionsView,
        props: { kind: 'expense' },
        meta: { title: 'Expenses' },
      },
      {
        path: 'income',
        name: 'income',
        component: TransactionsView,
        props: { kind: 'income' },
        meta: { title: 'Income' },
      },
      {
        path: 'categories',
        name: 'categories',
        component: CategoriesView,
        meta: { title: 'Categories' },
      },
      {
        path: 'report',
        name: 'report',
        component: PlaceholderView,
        meta: { title: 'Report', description: 'Compare income, expenses and savings.' },
      },
      {
        path: 'profile',
        name: 'profile',
        component: PlaceholderView,
        meta: { title: 'My Profile', description: 'Manage your account details and security.' },
      },
      {
        path: 'settings',
        name: 'settings',
        component: PlaceholderView,
        meta: { title: 'Settings', description: 'Choose how Alaka looks and behaves.' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
]
