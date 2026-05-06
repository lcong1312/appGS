import { Colors } from '../themes';
import {
  IC_RECEPTION, IC_PEOPLE, IC_PAPER, IC_PROJECT_DESIGN, IC_PROJECT_DESIGN1,
  IC_READING, IC_HOSPITAL, IC_REFLECT, IC_RESIDENTIAL, IC_HOME,IC_CALENDA,
  IC_PROJECT,XE_IC,
  IC_NOTI
} from '../assets';
const data = [
  {
    id: 1,
    icon: IC_PAPER,
    title: 'HỖ TRỢ',
    color: '#34C3F5'
  },
  {
    id: 3,
    icon: IC_CALENDA,
    title: 'Thẻ xe',
    color: '#F9A598'
  },
  {
    id: 2,
    icon: IC_NOTI, //IC_CALENDA
    title: 'Thông báo',
    color: '#D593F6'
  },
  {
    id: 4,
    icon: XE_IC,
    title: 'XE RA VÀO',
    color: '#58E0D4'
  }
]

const dataEmployees = [
  {
    id: 1,
    icon: IC_PEOPLE,
    title: 'KIỂM TRA\nVÀO RA',
    color: '#34C3F5'
  },
  {
    id: 3,
    icon: IC_REFLECT,
    title: 'TRA CỨU\nHOÁ ĐƠN',
    color: '#F9A598'
  },
  {
    id: 2,
    icon: IC_PEOPLE,
    title: 'ĐỔI\nMẬT KHẨU',
    color: '#D593F6'
  },
  {
    id: 4,
    icon: IC_RESIDENTIAL,
    title: 'DANH BẠ\nBQL DỰ ÁN',
    color: '#58E0D4'
  }
]

const dataInvoice = [
  {
    id: 1,
    title: 'Tiền thê phòng',
    price: 16600000
  },
  {
    id: 1,
    title: 'Tiền Điện tháng 1',
    price: 600000
  },
  {
    id: 1,
    title: 'Tiền Nước tháng 2',
    price: 550000
  },
  {
    id: 1,
    title: 'Tiền Nước tháng 3',
    price: 900000
  },
  {
    id: 1,
    title: 'Tiền Điện tháng 5',
    price: 600000
  },
  {
    id: 1,
    title: 'Tiền Điện tháng 5',
    price: 600000
  },
]

export {
  data,
  dataInvoice,
  dataEmployees
}