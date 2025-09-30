import { Metadata } from 'next'
import WidgetDemoClient from './widget-demo-client'

export const metadata = {
  title: 'Widget Demo - Universal Booking Platform',
  description: 'Demo page showing embeddable booking widgets',
}

export default function WidgetDemo() {
  return <WidgetDemoClient />
}