import { PageType, StatType } from './types'

// `name` is the key used by Stats.tsx to attach the live count, so keep them in sync.
// `amount` is only a placeholder until the API data loads.
export const stateData: StatType[] = [
  {
    icon: 'solar:chat-round-dots-bold-duotone',
    name: 'Total Contact Enquiries',
    amount: '0',
    bg: '#ECFDF3', // green
    change: '0',
  },
  {
    icon: 'solar:case-round-bold-duotone',
    name: 'Total Job Enquiries',
    amount: '0',
    bg: '#EAF2FF', // blue
    change: '0',
  },
  {
    icon: 'solar:cart-large-2-bold-duotone',
    name: 'Total Product Enquiries',
    amount: '0',
    bg: '#FFF8E6', // amber
    change: '0',
  },
  {
    icon: 'solar:box-bold-duotone',
    name: 'Total Products',
    amount: '0',
    bg: '#F3EBFF', // purple
    change: '0',
  },
  {
    icon: 'solar:settings-bold-duotone',
    name: 'Total Services',
    amount: '0',
    bg: '#FFEDEE', // red
    change: '0',
  },
  {
    icon: 'solar:users-group-rounded-bold-duotone',
    name: 'Total Clients',
    amount: '0',
    bg: '#E6F8FA', // cyan
    change: '0',
  },
  {
    icon: 'solar:user-id-bold-duotone',
    name: 'Total Team',
    amount: '0',
    bg: '#FFF0E5', // orange
    change: '0',
  },
  {
    icon: 'solar:cup-star-bold-duotone',
    name: 'Total Awards',
    amount: '0',
    bg: '#FDEBF5', // pink
    change: '0',
  },
]

export const pagesList: PageType[] = [
  { path: 'larkon/ecommerce.html', views: 465, rate: '4.4', variant: 'success' },
  { path: 'larkon/dashboard.html', views: 426, rate: '20.4', variant: 'danger' },
  { path: 'larkon/chat.html', views: 254, rate: '12.25', variant: 'warning' },
  { path: 'larkon/auth-login.html', views: 3369, rate: '5.2', variant: 'success' },
  { path: 'larkon/email.html', views: 985, rate: '64.2', variant: 'danger' },
  { path: 'larkon/social.html', views: 653, rate: '2.4', variant: 'success' },
  { path: 'larkon/blog.html', views: 478, rate: '1.4', variant: 'danger' },
]
