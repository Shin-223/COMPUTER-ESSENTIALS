import imgKb from '../assets/products/kb-01.svg'
import imgMs from '../assets/products/ms-01.svg'
import imgHd from '../assets/products/hd-01.svg'
import imgHs from '../assets/products/hs-01.svg'
import imgMn from '../assets/products/mn-01.svg'
import imgUsb from '../assets/products/usbh-01.svg'

export const PRODUCTS = [
  {
    id: 'kb-01',
    name: 'Mechanical Keyboard (TKL)',
    priceCents: 6999,
    category: 'Keyboards',
    rating: 4.7,
    blurb: 'Tactile switches, solid feel, compact layout.',
    tags: ['tkl', 'usb-c', 'rgb'],
    image: imgKb,
  },
  {
    id: 'ms-01',
    name: 'Wireless Mouse',
    priceCents: 2999,
    category: 'Mice',
    rating: 4.5,
    blurb: 'Comfortable shape with smooth tracking.',
    tags: ['wireless', 'battery'],
    image: imgMs,
  },
  {
    id: 'hd-01',
    name: '1080p Webcam',
    priceCents: 3999,
    category: 'Webcams',
    rating: 4.4,
    blurb: 'Clear video for meetings and classes.',
    tags: ['1080p', 'usb'],
    image: imgHd,
  },
  {
    id: 'hs-01',
    name: 'USB Headset',
    priceCents: 4599,
    category: 'Audio',
    rating: 4.3,
    blurb: 'Crisp voice and comfy ear pads.',
    tags: ['mic', 'usb'],
    image: imgHs,
  },
  {
    id: 'mn-01',
    name: '24" IPS Monitor',
    priceCents: 12999,
    category: 'Monitors',
    rating: 4.6,
    blurb: 'Sharp colors and wide viewing angles.',
    tags: ['ips', '1080p'],
    image: imgMn,
  },
  {
    id: 'usbh-01',
    name: 'USB-C Hub (7-in-1)',
    priceCents: 3499,
    category: 'Accessories',
    rating: 4.2,
    blurb: 'HDMI + USB-A + card reader in one.',
    tags: ['usb-c', 'hdmi'],
    image: imgUsb,
  },
]

export const CATEGORIES = ['All', ...Array.from(new Set(PRODUCTS.map((p) => p.category)))].sort(
  (a, b) => (a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b)),
)
